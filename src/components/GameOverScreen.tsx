import { useEffect, useMemo } from 'react';
import { Flag, RotateCcw, Trophy } from 'lucide-react';
import { ZIVINICE_TARGET_KM } from '../../shared/types';
import type { RoomPublicState } from '../../shared/types';
import { soundFX } from '../utils/sound';
import { VehicleIcon } from './VehicleIcon';
import { getCheckpointForKm, ZiviniceRouteMap } from './ZiviniceRouteMap';

interface GameOverScreenProps {
  room: RoomPublicState;
  youId: string | null;
  onRestartGame: () => void;
}

export function GameOverScreen({ room, youId, onRestartGame }: GameOverScreenProps) {
  useEffect(() => {
    soundFX.playVictory();
  }, []);

  const rankedPlayers = useMemo(() => {
    return [...room.players].sort((a, b) => b.totalKm - a.totalKm);
  }, [room.players]);

  const winner = rankedPlayers[0] ?? null;
  const isHost = room.hostId === youId;

  return (
    <div className="space-y-6">
      <ZiviniceRouteMap players={room.players} youId={youId} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
        {/* Winner + Podium Table */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-amber-700">
                <Trophy className="w-4 h-4" />
                <span>Kraj utrke · 8 pitanja završeno</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                {winner ? `Pobjednik je ${winner.name}!` : 'Rezultati partije'}
              </h1>
              {winner && (
                <p className="text-sm text-slate-600">
                  Prešao ukupno <strong className="font-mono-tabular text-slate-900">{winner.totalKm} km</strong>{' '}
                  {winner.totalKm >= ZIVINICE_TARGET_KM
                    ? 'i stigao do cilja u Bingo City Centru!'
                    : `i stigao do stanice ${getCheckpointForKm(winner.totalKm)}.`}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={onRestartGame}
              className="h-12 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{isHost ? 'Nova partija (nova pitanja)' : 'Igraj ponovo (nova pitanja)'}</span>
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {rankedPlayers.map((p, idx) => {
              const isYou = p.id === youId;
              const finished = p.totalKm >= ZIVINICE_TARGET_KM;
              return (
                <div key={p.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-lg font-mono-tabular text-xs font-extrabold flex items-center justify-center shrink-0 ${
                        idx === 0
                          ? 'bg-amber-500 text-white'
                          : idx === 1
                          ? 'bg-slate-300 text-slate-900'
                          : idx === 2
                          ? 'bg-amber-700 text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {idx + 1}.
                    </span>
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0 shadow-sm"
                      style={{ backgroundColor: p.color }}
                    >
                      <VehicleIcon vehicle={p.vehicle} className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 truncate">
                        {p.name} {isYou ? '(Ti)' : ''}
                      </div>
                      <div className="text-xs text-slate-500 inline-flex items-center gap-1">
                        {finished && <Flag className="w-3 h-3 text-emerald-600" />}
                        <span>
                          {finished
                            ? 'Cilj: Bingo City Centar'
                            : `Stigao do: ${getCheckpointForKm(p.totalKm)}`}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right font-mono-tabular shrink-0">
                    <div className="text-base font-extrabold text-slate-900">{p.totalKm} km</div>
                    <div className="text-[11px] text-slate-500">
                      {Math.min(100, Math.round((p.totalKm / ZIVINICE_TARGET_KM) * 100))}% rute
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Round-by-round History */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
          <div className="pb-3 border-b border-slate-100">
            <h2 className="text-base font-bold text-slate-900">Pregled odigranih rundi</h2>
            <p className="text-xs text-slate-500">
              Iskorišteno {room.usedQuestionsCount} od {room.totalQuestionsInBank} pitanja iz baze
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            {room.roundHistory.map((item) => (
              <div key={item.roundIndex} className="py-3 space-y-1">
                <div className="text-xs text-slate-500 flex items-center justify-between gap-2">
                  <span>Runda {item.roundIndex + 1}</span>
                  <span className="font-mono-tabular font-semibold text-slate-700">
                    {item.topPlayerName ? `${item.topPlayerName} (+${item.topKm} km)` : 'Bez tačnog odgovora'}
                  </span>
                </div>
                <div className="text-sm font-medium text-slate-900">{item.prompt}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
