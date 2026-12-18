import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Flag, MapPin, Navigation } from 'lucide-react';
import { ZIVINICE_CHECKPOINTS, ZIVINICE_TARGET_KM } from '../../shared/types';
import type { PlayerState } from '../../shared/types';
import { VehicleIcon } from './VehicleIcon';

interface ZiviniceRouteMapProps {
  players: PlayerState[];
  youId: string | null;
  compactOnMobile?: boolean;
}

function getPointAlongRoute(km: number): { x: number; y: number } {
  const clamped = Math.max(0, Math.min(km, ZIVINICE_TARGET_KM));
  const cps = ZIVINICE_CHECKPOINTS;
  for (let i = 0; i < cps.length - 1; i++) {
    const a = cps[i];
    const b = cps[i + 1];
    if (clamped >= a.km && clamped <= b.km) {
      const span = b.km - a.km || 1;
      const t = (clamped - a.km) / span;
      const midX = (a.x + b.x) / 2;
      const midY = (a.y + b.y) / 2 + (i % 2 === 0 ? -24 : 24);
      const u = 1 - t;
      const x = u * u * a.x + 2 * u * t * midX + t * t * b.x;
      const y = u * u * a.y + 2 * u * t * midY + t * t * b.y;
      return { x, y };
    }
  }
  const last = cps[cps.length - 1];
  return { x: last.x, y: last.y };
}

export function getCheckpointForKm(km: number): string {
  let current = ZIVINICE_CHECKPOINTS[0].name;
  for (const cp of ZIVINICE_CHECKPOINTS) {
    if (km >= cp.km) {
      current = cp.name;
    }
  }
  return current;
}

function LandmarkGlyph({ id, x, y, reached }: { id: string; x: number; y: number; reached: boolean }) {
  const stroke = reached ? '#34D399' : '#94A3B8';
  const accent = reached ? '#FBBF24' : '#64748B';

  switch (id) {
    case 'visca':
      return (
        <g transform={`translate(${x}, ${y - 38})`} opacity="0.95">
          {/* Evergreen pines / hills start */}
          <polygon points="-16,12 -10,-2 -4,12" fill="#065F46" stroke={stroke} strokeWidth="1" />
          <polygon points="-6,12 2,-10 10,12" fill="#047857" stroke={stroke} strokeWidth="1" />
          <polygon points="6,12 13,0 20,12" fill="#065F46" stroke={stroke} strokeWidth="1" />
        </g>
      );
    case 'nurkic':
      return (
        <g transform={`translate(${x}, ${y - 34})`}>
          {/* Fuel station canopy */}
          <rect x="-18" y="-12" width="36" height="7" rx="2" fill={reached ? '#D97706' : '#334155'} stroke={accent} strokeWidth="1.2" />
          <line x1="-11" y1="-5" x2="-11" y2="10" stroke="#CBD5E1" strokeWidth="2.5" />
          <line x1="11" y1="-5" x2="11" y2="10" stroke="#CBD5E1" strokeWidth="2.5" />
          <rect x="-4" y="0" width="8" height="10" rx="1" fill="#0F172A" stroke={accent} strokeWidth="1" />
        </g>
      );
    case 'veliki_aden':
      return (
        <g transform={`translate(${x}, ${y - 36})`}>
          {/* Commercial plaza */}
          <rect x="-18" y="-8" width="36" height="19" rx="2" fill="#1E293B" stroke={stroke} strokeWidth="1.2" />
          <rect x="-13" y="-3" width="6" height="6" fill={accent} opacity="0.9" />
          <rect x="-3" y="-3" width="6" height="6" fill={accent} opacity="0.9" />
          <rect x="7" y="-3" width="6" height="6" fill={accent} opacity="0.9" />
          <rect x="-5" y="5" width="10" height="6" fill="#0F172A" />
        </g>
      );
    case 'gimnazija':
      return (
        <g transform={`translate(${x}, ${y - 38})`}>
          {/* School building with gable */}
          <polygon points="-20,-2 0,-15 20,-2" fill="#1E293B" stroke={stroke} strokeWidth="1.2" />
          <rect x="-16" y="-2" width="32" height="14" fill="#0F172A" stroke={stroke} strokeWidth="1.2" />
          <circle cx="0" cy="-6" r="3" fill={accent} />
          <rect x="-3" y="4" width="6" height="8" fill={stroke} opacity="0.6" />
        </g>
      );
    case 'centar':
      return (
        <g transform={`translate(${x}, ${y - 38})`}>
          {/* Town center skyline */}
          <rect x="-18" y="-4" width="10" height="16" fill="#1E293B" stroke={stroke} strokeWidth="1" />
          <rect x="-6" y="-12" width="12" height="24" fill="#0F172A" stroke={stroke} strokeWidth="1.2" />
          <rect x="8" y="-1" width="10" height="13" fill="#1E293B" stroke={stroke} strokeWidth="1" />
          <circle cx="-1" cy="-6" r="1.5" fill={accent} />
          <circle cx="3" cy="-6" r="1.5" fill={accent} />
          <circle cx="-1" cy="0" r="1.5" fill={accent} />
          <circle cx="3" cy="0" r="1.5" fill={accent} />
        </g>
      );
    case 'bkc':
      return (
        <g transform={`translate(${x}, ${y - 38})`}>
          {/* Cultural hall arched facade */}
          <rect x="-19" y="-6" width="38" height="18" rx="2" fill="#1E293B" stroke={stroke} strokeWidth="1.2" />
          <path d="M -20 -6 Q 0 -20 20 -6 Z" fill="#064E3B" stroke={stroke} strokeWidth="1.2" />
          <path d="M -10 12 L -10 2 Q 0 -5 10 2 L 10 12" fill="none" stroke={accent} strokeWidth="1.5" />
        </g>
      );
    case 'bingo':
      return (
        <g transform={`translate(${x}, ${y - 42})`}>
          {/* Grand Bingo City Centar shopping mall + finish banner */}
          <rect x="-24" y="-8" width="48" height="24" rx="3" fill="#0F172A" stroke="#F59E0B" strokeWidth="1.8" />
          <rect x="-19" y="-3" width="38" height="5" rx="1" fill="#F59E0B" opacity="0.9" />
          <rect x="-16" y="5" width="8" height="11" fill="#34D399" opacity="0.6" />
          <rect x="-4" y="5" width="8" height="11" fill="#34D399" opacity="0.8" />
          <rect x="8" y="5" width="8" height="11" fill="#34D399" opacity="0.6" />
          {/* Checkered flag pole */}
          <line x1="20" y1="-8" x2="20" y2="-24" stroke="#FDE68A" strokeWidth="2" />
          <rect x="20" y="-24" width="14" height="9" fill="#FFFFFF" stroke="#0F172A" strokeWidth="0.6" />
          <rect x="20" y="-24" width="7" height="4.5" fill="#0F172A" />
          <rect x="27" y="-19.5" width="7" height="4.5" fill="#0F172A" />
        </g>
      );
    default:
      return null;
  }
}

