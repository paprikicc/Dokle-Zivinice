import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bomb,
  BookOpenCheck,
  CheckCircle2,
  Clock,
  ExternalLink,
  Flame,
  Loader2,
  Send,
  Trophy,
} from 'lucide-react';
import { ROUND_DURATION_MS } from '../../shared/types';
import type { RoomPublicState } from '../../shared/types';
import type { AnswerFeedbackState } from '../hooks/useGameSocket';
import { soundFX } from '../utils/sound';
import { VehicleIcon } from './VehicleIcon';
import { getCheckpointForKm, ZiviniceRouteMap } from './ZiviniceRouteMap';

interface GameplayScreenProps {
  room: RoomPublicState;
  youId: string | null;
  serverOffsetMs: number;
  feedback: AnswerFeedbackState | null;
  checkingQuery: string | null;
  onSubmitAnswer: (text: string) => void;
  onNextRound: () => void;
}

export function GameplayScreen({
  room,
  youId,
  serverOffsetMs,
  feedback,
  checkingQuery,
  onSubmitAnswer,
  onNextRound,
}: GameplayScreenProps) {
  const [answerText, setAnswerText] = useState('');
  const [nowMs, setNowMs] = useState(() => Date.now() + serverOffsetMs);
  const [shakeInput, setShakeInput] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const lastFeedbackTsRef = useRef<number>(0);
  const lastTickSecRef = useRef<number>(99);
  const lastPhaseRef = useRef<string>(room.phase);

  const you = useMemo(() => room.players.find((p) => p.id === youId) ?? null, [room.players, youId]);
  const isHost = room.hostId === youId;

  useEffect(() => {
    const id = setInterval(() => {
      setNowMs(Date.now() + serverOffsetMs);
    }, 80);
    return () => clearInterval(id);
  }, [serverOffsetMs]);

  useEffect(() => {
    if (room.phase === 'QUESTION') {
      setAnswerText('');
      lastTickSecRef.current = 99;
      setTimeout(() => {
        // Avoid forcefully scrolling mobile keyboard over UI abruptly, focus on wider screens automatically
        if (window.innerWidth >= 640) {
          inputRef.current?.focus();
        }
      }, 60);
    }
    if (lastPhaseRef.current === 'QUESTION' && room.phase === 'ROUND_RESULT') {
      soundFX.playRoundEnd();
    }
    lastPhaseRef.current = room.phase;
  }, [room.phase, room.roundIndex]);

  useEffect(() => {
    if (!feedback || feedback.timestamp === lastFeedbackTsRef.current) return;
    lastFeedbackTsRef.current = feedback.timestamp;
    if (feedback.accepted) {
      soundFX.playAccepted(Boolean(feedback.result?.isBomb));
    } else {
      soundFX.playWrong();
      setShakeInput(true);
      setTimeout(() => setShakeInput(false), 350);
    }
  }, [feedback]);

  const remainingMs = room.roundEndsAt ? Math.max(0, room.roundEndsAt - nowMs) : 0;
  const remainingSec = remainingMs / 1000;
  const timerPercent = Math.max(0, Math.min(100, (remainingMs / ROUND_DURATION_MS) * 100));

  useEffect(() => {
    if (room.phase !== 'QUESTION' || you?.hasAnswered || checkingQuery) return;
    const whole = Math.ceil(remainingSec);
    if (whole >= 1 && whole <= 5 && whole !== lastTickSecRef.current) {
      lastTickSecRef.current = whole;
      soundFX.playTick();
    }
  }, [room.phase, remainingSec, you?.hasAnswered, checkingQuery]);

  const nextRoundSec = room.nextRoundAt ? Math.max(0, Math.ceil((room.nextRoundAt - nowMs) / 1000)) : 0;

  const sortedPlayers = useMemo(() => {
    return [...room.players].sort((a, b) => b.totalKm - a.totalKm);
  }, [room.players]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!answerText.trim() || you?.hasAnswered || checkingQuery || room.phase !== 'QUESTION') return;
    onSubmitAnswer(answerText.trim());
    setAnswerText('');
  };

  const q = room.currentQuestion;
  const isUrgent = remainingSec <= 5;
  const isWarn = remainingSec > 5 && remainingSec <= 12;
  const isChecking = Boolean(checkingQuery || you?.checkingAnswer);

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      {/* On desktop show map on top; on mobile show Question panel FIRST for instant thumb access! */}
      <div className="order-2 lg:order-1">
        <ZiviniceRouteMap players={room.players} youId={youId} compactOnMobile />
      </div>

      <div className="order-1 lg:order-2 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
        {/* Main Question / Answer Reveal Area */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-5 sm:p-8 shadow-sm space-y-5 sm:space-y-6 animate-pop-in">
          {q && (
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-slate-800">
                    Pitanje {room.roundIndex + 1}/{room.totalRounds}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{q.category}</span>
                  {q.difficulty === 'hard' && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 font-bold text-orange-700">
                        <Flame className="w-3.5 h-3.5" />
                        <span>Teže pitanje</span>
                      </span>
                    </>
                  )}
                </div>
                <span className="font-mono-tabular font-semibold text-amber-700">
                  BOMBA do {q.maxBaseKm} km
                </span>
              </div>
              <h1
                className="text-xl sm:text-3xl font-extrabold text-slate-900 leading-snug"
                style={{ textWrap: 'balance' }}
              >
                {q.prompt}
              </h1>
            </div>
          )}

          {room.phase === 'QUESTION' && (
            <div className="space-y-4 sm:space-y-5">
              {/* 30-Second Timer Bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                    <Clock className="w-4 h-4" />
                    <span>Preostalo vrijeme</span>
                  </span>
                  <span
                    className={`font-mono-tabular font-bold text-lg ${
                      isUrgent ? 'text-red-600' : isWarn ? 'text-amber-600' : 'text-emerald-700'
                    }`}
                  >
                    {remainingSec.toFixed(1)}s
                  </span>
                </div>
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-colors ${
                      isUrgent ? 'bg-red-600' : isWarn ? 'bg-amber-500' : 'bg-emerald-600'
                    }`}
                    style={{ width: `${timerPercent}%` }}
                  />
                </div>
              </div>

              {/* Input OR Checking OR Locked-in Confirmation */}
              {!you?.hasAnswered ? (
                <form onSubmit={handleSubmit} className="space-y-3">
                  <div className={`flex flex-col sm:flex-row gap-2.5 ${shakeInput ? 'animate-shake' : ''}`}>
                    <input
                      ref={inputRef}
                      type="text"
                      disabled={isChecking}
                      value={answerText}
                      onChange={(e) => setAnswerText(e.target.value)}
                      placeholder="Upiši odgovor (bosanski ili engleski)..."
                      autoComplete="off"
                      autoCorrect="off"
                      className="flex-1 h-12 px-4 rounded-xl border border-slate-300 bg-slate-50 text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white disabled:opacity-60"
                    />
                    <button
                      type="submit"
                      disabled={!answerText.trim() || isChecking}
                      className="h-12 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-all whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
                    >
                      {isChecking ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Provjeravam...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          <span>Pošalji</span>
                        </>
                      )}
                    </button>
                  </div>

                  {isChecking && (
                    <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 flex items-center gap-2.5">
                      <Loader2 className="w-4 h-4 text-emerald-600 animate-spin shrink-0" />
                      <span>
                        Provjeravamo <strong>„{checkingQuery}“</strong> na Wikipediji i internetu... (vrijeme slanja je sačuvano)
                      </span>
                    </div>
                  )}

                  {!isChecking && feedback && !feedback.accepted && (
                    <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700 space-y-1">
                      <p className="font-semibold">{feedback.message}</p>
                      {feedback.wikipediaUrl && (
                        <a
                          href={feedback.wikipediaUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-red-800 underline hover:text-red-950"
                        >
                          <span>Provjeri na Wikipediji</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  )}

                  <p className="text-xs text-slate-500 flex items-center gap-1.5">
                    <BookOpenCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>
                      Priznajemo odgovore na bosanskom i engleskom jeziku (uključujući rijetke odgovore sa Wikipedije).
                    </span>
                  </p>
                </form>
              ) : (
                <div
                  className={`rounded-xl border p-5 space-y-2.5 animate-pop-in ${
                    you.lastResult?.isBomb
                      ? 'bg-amber-50 border-amber-300'
                      : 'bg-emerald-50 border-emerald-200'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="inline-flex items-center gap-2 font-bold text-slate-900">
                      {you.lastResult?.isBomb ? (
                        <Bomb className="w-5 h-5 text-amber-600 shrink-0" />
                      ) : (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      )}
                      <span>
                        {you.lastResult?.isBomb ? 'BOMBA! ' : 'Odgovor zaključan: '}
                        {you.lastResult?.answerLabel}
                      </span>
                    </div>
                    <span className="font-mono-tabular font-extrabold text-xl text-slate-900">
                      +{you.lastResult?.totalKmAwarded} km
                    </span>
                  </div>

                  <div className="text-xs text-slate-700 font-mono-tabular">
                    Rang #{you.lastResult?.rank} ({you.lastResult?.baseKm} km) + brzinski bonus (+
                    {you.lastResult?.speedBonus} km)
                    {you.lastResult?.source === 'wikipedia' && ' · Wikipedia'}
                    {you.lastResult?.source === 'ai' && ' · Provjereno'}
                  </div>

                  {you.lastResult?.reason && (
                    <p className="text-xs text-slate-700 leading-relaxed">{you.lastResult.reason}</p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-slate-500">
                    <span>Čekaju se ostali igrači...</span>
                    {you.lastResult?.wikipediaUrl && (
                      <a
                        href={you.lastResult.wikipediaUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-emerald-800 hover:underline"
                      >
                        <span>Otvori na Wikipediji</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ROUND RESULT: Ranked Answer Board (Curated + Discovered Wikipedia Answers) */}
          {room.phase === 'ROUND_RESULT' && room.revealedAnswers && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-slate-900">
                    Rang lista odgovora (najpoznatiji → BOMBA)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Uključeni su i dodatni tačni odgovori provjereni preko Wikipedije.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono-tabular text-slate-600">
                    {room.roundIndex + 1 >= room.totalRounds
                      ? `Konačno za ${nextRoundSec}s`
                      : `Sljedeće za ${nextRoundSec}s`}
                  </span>
                  {isHost && (
                    <button
                      type="button"
                      onClick={onNextRound}
                      className="h-10 px-4 rounded-xl bg-[#0B1E24] hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>
                        {room.roundIndex + 1 >= room.totalRounds ? 'Rezultati' : 'Sljedeće'}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                {room.revealedAnswers.map((ans, idx) => {
                  const hasPickers = ans.pickedBy.length > 0;
                  return (
                    <div
                      key={`${ans.source ?? 'c'}-${ans.label}-${idx}`}
                      className={`rounded-xl border px-3.5 py-3 flex flex-wrap items-center justify-between gap-3 ${
                        ans.isBomb
                          ? 'bg-amber-50/90 border-amber-300'
                          : hasPickers
                          ? 'bg-emerald-50/70 border-emerald-200'
                          : 'bg-slate-50/80 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-8 h-8 rounded-lg font-mono-tabular text-xs font-bold flex items-center justify-center shrink-0 ${
                            ans.isBomb ? 'bg-amber-500 text-white' : 'bg-slate-200 text-slate-800'
                          }`}
                        >
                          {ans.isBomb ? <Bomb className="w-4 h-4" /> : `#${ans.rank}`}
                        </span>
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 text-sm sm:text-base flex flex-wrap items-center gap-x-2">
                            <span>{ans.label}</span>
                            {ans.isBomb && (
                              <span className="text-xs font-extrabold text-amber-700">BOMBA</span>
                            )}
                            {ans.isBonusEntry && (
                              <span className="text-[11px] font-semibold text-blue-700 inline-flex items-center gap-1">
                                <BookOpenCheck className="w-3 h-3" />
                                <span>{ans.source === 'wikipedia' ? 'Wikipedia' : 'Dodatni odgovor'}</span>
                              </span>
                            )}
                            {ans.wikipediaUrl && (
                              <a
                                href={ans.wikipediaUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-slate-400 hover:text-emerald-700"
                                title="Otvori na Wikipediji"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </div>
                          {hasPickers && (
                            <div className="text-xs text-slate-600 mt-0.5">
                              {ans.pickedBy.map((picker, pIdx) => (
                                <span key={picker.id}>
                                  {pIdx > 0 ? ', ' : ''}
                                  <strong style={{ color: picker.color }}>{picker.name}</strong> (+
                                  {picker.speedBonus} km brzina)
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="text-right font-mono-tabular shrink-0">
                        <div className="font-extrabold text-sm sm:text-base text-slate-900">{ans.km} km</div>
                        <div className="text-[11px] text-slate-500">
                          {ans.isBomb ? 'Rijedak odgovor' : ans.rank <= 2 ? 'Poznat' : `Rang ${ans.rank}`}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar: Live Standings */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-600" />
              <h2 className="text-base font-bold text-slate-900">Trenutni poredak</h2>
            </div>
            <span className="text-xs font-mono-tabular text-slate-500">Kod: {room.code}</span>
          </div>

          <div className="divide-y divide-slate-100">
            {sortedPlayers.map((p, idx) => {
              const isYou = p.id === youId;
              return (
                <div key={p.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-5 text-xs font-mono-tabular font-bold text-slate-400 shrink-0">
                      {idx + 1}.
                    </span>
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0 shadow-sm"
                      style={{ backgroundColor: p.color }}
                    >
                      <VehicleIcon vehicle={p.vehicle} className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900 truncate">
                        {p.name} {isYou ? '(Ti)' : ''}
                      </div>
                      <div className="text-xs text-slate-500 truncate">
                        {getCheckpointForKm(p.totalKm)}
                        {room.phase === 'QUESTION' && (
                          <span>
                            {' '}
                            ·{' '}
                            {p.checkingAnswer
                              ? 'Provjerava...'
                              : p.hasAnswered
                              ? 'Odgovorio'
                              : 'Razmišlja...'}
                          </span>
                        )}
                        {room.phase === 'ROUND_RESULT' && p.lastResult && (
                          <span className="text-emerald-700 font-semibold">
                            {' '}
                            · +{p.lastResult.totalKmAwarded} km
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="text-right font-mono-tabular shrink-0">
                    <div className="text-sm font-extrabold text-slate-900">{p.totalKm} km</div>
                  </div>
                </div>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
