import { useState } from 'react';
import { LogOut, Volume2, VolumeX } from 'lucide-react';
import { GameOverScreen } from './components/GameOverScreen';
import { GameplayScreen } from './components/GameplayScreen';
import { HomeScreen } from './components/HomeScreen';
import { LobbyScreen } from './components/LobbyScreen';
import { useGameSocket } from './hooks/useGameSocket';
import { soundFX } from './utils/sound';

export default function App() {
  const {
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
  } = useGameSocket();

  const [muted, setMuted] = useState(false);

  const toggleMute = () => {
    const next = !muted;
    soundFX.muted = next;
    setMuted(next);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#EEF2F6] text-slate-900">
      {/* Strict 3-Zone Top Bar Contract (compact 56px mobile, 64px desktop) */}
      <header className="bg-white/95 backdrop-blur-md border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <a
            href="/"
            onClick={(e) => {
              if (room) {
                e.preventDefault();
                leaveRoom();
              }
            }}
            className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 font-display whitespace-nowrap shrink-0"
          >
            Dokle Živinice
          </a>

          {/* Zone 2: Concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            {!room ? (
              <>
                <a href="#stanice" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
                  Stanice
                </a>
                <a href="#pravila" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
                  Pravila igre
                </a>
              </>
            ) : (
              <>
                <span className="text-slate-900 font-mono-tabular font-bold whitespace-nowrap shrink-0">
                  Kod: {room.code}
                </span>
                <span className="text-slate-500 whitespace-nowrap shrink-0">
                  Igrača: {room.players.length}
                </span>
                <span className="text-slate-500 whitespace-nowrap shrink-0">
                  Baza: {room.totalQuestionsInBank} pitanja
                </span>
              </>
            )}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center gap-3 shrink-0">
            {room ? (
              <button
                type="button"
                onClick={leaveRoom}
                className="h-9 px-3.5 sm:px-4 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Napusti partiju</span>
                <span className="sm:hidden">Izađi</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={toggleMute}
                className="h-9 px-3.5 sm:px-4 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span>{muted ? 'Zvuk isključen' : 'Zvuk uključen'}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3.5 sm:px-6 py-4 sm:py-8">
        {!room && (
          <HomeScreen
            connected={connected}
            error={error}
            onCreateRoom={createRoom}
            onJoinRoom={joinRoom}
            onClearError={clearError}
          />
        )}

        {room && room.phase === 'LOBBY' && (
          <LobbyScreen
            room={room}
            youId={youId}
            onStartGame={startGame}
            onSetDifficulty={setDifficulty}
          />
        )}

        {room && (room.phase === 'QUESTION' || room.phase === 'ROUND_RESULT') && (
          <GameplayScreen
            room={room}
            youId={youId}
            serverOffsetMs={serverOffsetMs}
            feedback={feedback}
            checkingQuery={checkingQuery}
            onSubmitAnswer={submitAnswer}
            onNextRound={nextRound}
          />
        )}

        {room && room.phase === 'GAME_OVER' && (
          <GameOverScreen room={room} youId={youId} onRestartGame={restartGame} />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 px-4 sm:px-6 text-center text-xs text-slate-500">
        Dokle Živinice · Ruta od Višće do Bingo City Centra · 575 pitanja · Wikipedia provjera (BS & EN)
      </footer>
    </div>
  );
}