export function ZiviniceRouteMap({ players, youId, compactOnMobile = true }: ZiviniceRouteMapProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showFullMapMobile, setShowFullMapMobile] = useState(false);

  const maxPlayerKm = useMemo(
    () => players.reduce((max, p) => Math.max(max, p.totalKm), 0),
    [players]
  );

  const focusPlayer = useMemo(() => {
    return players.find((p) => p.id === youId) ?? players[0] ?? null;
  }, [players, youId]);

  const roadPath = useMemo(() => {
    const cps = ZIVINICE_CHECKPOINTS;
    let d = `M ${cps[0].x} ${cps[0].y}`;
    for (let i = 0; i < cps.length - 1; i++) {
      const a = cps[i];
      const b = cps[i + 1];
      const midX = (a.x + b.x) / 2;
      const midY = (a.y + b.y) / 2 + (i % 2 === 0 ? -24 : 24);
      d += ` Q ${midX} ${midY}, ${b.x} ${b.y}`;
    }
    return d;
  }, []);

  const progressPath = useMemo(() => {
    const targetKm = focusPlayer ? focusPlayer.totalKm : maxPlayerKm;
    const steps = 48;
    const clamped = Math.max(0, Math.min(targetKm, ZIVINICE_TARGET_KM));
    if (clamped <= 0) return '';
    const pts: string[] = [];
    for (let s = 0; s <= steps; s++) {
      const km = (clamped * s) / steps;
      const pt = getPointAlongRoute(km);
      pts.push(`${s === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [focusPlayer, maxPlayerKm]);

  const orderedPlayers = useMemo(() => {
    return [...players].sort((a, b) => {
      if (a.id === youId) return 1;
      if (b.id === youId) return -1;
      return a.totalKm - b.totalKm;
    });
  }, [players, youId]);

  const activeCheckpoint = useMemo(() => {
    if (selectedId) return ZIVINICE_CHECKPOINTS.find((c) => c.id === selectedId) ?? null;
    if (focusPlayer) {
      const name = getCheckpointForKm(focusPlayer.totalKm);
      return ZIVINICE_CHECKPOINTS.find((c) => c.name === name) ?? ZIVINICE_CHECKPOINTS[0];
    }
    return ZIVINICE_CHECKPOINTS[0];
  }, [selectedId, focusPlayer]);

  const progressPct = focusPlayer
    ? Math.min(100, Math.round((focusPlayer.totalKm / ZIVINICE_TARGET_KM) * 100))
    : 0;

  return (
    <div className="bg-[#0B1E24] border border-slate-800 rounded-2xl overflow-hidden shadow-lg shadow-slate-900/10 text-white">
      {/* Map Header Bar */}
      <div className="px-4 py-3.5 sm:px-5 sm:py-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/10">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-emerald-300 text-xs font-medium">
            <Navigation className="w-3.5 h-3.5 shrink-0" />
            <span>Ruta Živinice · 7 gradskih stanica</span>
          </div>
          <h2 className="text-base sm:text-lg font-bold text-white truncate mt-0.5">
            Višća → Bingo City Centar
          </h2>
        </div>

        <div className="flex items-center gap-3">
          {focusPlayer && (
            <div className="text-right">
              <div className="text-[11px] text-slate-400">Tvoja pozicija ({progressPct}%)</div>
              <div className="text-sm font-bold text-emerald-300 font-mono-tabular whitespace-nowrap">
                {getCheckpointForKm(focusPlayer.totalKm)} · {focusPlayer.totalKm}/{ZIVINICE_TARGET_KM} km
              </div>
            </div>
          )}

          {compactOnMobile && (
            <button
              type="button"
              onClick={() => setShowFullMapMobile((v) => !v)}
              className="sm:hidden h-9 px-3 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{showFullMapMobile ? 'Lista' : 'Karta'}</span>
              {showFullMapMobile ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>
      </div>

      {/* Mobile Compact Horizontal Progress Track (when not expanded to SVG) */}
      {compactOnMobile && !showFullMapMobile && (
        <div className="sm:hidden px-4 py-4 space-y-3">
          <div className="relative h-3 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-amber-400 transition-all duration-500 rounded-full"
              style={{ width: `${Math.max(4, progressPct)}%` }}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            {ZIVINICE_CHECKPOINTS.map((cp, idx) => {
              const reached = (focusPlayer?.totalKm ?? 0) >= cp.km;
              const playersHere = players.filter((p) => {
                const nextCp = ZIVINICE_CHECKPOINTS[idx + 1];
                return p.totalKm >= cp.km && (!nextCp || p.totalKm < nextCp.km);
              });
              return (
                <button
                  key={cp.id}
                  type="button"
                  onClick={() => setSelectedId(cp.id)}
                  className={`text-left rounded-xl px-3 py-2 border transition-colors min-h-[44px] ${
                    reached
                      ? 'bg-emerald-500/15 border-emerald-400/40'
                      : 'bg-white/5 border-white/10'
                  } ${idx === ZIVINICE_CHECKPOINTS.length - 1 ? 'col-span-2' : ''}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-white truncate">{cp.name}</span>
                    <span className="text-[10px] font-mono-tabular text-slate-300 shrink-0">{cp.km} km</span>
                  </div>
                  {playersHere.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1 mt-1.5">
                      {playersHere.map((p) => (
                        <span
                          key={p.id}
                          className="inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-950/70 text-white"
                          style={{ borderColor: p.color, borderWidth: 1 }}
                        >
                          <VehicleIcon vehicle={p.vehicle} className="w-2.5 h-2.5" />
                          <span>{p.name.slice(0, 8)}</span>
                        </span>
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Rich Illustrated Cartographic SVG Map (always visible on sm+, toggleable on mobile) */}
      <div className={`${compactOnMobile && !showFullMapMobile ? 'hidden sm:block' : 'block'} relative w-full overflow-x-auto`}>
        <svg
          viewBox="0 0 1000 325"
          className="w-full min-w-[640px] sm:min-w-0 h-auto select-none block"
          role="img"
          aria-label="Ilustrirana karta rute kroz Živinice od Višće do Bingo City Centra"
        >
          <defs>
            <linearGradient id="nightSkyTerrain" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0E262E" />
              <stop offset="50%" stopColor="#0D2229" />
              <stop offset="100%" stopColor="#0A1B21" />
            </linearGradient>
            <linearGradient id="konjuhHills" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#14532D" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#064E3B" stopOpacity="0.1" />
            </linearGradient>
            <linearGradient id="progressGlow" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#FBBF24" />
            </linearGradient>
            <pattern id="cartoGrid" width="44" height="44" patternUnits="userSpaceOnUse">
              <path d="M 44 0 L 0 0 0 44" fill="none" stroke="#94A3B8" strokeWidth="0.5" strokeOpacity="0.08" />
            </pattern>
            <filter id="glowSoft" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Base cartographic terrain */}
          <rect x="0" y="0" width="1000" height="325" fill="url(#nightSkyTerrain)" />
          <rect x="0" y="0" width="1000" height="325" fill="url(#cartoGrid)" />

          {/* Topographic contour hills (Konjuh mountain backdrop) */}
          <path
            d="M 0 92 Q 110 26, 240 62 T 500 38 T 770 64 T 1000 32 L 1000 0 L 0 0 Z"
            fill="url(#konjuhHills)"
          />
          <path
            d="M 0 112 Q 140 58, 290 92 T 590 66 T 870 86 T 1000 62"
            fill="none"
            stroke="#34D399"
            strokeWidth="1"
            strokeOpacity="0.18"
          />
          <path
            d="M 0 132 Q 160 88, 320 118 T 640 94 T 900 108 T 1000 92"
            fill="none"
            stroke="#34D399"
            strokeWidth="0.8"
            strokeOpacity="0.11"
          />

          {/* Subtle city block silhouettes along Živinice corridor */}
          <g fill="#1E3A42" opacity="0.55">
            <rect x="330" y="255" width="22" height="10" rx="1" />
            <rect x="358" y="259" width="16" height="8" rx="1" />
            <rect x="476" y="168" width="18" height="9" rx="1" />
            <rect x="615" y="228" width="24" height="10" rx="1" />
            <rect x="646" y="232" width="18" height="9" rx="1" />
            <rect x="758" y="166" width="20" height="9" rx="1" />
            <rect x="892" y="242" width="26" height="10" rx="1" />
          </g>

          {/* Animated Spreča river ribbon */}
          <path
            d="M 0 286 Q 180 264, 360 292 T 720 278 T 1000 294 L 1000 325 L 0 325 Z"
            fill="#0284C7"
            opacity="0.22"
          />
          <path
            d="M 0 294 Q 180 272, 360 300 T 720 286 T 1000 302"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="1.6"
            strokeDasharray="10 14"
            strokeOpacity="0.45"
            className="animate-water"
          />

          {/* Subtle route label captions for terrain */}
          <text x="18" y="24" fill="#6EE7B7" opacity="0.42" style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', letterSpacing: '0.12em' }}>
            OBRONCI KONJUHA
          </text>
          <text x="20" y="314" fill="#7DD3FC" opacity="0.5" style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', letterSpacing: '0.12em' }}>
            RIJEKA SPREČA
          </text>

          {/* Decorative scattered pine trees */}
          <g fill="#065F46" opacity="0.7">
            <polygon points="122,126 128,108 134,126" />
            <polygon points="138,132 143,118 148,132" />
            <polygon points="278,102 284,84 290,102" />
            <polygon points="432,96 437,80 442,96" />
            <polygon points="572,102 578,86 584,102" />
            <polygon points="712,92 717,76 722,92" />
            <polygon points="852,106 858,90 864,106" />
          </g>

          {/* Road outer shoulder glow, asphalt body, and dashed center stripe */}
          <path
            d={roadPath}
            fill="none"
            stroke="#1E293B"
            strokeWidth="22"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={roadPath}
            fill="none"
            stroke="#334155"
            strokeWidth="15"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={roadPath}
            fill="none"
            stroke="#E2E8F0"
            strokeWidth="1.5"
            strokeDasharray="8 9"
            strokeLinecap="round"
            opacity="0.55"
          />

          {/* Glowing progress trail for current player */}
          {progressPath && (
            <path
              d={progressPath}
              fill="none"
              stroke="url(#progressGlow)"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#glowSoft)"
            />
          )}

          {/* Checkpoints & Illustrated Landmarks */}
          {ZIVINICE_CHECKPOINTS.map((cp, idx) => {
            const reached = maxPlayerKm >= cp.km;
            const isSelected = activeCheckpoint?.id === cp.id;
            const isStart = idx === 0;
            const isFinish = idx === ZIVINICE_CHECKPOINTS.length - 1;

            return (
              <g
                key={cp.id}
                onClick={() => setSelectedId(cp.id)}
                className="cursor-pointer"
              >
                <LandmarkGlyph id={cp.id} x={cp.x} y={cp.y} reached={reached} />

                {/* Selection ring */}
                {isSelected && (
                  <circle
                    cx={cp.x}
                    cy={cp.y}
                    r={isFinish ? 20 : 16}
                    fill="none"
                    stroke="#FBBF24"
                    strokeWidth="1.5"
                    strokeDasharray="4 3"
                    opacity="0.85"
                  />
                )}

                {/* Node dot */}
                <circle
                  cx={cp.x}
                  cy={cp.y}
                  r={isStart || isFinish ? 11 : 8}
                  fill={reached ? '#10B981' : '#0F172A'}
                  stroke={isFinish ? '#F59E0B' : reached ? '#A7F3D0' : '#94A3B8'}
                  strokeWidth="3"
                />

                {/* Label plate directly below checkpoint */}
                <g transform={`translate(${cp.x}, ${cp.y + 30})`}>
                  <rect
                    x={cp.name.length > 16 ? -68 : -48}
                    y="-12"
                    width={cp.name.length > 16 ? 136 : 96}
                    height="30"
                    rx="6"
                    fill="#081418"
                    fillOpacity="0.82"
                    stroke={isSelected ? '#F59E0B' : reached ? '#10B981' : '#334155'}
                    strokeWidth="1"
                  />
                  <text
                    y="1"
                    textAnchor="middle"
                    fill="#F8FAFC"
                    style={{ fontSize: '10.5px', fontWeight: 700, fontFamily: 'var(--font-sans)' }}
                  >
                    {cp.name}
                  </text>
                  <text
                    y="13"
                    textAnchor="middle"
                    fill={isFinish ? '#FCD34D' : '#94A3B8'}
                    style={{ fontSize: '9px', fontFamily: 'var(--font-mono)' }}
                  >
                    {cp.km} km
                  </text>
                </g>
              </g>
            );
          })}

          {/* Animated Player Markers */}
          {orderedPlayers.map((player, index) => {
            const pt = getPointAlongRoute(player.totalKm);
            const isYou = player.id === youId;
            const sameBucketIndex = orderedPlayers
              .slice(0, index)
              .filter((other) => Math.abs(other.totalKm - player.totalKm) < 28).length;
            const offsetY = sameBucketIndex * -18;

            return (
              <g
                key={player.id}
                style={{
                  transform: `translate(${pt.x}px, ${pt.y - 24 + offsetY}px)`,
                  transition: 'transform 650ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                <line x1="0" y1="12" x2="0" y2="24" stroke={player.color} strokeWidth="2.5" />
                <circle
                  cx="0"
                  cy="0"
                  r={isYou ? 16 : 13}
                  fill={player.color}
                  stroke="#FFFFFF"
                  strokeWidth={isYou ? 3 : 2}
                />
                <foreignObject x="-9" y="-9" width="18" height="18" className="pointer-events-none">
                  <div className="w-full h-full flex items-center justify-center text-white">
                    <VehicleIcon vehicle={player.vehicle} className="w-3.5 h-3.5" />
                  </div>
                </foreignObject>
                <g transform="translate(0, -21)">
                  <rect
                    x="-38"
                    y="-12"
                    width="76"
                    height="15"
                    rx="4"
                    fill={isYou ? '#FBBF24' : '#0F172A'}
                    stroke={isYou ? '#F59E0B' : '#475569'}
                    strokeWidth="1"
                  />
                  <text
                    y="-1.5"
                    textAnchor="middle"
                    fill={isYou ? '#0F172A' : '#FFFFFF'}
                    style={{ fontSize: '9.5px', fontWeight: 800, fontFamily: 'var(--font-sans)' }}
                  >
                    {player.name.length > 10 ? `${player.name.slice(0, 9)}…` : player.name}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Bottom checkpoint info & legend bar */}
      <div className="px-4 py-2.5 sm:px-5 bg-slate-950/60 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-3 text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>
              <strong className="text-white">{activeCheckpoint?.name}</strong>
              {activeCheckpoint ? ` · ${activeCheckpoint.subtitle} (${activeCheckpoint.km} km)` : ''}
            </span>
          </span>
        </div>
        <div className="flex items-center gap-3 text-slate-400">
          <span className="inline-flex items-center gap-1">
            <Flag className="w-3.5 h-3.5 text-amber-400" />
            <span>Cilj: {ZIVINICE_TARGET_KM} km</span>
          </span>
        </div>
      </div>
    </div>
  );
}
