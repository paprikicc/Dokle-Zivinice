export type VehicleId = 'auto' | 'bicikl' | 'motor' | 'bus' | 'trotinet' | 'pjesak';

export type GamePhase = 'LOBBY' | 'QUESTION' | 'ROUND_RESULT' | 'GAME_OVER';

export type DifficultyMode = 'mix' | 'hard' | 'classic';

export type AnswerSource = 'curated' | 'wikipedia' | 'ai';

export interface RouteCheckpoint {
  id: string;
  name: string;
  subtitle: string;
  km: number;
  x: number;
  y: number;
}

export const ZIVINICE_TARGET_KM = 800;
export const TOTAL_ROUNDS = 8;
export const ROUND_DURATION_MS = 30_000;
export const RESULT_DURATION_MS = 9_500;
export const MAX_SPEED_BONUS_KM = 30;

export const ZIVINICE_CHECKPOINTS: RouteCheckpoint[] = [
  { id: 'visca', name: 'Višća', subtitle: 'Start rute', km: 0, x: 75, y: 248 },
  { id: 'nurkic', name: 'Nurkić pumpa', subtitle: 'Prva stanica', km: 130, x: 215, y: 178 },
  { id: 'veliki_aden', name: 'Veliki Aden', subtitle: 'Ulaz u grad', km: 260, x: 365, y: 232 },
  { id: 'gimnazija', name: 'Gimnazija', subtitle: 'Školski kvart', km: 400, x: 505, y: 145 },
  { id: 'centar', name: 'Centar', subtitle: 'Gradski trg', km: 530, x: 645, y: 205 },
  { id: 'bkc', name: 'BKC Matijas Markelić', subtitle: 'Kulturni dom', km: 670, x: 785, y: 140 },
  { id: 'bingo', name: 'Bingo City Centar', subtitle: 'Cilj utrke', km: 800, x: 925, y: 215 },
];

export interface PlayerRoundResult {
  answerLabel: string | null;
  rank: number | null;
  baseKm: number;
  speedBonus: number;
  totalKmAwarded: number;
  isBomb: boolean;
  responseTimeMs: number | null;
  source?: AnswerSource;
  reason?: string;
  wikipediaUrl?: string;
}

export interface PlayerState {
  id: string;
  name: string;
  vehicle: VehicleId;
  color: string;
  totalKm: number;
  connected: boolean;
  hasAnswered: boolean;
  checkingAnswer: boolean;
  attemptsUsed: number;
  lastResult: PlayerRoundResult | null;
}

export interface RankedAnswerPicker {
  id: string;
  name: string;
  color: string;
  speedBonus: number;
  totalAwarded: number;
  responseTimeMs: number;
}

export interface RankedAnswerView {
  rank: number;
  label: string;
  km: number;
  isBomb: boolean;
  pickedBy: RankedAnswerPicker[];
  source?: AnswerSource;
  wikipediaUrl?: string;
  isBonusEntry?: boolean;
}

export interface QuestionPublicView {
  id: number;
  prompt: string;
  category: string;
  difficulty: 'classic' | 'hard';
  answerCount: number;
  maxBaseKm: number;
}

export interface RoundHistoryItem {
  roundIndex: number;
  prompt: string;
  topPlayerName: string | null;
  topKm: number;
}

export interface RoomPublicState {
  code: string;
  hostId: string;
  phase: GamePhase;
  difficulty: DifficultyMode;
  roundIndex: number;
  totalRounds: number;
  totalQuestionsInBank: number;
  hardQuestionsInBank: number;
  usedQuestionsCount: number;
  players: PlayerState[];
  currentQuestion: QuestionPublicView | null;
  roundEndsAt: number | null;
  nextRoundAt: number | null;
  serverNow: number;
  revealedAnswers: RankedAnswerView[] | null;
  roundHistory: RoundHistoryItem[];
}

export interface RawAnswerEntry {
  label: string;
  aliases?: string[];
}

export interface RawQuestion {
  id: number;
  category: string;
  prompt: string;
  difficulty?: 'classic' | 'hard';
  answers: (string | RawAnswerEntry)[];
}

export type ClientMessage =
  | { type: 'room:create'; name: string; vehicle: VehicleId; difficulty?: DifficultyMode; playerId?: string }
  | { type: 'room:join'; code: string; name: string; vehicle: VehicleId; playerId?: string }
  | { type: 'room:sync'; code: string; playerId: string }
  | { type: 'room:set_difficulty'; difficulty: DifficultyMode }
  | { type: 'room:leave' }
  | { type: 'game:start' }
  | { type: 'game:restart' }
  | { type: 'round:next' }
  | { type: 'answer:submit'; text: string };

export type ServerMessage =
  | { type: 'room:state'; state: RoomPublicState; youId: string }
  | { type: 'answer:checking'; query: string }
  | {
      type: 'answer:feedback';
      accepted: boolean;
      message: string;
      reason?: string;
      source?: AnswerSource;
      wikipediaUrl?: string;
      result?: PlayerRoundResult;
    }
  | { type: 'error'; message: string };
