import { useState } from 'react';
import { Check, Copy, Link2, Play, Users } from 'lucide-react';
import type { DifficultyMode, RoomPublicState } from '../../shared/types';
import { VehicleIcon } from './VehicleIcon';
import { ZiviniceRouteMap } from './ZiviniceRouteMap';

interface LobbyScreenProps {
  room: RoomPublicState;
  youId: string | null;
  onStartGame: () => void;
  onSetDifficulty: (difficulty: DifficultyMode) => void;
}

const DIFF_LABELS: { id: DifficultyMode; label: string }[] = [
  { id: 'mix', label: 'Miks (klasična + teža)' },
  { id: 'hard', label: 'Samo teža' },
  { id: 'classic', label: 'Klasična' },
];

export function LobbyScreen({ room, youId, onStartGame, onSetDifficulty }: LobbyScreenProps) {
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const isHost = room.hostId === youId;

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(room.code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleCopyLink = async () => {
    try {
      const url = `${window.location.origin}/?kod=${room.code}`;
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Room Code & Invite Card */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 sm:p-8 shadow-sm flex flex-col justify-between space-y-5">
          <div className="space-y-2.5">
            <p className="text-xs font-semibold text-emerald-700">
              Čekaonica · {room.totalQuestionsInBank} pitanja ({room.hardQuestionsInBank} težih)
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Pozovi igrače preko koda
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Odgovori na bosanskom i engleskom jeziku se priznaju i provjeravaju uživo preko Wikipedije.
            </p>
          </div>

          <div className="bg-[#0B1E24] text-white rounded-2xl p-5 text-center space-y-4">
            <div className="text-xs font-medium text-emerald-300">Kod za ulazak u partiju</div>
            <div className="text-4xl sm:text-5xl font-extrabold tracking-[0.22em] text-white font-mono-tabular select-all">
              {room.code}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleCopyCode}
                className="h-11 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCode ? 'Kod kopiran' : 'Kopiraj kod'}</span>
              </button>
              <button
                type="button"
                onClick={handleCopyLink}
                className="h-11 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Link2 className="w-3.5 h-3.5" />}
                <span>{copiedLink ? 'Link kopiran' : 'Kopiraj link'}</span>
              </button>
            </div>
          </div>

          {/* Difficulty Selector */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">Težina pitanja</span>
              {!isHost && <span className="text-slate-500">Bira domaćin</span>}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {DIFF_LABELS.map((item) => {
                const active = room.difficulty === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={!isHost}
                    onClick={() => onSetDifficulty(item.id)}
                    className={`min-h-[44px] px-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer disabled:cursor-default ${
                      active
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {item.id === 'mix' ? 'Miks' : item.id === 'hard' ? 'Teža' : 'Klasična'}
                  </button>
                );
              })}
            </div>
          </div>

          {isHost ? (
            <button
              type="button"
              onClick={onStartGame}
              className="w-full h-12 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
            >
              <Play className="w-4 h-4" />
              <span>Započni igru ({room.totalRounds} pitanja)</span>
            </button>
          ) : (
            <div className="bg-slate-100 rounded-xl px-4 py-3.5 text-center text-sm text-slate-700 font-medium">
              Čeka se da domaćin pokrene partiju...
            </div>
          )}
        </div>

        {/* Joined Players Roster */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 sm:p-8 shadow-sm flex flex-col">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-700" />
              <h2 className="text-lg font-bold text-slate-900">
                Prijavljeni igrači ({room.players.length})
              </h2>
            </div>
            <span className="text-xs text-slate-500">Maksimalno 12</span>
          </div>

          <div className="divide-y divide-slate-100 flex-1">
            {room.players.map((p) => {
              const isYou = p.id === youId;
              const pIsHost = p.id === room.hostId;
              return (
                <div key={p.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0 shadow-sm"
                      style={{ backgroundColor: p.color }}
                    >
                      <VehicleIcon vehicle={p.vehicle} className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 truncate">
                        {p.name} {isYou ? '(Ti)' : ''}
                      </div>
                      <div className="text-xs text-slate-500">
                        {pIsHost ? 'Domaćin partije' : 'Takmičar'} · {p.connected ? 'Spreman' : 'Prekinuta veza'}
                      </div>
                    </div>
                  </div>
                  <div className="text-xs font-mono-tabular font-semibold text-emerald-700 whitespace-nowrap shrink-0">
                    Start: Višća
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Route Preview */}
      <ZiviniceRouteMap players={room.players} youId={youId} />
    </div>
  );
}
