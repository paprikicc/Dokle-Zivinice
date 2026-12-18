import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  AnswerSource,
  ClientMessage,
  DifficultyMode,
  PlayerRoundResult,
  RoomPublicState,
  ServerMessage,
  VehicleId,
} from '../../shared/types';

const STORAGE_PLAYER_ID = 'dokle_zivinice_player_id';
const STORAGE_ROOM_CODE = 'dokle_zivinice_room_code';

export interface AnswerFeedbackState {
  accepted: boolean;
  message: string;
  reason?: string;
  source?: AnswerSource;
  wikipediaUrl?: string;
  result?: PlayerRoundResult;
  timestamp: number;
}

export function useGameSocket() {
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingQueueRef = useRef<ClientMessage[]>([]);
  const mountedRef = useRef(true);

  const [connected, setConnected] = useState(false);
  const [room, setRoom] = useState<RoomPublicState | null>(null);
  const [youId, setYouId] = useState<string | null>(() => sessionStorage.getItem(STORAGE_PLAYER_ID));
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<AnswerFeedbackState | null>(null);
  const [checkingQuery, setCheckingQuery] = useState<string | null>(null);
  const [serverOffsetMs, setServerOffsetMs] = useState(0);

  const sendRaw = useCallback((msg: ClientMessage) => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(msg));
    } else {
      pendingQueueRef.current.push(msg);
    }
  }, []);

  const connect = useCallback(() => {
    if (!mountedRef.current) return;
    if (
      wsRef.current &&
      (wsRef.current.readyState === WebSocket.OPEN || wsRef.current.readyState === WebSocket.CONNECTING)
    ) {
      return;
    }

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      if (!mountedRef.current) return;
      setConnected(true);
      setError(null);

      const savedCode = sessionStorage.getItem(STORAGE_ROOM_CODE);
      const savedPlayerId = sessionStorage.getItem(STORAGE_PLAYER_ID);

      if (pendingQueueRef.current.length > 0) {
        const queued = [...pendingQueueRef.current];
        pendingQueueRef.current = [];
        for (const item of queued) {
          ws.send(JSON.stringify(item));
        }
      } else if (savedCode && savedPlayerId) {
        ws.send(
          JSON.stringify({
            type: 'room:sync',
            code: savedCode,
            playerId: savedPlayerId,
          } satisfies ClientMessage)
        );
      }
    };

    ws.onmessage = (event) => {
      if (!mountedRef.current) return;
      try {
        const msg = JSON.parse(event.data) as ServerMessage;
        if (msg.type === 'room:state') {
          setRoom(msg.state);
          setYouId(msg.youId);
          setServerOffsetMs(msg.state.serverNow - Date.now());
          const me = msg.state.players.find((p) => p.id === msg.youId);
          if (!me?.checkingAnswer) {
            setCheckingQuery(null);
          }
          sessionStorage.setItem(STORAGE_PLAYER_ID, msg.youId);
          sessionStorage.setItem(STORAGE_ROOM_CODE, msg.state.code);
          setError(null);
        } else if (msg.type === 'answer:checking') {
          setCheckingQuery(msg.query);
          setFeedback(null);
        } else if (msg.type === 'answer:feedback') {
          setCheckingQuery(null);
          setFeedback({
            accepted: msg.accepted,
            message: msg.message,
            reason: msg.reason,
            source: msg.source,
            wikipediaUrl: msg.wikipediaUrl,
            result: msg.result,
            timestamp: Date.now(),
          });
        } else if (msg.type === 'error') {
          setCheckingQuery(null);
          setError(msg.message);
          if (msg.message.includes('Sesija partije')) {
            sessionStorage.removeItem(STORAGE_ROOM_CODE);
            setRoom(null);
          }
        }
      } catch {
        // Ignore malformed messages
      }
    };

    ws.onclose = () => {
      if (!mountedRef.current) return;
      setConnected(false);
      wsRef.current = null;
      reconnectTimerRef.current = setTimeout(() => {
        connect();
      }, 1500);
    };

    ws.onerror = () => {
      ws.close();
    };
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    connect();
    return () => {
      mountedRef.current = false;
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
      if (wsRef.current) {
        wsRef.current.onclose = null;
        wsRef.current.close();
      }
    };
  }, [connect]);

  const createRoom = useCallback(
    (name: string, vehicle: VehicleId, difficulty: DifficultyMode = 'mix') => {
      setError(null);
      setFeedback(null);
      setCheckingQuery(null);
      const savedId = sessionStorage.getItem(STORAGE_PLAYER_ID) ?? undefined;
      sendRaw({ type: 'room:create', name, vehicle, difficulty, playerId: savedId });
    },
    [sendRaw]
  );

  const joinRoom = useCallback(
    (code: string, name: string, vehicle: VehicleId) => {
      setError(null);
      setFeedback(null);
      setCheckingQuery(null);
      const savedId = sessionStorage.getItem(STORAGE_PLAYER_ID) ?? undefined;
      sendRaw({ type: 'room:join', code: code.trim().toUpperCase(), name, vehicle, playerId: savedId });
    },
    [sendRaw]
  );

  const setDifficulty = useCallback(
    (difficulty: DifficultyMode) => {
      sendRaw({ type: 'room:set_difficulty', difficulty });
    },
    [sendRaw]
  );

  const leaveRoom = useCallback(() => {
    sendRaw({ type: 'room:leave' });
    sessionStorage.removeItem(STORAGE_ROOM_CODE);
    setRoom(null);
    setFeedback(null);
    setCheckingQuery(null);
    setError(null);
  }, [sendRaw]);

  const startGame = useCallback(() => {
    setFeedback(null);
    setCheckingQuery(null);
    sendRaw({ type: 'game:start' });
  }, [sendRaw]);

  const restartGame = useCallback(() => {
    setFeedback(null);
    setCheckingQuery(null);
    sendRaw({ type: 'game:restart' });
  }, [sendRaw]);

  const nextRound = useCallback(() => {
    setFeedback(null);
    setCheckingQuery(null);
    sendRaw({ type: 'round:next' });
  }, [sendRaw]);

  const submitAnswer = useCallback(
    (text: string) => {
      sendRaw({ type: 'answer:submit', text });
    },
    [sendRaw]
  );

  const clearError = useCallback(() => setError(null), []);
  const clearFeedback = useCallback(() => setFeedback(null), []);

  return {
    connected,
    room,
    youId,
    error,
    feedback,
    checkingQuery,
    serverOffsetMs,
    createRoom,
    joinRoom,
    setDifficulty,
    leaveRoom,
    startGame,
    restartGame,
    nextRound,
    submitAnswer,
    clearError,
    clearFeedback,
  };
}
