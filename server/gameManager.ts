import { WebSocket } from 'ws';
import {
  MAX_SPEED_BONUS_KM,
  RESULT_DURATION_MS,
  ROUND_DURATION_MS,
  TOTAL_ROUNDS,
} from '../shared/types.ts';
import type {
  AnswerSource,
  ClientMessage,
  DifficultyMode,
  GamePhase,
  PlayerRoundResult,
  PlayerState,
  RankedAnswerView,
  RoomPublicState,
  RoundHistoryItem,
  ServerMessage,
  VehicleId,
} from '../shared/types.ts';
import { evaluateOpenAnswer } from './answerJudge.ts';
import {
  HARD_QUESTIONS_COUNT,
  QUESTIONS_BANK,
  matchAnswer,
  normalizeText,
  pickFreshQuestions,
} from './questionsBank.ts';
import type { ProcessedQuestion } from './questionsBank.ts';

const PLAYER_COLORS = [
  '#059669', // emerald
  '#2563EB', // royal blue
  '#D97706', // amber
  '#DC2626', // crimson
  '#7C3AED', // violet
  '#0891B2', // cyan
  '#DB2777', // rose
  '#4F46E5', // indigo
];

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

interface InternalBonusAnswer {
  key: string;
  label: string;
  rank: number;
  km: number;
  isBomb: boolean;
  source: AnswerSource;
  wikipediaUrl?: string;
}

interface InternalPlayer extends PlayerState {
  socket: WebSocket | null;
  lastAnswerRank: number | null;
  lastBonusKey: string | null;
}

interface InternalRoom {
  code: string;
  hostId: string;
  phase: GamePhase;
  difficulty: DifficultyMode;
  roundIndex: number;
  usedQuestionIds: Set<number>;
  questions: ProcessedQuestion[];
  players: Map<string, InternalPlayer>;
  bonusAnswers: Map<string, InternalBonusAnswer>;
  roundStartedAt: number | null;
  roundEndsAt: number | null;
  nextRoundAt: number | null;
  revealedAnswers: RankedAnswerView[] | null;
  roundHistory: RoundHistoryItem[];
  roundTimer: ReturnType<typeof setTimeout> | null;
  advanceTimer: ReturnType<typeof setTimeout> | null;
  cleanupTimer: ReturnType<typeof setTimeout> | null;
}

interface SocketMeta {
  roomCode: string | null;
  playerId: string | null;
}

export class GameManager {
  private rooms = new Map<string, InternalRoom>();
  private socketMeta = new Map<WebSocket, SocketMeta>();

  private generateRoomCode(): string {
    for (let attempt = 0; attempt < 50; attempt++) {
      let code = '';
      for (let i = 0; i < 5; i++) {
        code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
      }
      if (!this.rooms.has(code)) return code;
    }
    return `Z${Date.now().toString(36).toUpperCase().slice(-4)}`;
  }

