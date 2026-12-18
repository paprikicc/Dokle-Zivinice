import { useEffect, useState } from 'react';
import { ArrowRight, Bomb, BookOpenCheck, Clock, Flame, Globe, MapPin, Plus, Users } from 'lucide-react';
import { ZIVINICE_CHECKPOINTS } from '../../shared/types';
import type { DifficultyMode, VehicleId } from '../../shared/types';
import { VEHICLE_OPTIONS, VehicleIcon } from './VehicleIcon';

interface HomeScreenProps {
  connected: boolean;
  error: string | null;
  onCreateRoom: (name: string, vehicle: VehicleId, difficulty: DifficultyMode) => void;
  onJoinRoom: (code: string, name: string, vehicle: VehicleId) => void;
  onClearError: () => void;
}

const DIFFICULTY_OPTIONS: { id: DifficultyMode; label: string; desc: string }[] = [
  { id: 'mix', label: 'Miks', desc: 'Klasična + teža' },
  { id: 'hard', label: 'Teža', desc: 'Pravi kviz izazov' },
  { id: 'classic', label: 'Klasična', desc: 'Brza za društvo' },
];

export function HomeScreen({
  connected,
  error,
  onCreateRoom,
  onJoinRoom,
  onClearError,
}: HomeScreenProps) {
  const [name, setName] = useState(() => localStorage.getItem('dokle_ziv_name') || '');
  const [vehicle, setVehicle] = useState<VehicleId>(
    () => (localStorage.getItem('dokle_ziv_vehicle') as VehicleId) || 'auto'
  );
  const [difficulty, setDifficulty] = useState<DifficultyMode>('mix');
  const [joinCode, setJoinCode] = useState('');
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const kod = params.get('kod');
    if (kod) {
      setJoinCode(kod.toUpperCase().slice(0, 6));
    }
  }, []);

  const persistProfile = (n: string, v: VehicleId) => {
    localStorage.setItem('dokle_ziv_name', n);
    localStorage.setItem('dokle_ziv_vehicle', v);
  };

  const handleCreate = () => {
    const clean = name.trim();
    if (!clean) return;
    persistProfile(clean, vehicle);
    onCreateRoom(clean, vehicle, difficulty);
  };

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = name.trim();
    const code = joinCode.trim().toUpperCase();
    if (!clean || !code) return;
    persistProfile(clean, vehicle);
    onJoinRoom(code, clean, vehicle);
  };

  const canSubmitName = name.trim().length > 0 && connected;

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Main 2-column Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        {/* Left: Controls & Entry */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 sm:p-8 shadow-sm flex flex-col justify-between">
          <div className="space-y-5">
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-emerald-700">
                Multiplayer kviz · 575 pitanja · Wikipedia provjera (BS & EN)
              </p>
              <h1
                className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 leading-[1.12]"
                style={{ textWrap: 'balance' }}
              >
                Od Višće do Bingo City Centra za 8 pitanja
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Upiši bilo koji tačan odgovor na <strong className="text-slate-900">bosanskom ili engleskom</strong>.
                Naš sudija preko Wikipedije priznaje i rijetke odgovore van osnovne liste i nagrađuje ih{' '}
                <strong className="text-amber-700">BOMBOM</strong>.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="bg-red-50 border border-red-200 text-red-800 rounded-xl px-4 py-3 text-sm flex items-center justify-between gap-3"
              >
                <span>{error}</span>
                <button
                  type="button"
                  onClick={onClearError}
                  className="text-xs font-semibold text-red-700 hover:text-red-900 whitespace-nowrap shrink-0 min-h-[32px]"
                >
                  Zatvori
                </button>
              </div>
            )}

            {/* Player Identity Form */}
            <div className="space-y-4 pt-3 border-t border-slate-100">
              <div>
                <label htmlFor="player-name" className="block text-sm font-semibold text-slate-800 mb-1.5">
                  Tvoje ime u igri
                </label>
                <input
                  id="player-name"
                  type="text"
                  maxLength={20}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (error) onClearError();
                  }}
                  placeholder="Unesi nadimak (npr. Emir)"
                  className="w-full h-12 px-4 rounded-xl border border-slate-300 bg-slate-50 text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white transition-colors"
                />
              </div>

              <div>
                <span className="block text-sm font-semibold text-slate-800 mb-2">
                  Izaberi vozilo za utrku
                </span>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {VEHICLE_OPTIONS.map((opt) => {
                    const active = vehicle === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setVehicle(opt.id)}
                        className={`min-h-[48px] px-2 rounded-xl border text-xs font-semibold flex flex-col items-center justify-center gap-0.5 transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-[#0B1E24] border-[#0B1E24] text-emerald-300 shadow-sm'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <VehicleIcon vehicle={opt.id} className="w-4 h-4" />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="block text-sm font-semibold text-slate-800 mb-2">
                  Težina pitanja (za novu partiju)
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {DIFFICULTY_OPTIONS.map((opt) => {
                    const active = difficulty === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setDifficulty(opt.id)}
                        className={`min-h-[48px] px-3 py-2 rounded-xl border text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100'
                        }`}
                      >
                        <div className="text-xs font-bold leading-tight">{opt.label}</div>
                        <div className={`text-[11px] leading-tight mt-0.5 ${active ? 'text-emerald-100' : 'text-slate-500'}`}>
                          {opt.desc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Primary Actions: Create OR Join by Code */}
            <div className="space-y-3.5 pt-2">
              <button
                type="button"
                disabled={!canSubmitName}
                onClick={handleCreate}
                className="w-full h-12 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-all whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>Napravi novu partiju</span>
              </button>

              <div className="relative flex items-center py-0.5">
                <div className="flex-grow border-t border-slate-200" />
                <span className="mx-3 text-xs text-slate-400">ili uđi preko koda</span>
                <div className="flex-grow border-t border-slate-200" />
              </div>

              <form onSubmit={handleJoin} className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  maxLength={6}
                  value={joinCode}
                  onChange={(e) => {
                    setJoinCode(e.target.value.toUpperCase());
                    if (error) onClearError();
                  }}
                  placeholder="KOD (npr. ZIV42)"
                  aria-label="Kod partije"
                  className="flex-1 h-12 px-4 rounded-xl border border-slate-300 bg-slate-50 text-base text-slate-900 font-mono-tabular uppercase tracking-widest placeholder:normal-case placeholder:tracking-normal placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white"
                />
                <button
                  type="submit"
                  disabled={!canSubmitName || joinCode.trim().length < 4}
                  className="h-12 px-5 rounded-xl bg-[#0B1E24] hover:bg-slate-800 active:scale-[0.99] disabled:bg-slate-200 disabled:text-slate-400 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-all whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
                >
                  <span>Uđi u partiju</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>

          {!connected && (
            <p className="mt-4 text-xs text-amber-700 font-medium">
              Povezivanje sa serverom za igru...
            </p>
          )}
        </div>

        {/* Right: Hero Visual + Route Strip */}
        <div className="lg:col-span-6 bg-[#0B1E24] border border-slate-800 rounded-2xl overflow-hidden shadow-lg shadow-slate-900/10 flex flex-col">
          <div className="relative flex-1 min-h-[240px] sm:min-h-[300px] bg-slate-900">
            {!imgFailed ? (
              <img
                src="/src/assets/images/zivinice_route_hero_1797536486168.jpg"
                alt="Ilustracija rute kroz Živinice od Višće do Bingo City Centra"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-emerald-900 via-slate-900 to-slate-800 flex flex-col items-center justify-center p-8 text-center">
                <MapPin className="w-10 h-10 text-emerald-400 mb-3" />
                <p className="text-lg font-bold text-white">Ruta kroz Živinice</p>
                <p className="text-sm text-slate-300 mt-1">Višća → Bingo City Centar</p>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B1E24] via-[#0B1E24]/30 to-transparent" />
            <div className="absolute bottom-0 inset-x-0 p-5 sm:p-7 text-white">
              <p className="text-xs font-semibold text-emerald-300 mb-1.5">
                Gradska etapa · 7 stanica · 800 km
              </p>
              <p className="text-base sm:text-xl font-bold leading-snug">
                Višća → Nurkić pumpa → Veliki Aden → Gimnazija → Centar → BKC Matijas Markelić → Bingo City Centar
              </p>
            </div>
          </div>

          <div id="stanice" className="p-5 sm:p-6 bg-[#0B1E24] border-t border-white/10">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div>
                <div className="text-slate-400">Start</div>
                <div className="font-bold text-white mt-0.5">{ZIVINICE_CHECKPOINTS[0].name}</div>
              </div>
              <div>
                <div className="text-slate-400">Sredina puta</div>
                <div className="font-bold text-white mt-0.5">Gimnazija · Centar</div>
              </div>
              <div>
                <div className="text-slate-400">Pred cilj</div>
                <div className="font-bold text-white mt-0.5">BKC Matijas Markelić</div>
              </div>
              <div>
                <div className="text-slate-400">Cilj utrke</div>
                <div className="font-bold text-amber-300 mt-0.5">Bingo City Centar</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section id="pravila" className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-8 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-emerald-700 font-bold text-sm">
              <BookOpenCheck className="w-4 h-4 shrink-0" />
              <span>Wikipedia provjera uživo</span>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Više nisi ograničen na 7 odgovora — svaki tačan odgovor koji postoji na Wikipediji i u stvarnom svijetu se priznaje!
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-blue-700 font-bold text-sm">
              <Globe className="w-4 h-4 shrink-0" />
              <span>Bosanski i engleski</span>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Piši odgovore na bosanskom ili engleskom jeziku (npr. <em>Switzerland</em> ili <em>Švicarska</em>), bez brige oko kvačica.
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-amber-700 font-bold text-sm">
              <Bomb className="w-4 h-4 shrink-0" />
              <span>Rijetkost = BOMBA</span>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Očigledni odgovori nose 20 km. Što je odgovor teži i rjeđi, to ideš brže — do 150 km za BOMBU plus 30 km za brzinu.
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-slate-900 font-bold text-sm">
              <Flame className="w-4 h-4 text-orange-600 shrink-0" />
              <span>575 pitanja i teži mod</span>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Dodato je 75 zahtjevnijih pitanja iz geografije, historije, nauke i sporta. Svaka partija povlači nova pitanja.
            </p>
          </div>
        </div>
        <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            <span>30 sekundi po pitanju · brzina se računa u trenutku slanja</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5" />
            <span>Do 12 igrača u istoj sobi preko koda</span>
          </span>
        </div>
      </section>
    </div>
  );
}