  private generatePlayerId(): string {
    return `p_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
  }

  private send(ws: WebSocket | null, msg: ServerMessage): void {
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    ws.send(JSON.stringify(msg));
  }

  private sanitizeRoom(room: InternalRoom): RoomPublicState {
    const q = room.questions[room.roundIndex] ?? null;
    const players: PlayerState[] = Array.from(room.players.values()).map((p) => ({
      id: p.id,
      name: p.name,
      vehicle: p.vehicle,
      color: p.color,
      totalKm: p.totalKm,
      connected: p.connected,
      hasAnswered: p.hasAnswered,
      checkingAnswer: p.checkingAnswer,
      attemptsUsed: p.attemptsUsed,
      lastResult: p.lastResult,
    }));

    return {
      code: room.code,
      hostId: room.hostId,
      phase: room.phase,
      difficulty: room.difficulty,
      roundIndex: room.roundIndex,
      totalRounds: TOTAL_ROUNDS,
      totalQuestionsInBank: QUESTIONS_BANK.length,
      hardQuestionsInBank: HARD_QUESTIONS_COUNT,
      usedQuestionsCount: room.usedQuestionIds.size,
      players,
      currentQuestion:
        q && room.phase !== 'LOBBY'
          ? {
              id: q.id,
              prompt: q.prompt,
              category: q.category,
              difficulty: q.difficulty,
              answerCount: q.answers.length,
              maxBaseKm: Math.max(q.maxBaseKm, 150),
            }
          : null,
      roundEndsAt: room.roundEndsAt,
      nextRoundAt: room.nextRoundAt,
      serverNow: Date.now(),
      revealedAnswers: room.revealedAnswers,
      roundHistory: room.roundHistory,
    };
  }

  private broadcastRoom(room: InternalRoom): void {
    const state = this.sanitizeRoom(room);
    for (const player of room.players.values()) {
      if (player.socket && player.connected) {
        this.send(player.socket, {
          type: 'room:state',
          state,
          youId: player.id,
        });
      }
    }
  }

  private clearTimers(room: InternalRoom): void {
    if (room.roundTimer) {
      clearTimeout(room.roundTimer);
      room.roundTimer = null;
    }
    if (room.advanceTimer) {
      clearTimeout(room.advanceTimer);
      room.advanceTimer = null;
    }
  }

  private scheduleRoomCleanup(room: InternalRoom): void {
    if (room.cleanupTimer) clearTimeout(room.cleanupTimer);
    const anyConnected = Array.from(room.players.values()).some((p) => p.connected);
    if (anyConnected) return;

    room.cleanupTimer = setTimeout(() => {
      const stillConnected = Array.from(room.players.values()).some((p) => p.connected);
      if (!stillConnected) {
        this.clearTimers(room);
        this.rooms.delete(room.code);
      }
    }, 15 * 60 * 1000);
  }

  private cancelRoomCleanup(room: InternalRoom): void {
    if (room.cleanupTimer) {
      clearTimeout(room.cleanupTimer);
      room.cleanupTimer = null;
    }
  }

  public handleConnection(ws: WebSocket): void {
    this.socketMeta.set(ws, { roomCode: null, playerId: null });

    ws.on('message', (raw) => {
      try {
        const msg = JSON.parse(raw.toString()) as ClientMessage;
        this.handleMessage(ws, msg);
      } catch {
        this.send(ws, { type: 'error', message: 'Neispravan format poruke.' });
      }
    });

    ws.on('close', () => {
      this.handleDisconnect(ws);
    });
  }

  private handleDisconnect(ws: WebSocket): void {
    const meta = this.socketMeta.get(ws);
    this.socketMeta.delete(ws);
    if (!meta || !meta.roomCode || !meta.playerId) return;

    const room = this.rooms.get(meta.roomCode);
    if (!room) return;

    const player = room.players.get(meta.playerId);
    if (!player || player.socket !== ws) return;

    player.connected = false;
    player.checkingAnswer = false;
    player.socket = null;

    if (room.hostId === player.id) {
      const nextHost = Array.from(room.players.values()).find((p) => p.connected);
      if (nextHost) {
        room.hostId = nextHost.id;
      }
    }

    this.broadcastRoom(room);
    this.scheduleRoomCleanup(room);
  }

  private detachSocketFromPreviousRoom(ws: WebSocket): void {
    const meta = this.socketMeta.get(ws);
    if (!meta || !meta.roomCode || !meta.playerId) return;
    const oldRoom = this.rooms.get(meta.roomCode);
    if (oldRoom) {
      const oldPlayer = oldRoom.players.get(meta.playerId);
      if (oldPlayer && oldPlayer.socket === ws) {
        oldPlayer.connected = false;
        oldPlayer.checkingAnswer = false;
        oldPlayer.socket = null;
        if (oldRoom.phase === 'LOBBY') {
          oldRoom.players.delete(oldPlayer.id);
        }
        if (oldRoom.hostId === oldPlayer.id) {
          const nextHost = Array.from(oldRoom.players.values()).find((p) => p.connected);
          if (nextHost) oldRoom.hostId = nextHost.id;
        }
        this.broadcastRoom(oldRoom);
        this.scheduleRoomCleanup(oldRoom);
      }
    }
    meta.roomCode = null;
    meta.playerId = null;
  }

  private awardPlayerAnswer(params: {
    room: InternalRoom;
    player: InternalPlayer;
    label: string;
    rank: number;
    baseKm: number;
    isBomb: boolean;
    source: AnswerSource;
    submittedAt: number;
    reason?: string;
    wikipediaUrl?: string;
    bonusKey?: string;
  }): void {
    const {
      room,
      player,
      label,
      rank,
      baseKm,
      isBomb,
      source,
      submittedAt,
      reason,
      wikipediaUrl,
      bonusKey,
    } = params;

    const roundEndsAt = room.roundEndsAt ?? submittedAt;
    const roundStartedAt = room.roundStartedAt ?? submittedAt;
    const remainingMs = Math.max(0, roundEndsAt - submittedAt);
    const responseTimeMs = Math.max(100, submittedAt - roundStartedAt);
    const speedBonus = Math.round((remainingMs / ROUND_DURATION_MS) * MAX_SPEED_BONUS_KM);
    const totalKmAwarded = baseKm + speedBonus;

    const result: PlayerRoundResult = {
      answerLabel: label,
      rank,
      baseKm,
      speedBonus,
      totalKmAwarded,
      isBomb,
      responseTimeMs,
      source,
      reason,
      wikipediaUrl,
    };

    player.hasAnswered = true;
    player.checkingAnswer = false;
    player.lastResult = result;
    player.lastAnswerRank = bonusKey ? null : rank;
    player.lastBonusKey = bonusKey ?? null;
    player.totalKm += totalKmAwarded;

    const sourceTag = source === 'wikipedia' ? ' (Wikipedia)' : source === 'ai' ? ' (Provjereno)' : '';
    this.send(player.socket, {
      type: 'answer:feedback',
      accepted: true,
      message: isBomb
        ? `BOMBA${sourceTag}! ${label} (+${totalKmAwarded} km)`
        : `Priznato${sourceTag}: ${label} (+${totalKmAwarded} km)`,
      reason,
      source,
      wikipediaUrl,
      result,
    });

    const connectedPlayers = Array.from(room.players.values()).filter((p) => p.connected);
    const allAnswered =
      connectedPlayers.length > 0 && connectedPlayers.every((p) => p.hasAnswered);

    if (allAnswered) {
      this.finishRound(room);
    } else {
      this.broadcastRoom(room);
    }
  }

  private handleMessage(ws: WebSocket, msg: ClientMessage): void {
    switch (msg.type) {
      case 'room:create': {
        const cleanName = (msg.name || '').trim().slice(0, 20);
        if (!cleanName) {
          this.send(ws, { type: 'error', message: 'Unesi svoje ime prije pravljenja partije.' });
          return;
        }

        this.detachSocketFromPreviousRoom(ws);

        const code = this.generateRoomCode();
        const playerId = msg.playerId && msg.playerId.startsWith('p_') ? msg.playerId : this.generatePlayerId();
        const vehicle: VehicleId = msg.vehicle || 'auto';
        const difficulty: DifficultyMode =
          msg.difficulty === 'hard' || msg.difficulty === 'classic' ? msg.difficulty : 'mix';

        const player: InternalPlayer = {
          id: playerId,
          name: cleanName,
          vehicle,
          color: PLAYER_COLORS[0],
          totalKm: 0,
          connected: true,
          hasAnswered: false,
          checkingAnswer: false,
          attemptsUsed: 0,
          lastResult: null,
          lastAnswerRank: null,
          lastBonusKey: null,
          socket: ws,
        };

        const room: InternalRoom = {
          code,
          hostId: playerId,
          phase: 'LOBBY',
          difficulty,
          roundIndex: 0,
          usedQuestionIds: new Set<number>(),
          questions: [],
          players: new Map([[playerId, player]]),
          bonusAnswers: new Map(),
          roundStartedAt: null,
          roundEndsAt: null,
          nextRoundAt: null,
          revealedAnswers: null,
          roundHistory: [],
          roundTimer: null,
          advanceTimer: null,
          cleanupTimer: null,
        };

        this.rooms.set(code, room);
        this.socketMeta.set(ws, { roomCode: code, playerId });
        this.broadcastRoom(room);
        break;
      }

      case 'room:set_difficulty': {
        const ctx = this.getContext(ws);
        if (!ctx) return;
        const { room, player } = ctx;
        if (room.hostId !== player.id) return;
        if (msg.difficulty !== 'mix' && msg.difficulty !== 'hard' && msg.difficulty !== 'classic') return;
        room.difficulty = msg.difficulty;
        this.broadcastRoom(room);
        break;
      }

      case 'room:join': {
        const cleanCode = (msg.code || '').trim().toUpperCase();
        const cleanName = (msg.name || '').trim().slice(0, 20);
        if (!cleanCode) {
          this.send(ws, { type: 'error', message: 'Unesi kod partije.' });
          return;
        }
        const room = this.rooms.get(cleanCode);
        if (!room) {
          this.send(ws, { type: 'error', message: `Partija sa kodom "${cleanCode}" nije pronađena.` });
          return;
        }

        if (msg.playerId && room.players.has(msg.playerId)) {
          const existing = room.players.get(msg.playerId)!;
          this.cancelRoomCleanup(room);
          existing.connected = true;
          existing.socket = ws;
          if (cleanName) existing.name = cleanName;
          if (msg.vehicle) existing.vehicle = msg.vehicle;
          this.socketMeta.set(ws, { roomCode: room.code, playerId: existing.id });
          this.broadcastRoom(room);
          return;
        }

        if (!cleanName) {
          this.send(ws, { type: 'error', message: 'Unesi svoje ime da bi ušao u partiju.' });
          return;
        }

        if (room.players.size >= 12) {
          this.send(ws, { type: 'error', message: 'Partija je puna (maksimalno 12 igrača).' });
          return;
        }

        this.detachSocketFromPreviousRoom(ws);
        this.cancelRoomCleanup(room);

        const playerId = msg.playerId && msg.playerId.startsWith('p_') ? msg.playerId : this.generatePlayerId();
        const color = PLAYER_COLORS[room.players.size % PLAYER_COLORS.length];

        const player: InternalPlayer = {
          id: playerId,
          name: cleanName,
          vehicle: msg.vehicle || 'auto',
          color,
          totalKm: 0,
          connected: true,
          hasAnswered: false,
          checkingAnswer: false,
          attemptsUsed: 0,
          lastResult: null,
          lastAnswerRank: null,
          lastBonusKey: null,
          socket: ws,
        };

        room.players.set(playerId, player);
        this.socketMeta.set(ws, { roomCode: room.code, playerId });
        this.broadcastRoom(room);
        break;
      }

      case 'room:sync': {
        const cleanCode = (msg.code || '').trim().toUpperCase();
        const room = this.rooms.get(cleanCode);
        if (!room || !msg.playerId || !room.players.has(msg.playerId)) {
          this.send(ws, { type: 'error', message: 'Sesija partije više nije aktivna.' });
          return;
        }
        const player = room.players.get(msg.playerId)!;
        this.cancelRoomCleanup(room);
        player.connected = true;
        player.socket = ws;
        this.socketMeta.set(ws, { roomCode: room.code, playerId: player.id });
        this.broadcastRoom(room);
        break;
      }

      case 'room:leave': {
        const meta = this.socketMeta.get(ws);
        if (!meta || !meta.roomCode || !meta.playerId) return;
        const room = this.rooms.get(meta.roomCode);
        if (room) {
          room.players.delete(meta.playerId);
          if (room.hostId === meta.playerId) {
            const nextHost = Array.from(room.players.values()).find((p) => p.connected);
            if (nextHost) room.hostId = nextHost.id;
          }
          this.broadcastRoom(room);
          this.scheduleRoomCleanup(room);
        }
        meta.roomCode = null;
        meta.playerId = null;
        break;
      }

      case 'game:start': {
        const ctx = this.getContext(ws);
        if (!ctx) return;
        const { room, player } = ctx;
        if (room.hostId !== player.id) {
          this.send(ws, { type: 'error', message: 'Samo domaćin može pokrenuti partiju.' });
          return;
        }
        if (room.phase !== 'LOBBY') return;
        this.startNewMatch(room);
        break;
      }

      case 'game:restart': {
        const ctx = this.getContext(ws);
        if (!ctx) return;
        const { room, player } = ctx;
        if (room.hostId !== player.id && room.phase !== 'GAME_OVER') {
          this.send(ws, { type: 'error', message: 'Samo domaćin može pokrenuti novu rundu.' });
          return;
        }
        this.startNewMatch(room);
        break;
      }

      case 'round:next': {
        const ctx = this.getContext(ws);
        if (!ctx) return;
        const { room, player } = ctx;
        if (room.hostId !== player.id) return;
        if (room.phase !== 'ROUND_RESULT') return;
        this.advanceAfterResult(room);
        break;
      }

      case 'answer:submit': {
        const ctx = this.getContext(ws);
        if (!ctx) return;
        const { room, player } = ctx;
        if (room.phase !== 'QUESTION' || player.hasAnswered || player.checkingAnswer) return;

        const q = room.questions[room.roundIndex];
        if (!q) return;

        const text = (msg.text || '').trim().slice(0, 80);
        if (!text) return;

        const submittedAt = Date.now();
        const submittedRoundIndex = room.roundIndex;

        // 1. Instant fast-path against curated answers (includes Bosnian + English synonyms & typos)
        const matched = matchAnswer(q, text);
        if (matched) {
          this.awardPlayerAnswer({
            room,
            player,
            label: matched.label,
            rank: matched.rank,
            baseKm: matched.km,
            isBomb: matched.isBomb,
            source: 'curated',
            submittedAt,
          });
          return;
        }

        // 2. Open-world verification via live Wikipedia (bs/en) + Gemini Helium
        player.checkingAnswer = true;
        this.send(player.socket, { type: 'answer:checking', query: text });
        this.broadcastRoom(room);

        void evaluateOpenAnswer({
          questionId: q.id,
          prompt: q.prompt,
          category: q.category,
          knownAnswers: q.answers.map((a) => a.label),
          userAnswer: text,
        }).then((verdict) => {
          // Guard against stale async completion after round moved on or player disconnected
          if (room.phase !== 'QUESTION' || room.roundIndex !== submittedRoundIndex || player.hasAnswered) {
            player.checkingAnswer = false;
            return;
          }

          player.checkingAnswer = false;

          if (!verdict.accepted) {
            player.attemptsUsed += 1;
            this.send(player.socket, {
              type: 'answer:feedback',
              accepted: false,
              message: verdict.reason || 'Taj odgovor nije tačan za ovo pitanje — probaj drugi!',
              reason: verdict.reason,
              wikipediaUrl: verdict.wikipediaUrl,
            });
            this.broadcastRoom(room);
            return;
          }

          // Track open-world bonus answer so it appears on the round leaderboard
          const bonusKey = normalizeText(verdict.label) || normalizeText(text);
          if (!room.bonusAnswers.has(bonusKey)) {
            room.bonusAnswers.set(bonusKey, {
              key: bonusKey,
              label: verdict.label,
              rank: verdict.rank,
              km: verdict.km,
              isBomb: verdict.isBomb,
              source: verdict.source === 'wikipedia' ? 'wikipedia' : 'ai',
              wikipediaUrl: verdict.wikipediaUrl,
            });
          }

          this.awardPlayerAnswer({
            room,
            player,
            label: verdict.label,
            rank: verdict.rank,
            baseKm: verdict.km,
            isBomb: verdict.isBomb,
            source: verdict.source === 'wikipedia' ? 'wikipedia' : 'ai',
            submittedAt,
            reason: verdict.reason,
            wikipediaUrl: verdict.wikipediaUrl,
            bonusKey,
          });
        });
        break;
      }
    }
  }

  private getContext(ws: WebSocket): { room: InternalRoom; player: InternalPlayer } | null {
    const meta = this.socketMeta.get(ws);
    if (!meta || !meta.roomCode || !meta.playerId) return null;
    const room = this.rooms.get(meta.roomCode);
    if (!room) return null;
    const player = room.players.get(meta.playerId);
    if (!player) return null;
    return { room, player };
  }

  private startNewMatch(room: InternalRoom): void {
    this.clearTimers(room);
    room.questions = pickFreshQuestions(TOTAL_ROUNDS, room.usedQuestionIds, room.difficulty);
    room.roundIndex = 0;
    room.roundHistory = [];
    room.revealedAnswers = null;
    room.bonusAnswers.clear();

    for (const p of room.players.values()) {
      p.totalKm = 0;
      p.hasAnswered = false;
      p.checkingAnswer = false;
      p.attemptsUsed = 0;
      p.lastResult = null;
      p.lastAnswerRank = null;
      p.lastBonusKey = null;
    }

    this.startRound(room);
  }

  private startRound(room: InternalRoom): void {
    this.clearTimers(room);
    const now = Date.now();
    room.phase = 'QUESTION';
    room.roundStartedAt = now;
    room.roundEndsAt = now + ROUND_DURATION_MS;
    room.nextRoundAt = null;
    room.revealedAnswers = null;
    room.bonusAnswers.clear();

    for (const p of room.players.values()) {
      p.hasAnswered = false;
      p.checkingAnswer = false;
      p.attemptsUsed = 0;
      p.lastResult = null;
      p.lastAnswerRank = null;
      p.lastBonusKey = null;
    }

    room.roundTimer = setTimeout(() => {
      this.finishRound(room);
    }, ROUND_DURATION_MS);

    this.broadcastRoom(room);
  }

  private finishRound(room: InternalRoom): void {
    if (room.phase !== 'QUESTION') return;
    this.clearTimers(room);

    const q = room.questions[room.roundIndex];
    if (!q) return;

    const curatedViews: RankedAnswerView[] = q.answers.map((ans) => {
      const pickedBy = Array.from(room.players.values())
        .filter((p) => p.lastResult && p.lastBonusKey === null && p.lastAnswerRank === ans.rank)
        .map((p) => ({
          id: p.id,
          name: p.name,
          color: p.color,
          speedBonus: p.lastResult!.speedBonus,
          totalAwarded: p.lastResult!.totalKmAwarded,
          responseTimeMs: p.lastResult!.responseTimeMs ?? ROUND_DURATION_MS,
        }));

      return {
        rank: ans.rank,
        label: ans.label,
        km: ans.km,
        isBomb: ans.isBomb,
        pickedBy,
        source: 'curated',
        isBonusEntry: false,
      };
    });

    const bonusViews: RankedAnswerView[] = Array.from(room.bonusAnswers.values()).map((bonus) => {
      const pickedBy = Array.from(room.players.values())
        .filter((p) => p.lastResult && p.lastBonusKey === bonus.key)
        .map((p) => ({
          id: p.id,
          name: p.name,
          color: p.color,
          speedBonus: p.lastResult!.speedBonus,
          totalAwarded: p.lastResult!.totalKmAwarded,
          responseTimeMs: p.lastResult!.responseTimeMs ?? ROUND_DURATION_MS,
        }));

      return {
        rank: bonus.rank,
        label: bonus.label,
        km: bonus.km,
        isBomb: bonus.isBomb,
        pickedBy,
        source: bonus.source,
        wikipediaUrl: bonus.wikipediaUrl,
        isBonusEntry: true,
      };
    });

    // Combine and sort by km ascending (common first -> BOMBA last)
    const revealed = [...curatedViews, ...bonusViews].sort((a, b) => a.km - b.km || a.rank - b.rank);

    let topPlayerName: string | null = null;
    let topKm = 0;
    for (const p of room.players.values()) {
      p.checkingAnswer = false;
      if (p.lastResult && p.lastResult.totalKmAwarded > topKm) {
        topKm = p.lastResult.totalKmAwarded;
        topPlayerName = p.name;
      }
    }

    room.roundHistory.push({
      roundIndex: room.roundIndex,
      prompt: q.prompt,
      topPlayerName,
      topKm,
    });

    room.revealedAnswers = revealed;
    room.phase = 'ROUND_RESULT';
    room.roundEndsAt = null;
    room.nextRoundAt = Date.now() + RESULT_DURATION_MS;

    room.advanceTimer = setTimeout(() => {
      this.advanceAfterResult(room);
    }, RESULT_DURATION_MS);

    this.broadcastRoom(room);
  }

  private advanceAfterResult(room: InternalRoom): void {
    if (room.phase !== 'ROUND_RESULT') return;
    this.clearTimers(room);

    if (room.roundIndex + 1 >= TOTAL_ROUNDS) {
      room.phase = 'GAME_OVER';
      room.nextRoundAt = null;
      this.broadcastRoom(room);
    } else {
      room.roundIndex += 1;
      this.startRound(room);
    }
  }
}
