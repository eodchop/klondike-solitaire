import React, { useState } from 'react';
import {
  RotateCcw,
  Lightbulb,
  BarChart3,
  Settings,
  Play,
  Sparkles,
  Volume2,
  VolumeX,
  Code2,
  RefreshCw,
  Award,
  ChevronDown,
  DollarSign,
  Layers,
  Calendar,
  Globe,
  Trophy,
  Download
} from 'lucide-react';
import { ScoringMode } from '../types';

interface HeaderProps {
  score: number;
  timeSeconds: number;
  moves: number;
  undoAvailable: boolean;
  undoCount: number;
  canAutoSolve: boolean;
  soundEnabled: boolean;
  scoringMode: ScoringMode;
  vegasBankroll: number;
  seed: number;
  dealType: 'random' | 'winnable';
  isDailyChallenge?: boolean;
  hasTodayCrown?: boolean;
  onUndo: () => void;
  onHint: () => void;
  onAutoComplete: () => void;
  onNewGame: (options?: { winnable?: boolean; seed?: number }) => void;
  onReplayCurrentDeal: () => void;
  onOpenStats: () => void;
  onOpenSettings: () => void;
  onOpenDeckPicker?: () => void;
  onOpenDailyChallenge?: () => void;
  onOpenLeaderboard?: () => void;
  onToggleSound: () => void;
  onOpenCCode: () => void;
  onOpenInstall?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  score,
  timeSeconds,
  moves,
  undoAvailable,
  undoCount,
  canAutoSolve,
  soundEnabled,
  scoringMode,
  vegasBankroll,
  seed,
  dealType,
  isDailyChallenge = false,
  hasTodayCrown = false,
  onUndo,
  onHint,
  onAutoComplete,
  onNewGame,
  onReplayCurrentDeal,
  onOpenStats,
  onOpenSettings,
  onOpenDeckPicker,
  onOpenDailyChallenge,
  onOpenLeaderboard,
  onToggleSound,
  onOpenCCode,
  onOpenInstall,
}) => {
  const [isNewGameMenuOpen, setIsNewGameMenuOpen] = useState(false);

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remainingSecs.toString().padStart(2, '0')}`;
  };

  const formatScore = (val: number) => {
    if (scoringMode === 'vegas') {
      const isNeg = val < 0;
      return `${isNeg ? '-$' : '$'}${Math.abs(val)}`;
    }
    return val.toLocaleString();
  };

  return (
    <header className="w-full flex flex-col md:flex-row items-center justify-between gap-4 mb-6">
      {/* Brand Logo & Title */}
      <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 text-white p-2 rounded-xl shadow-lg shadow-indigo-600/30 border border-indigo-400/40">
            <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
            </svg>
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-1.5">
              KLONDIKE <span className="text-indigo-400 font-extrabold text-sm sm:text-base px-2 py-0.5 bg-indigo-950/80 border border-indigo-500/30 rounded-md">PRO</span>
            </h1>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-[10px] font-mono text-slate-400">
                Seed: #{seed}
              </span>
              {dealType === 'winnable' && (
                <span className="text-[9px] px-1.5 py-0.2 bg-emerald-950 text-emerald-400 border border-emerald-700/50 rounded font-bold uppercase tracking-wider flex items-center gap-0.5">
                  <Award className="w-2.5 h-2.5" /> Winnable
                </span>
              )}
              {scoringMode === 'vegas' && (
                <span className="text-[9px] px-1.5 py-0.2 bg-amber-950 text-amber-300 border border-amber-700/50 rounded font-bold uppercase tracking-wider flex items-center gap-0.5">
                  <DollarSign className="w-2.5 h-2.5" /> Vegas
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Quick mobile buttons */}
        <div className="flex items-center gap-1.5 md:hidden">
          {onOpenDailyChallenge && (
            <button
              id="mobile-daily-btn"
              onClick={onOpenDailyChallenge}
              className={`p-2 rounded-lg border text-amber-300 relative ${
                hasTodayCrown
                  ? 'bg-amber-950/60 border-amber-500/50'
                  : 'bg-gradient-to-r from-amber-600 to-amber-500 text-slate-950 font-black border-amber-300 shadow-md animate-pulse'
              }`}
              title="Daily Challenge"
            >
              <Trophy className="w-4 h-4" />
            </button>
          )}
          {onOpenLeaderboard && (
            <button
              id="mobile-leaderboard-btn"
              onClick={onOpenLeaderboard}
              className="p-2 rounded-lg bg-slate-800 border border-slate-700 text-amber-400 hover:text-white"
              title="Worldwide Leaderboard"
            >
              <Globe className="w-4 h-4" />
            </button>
          )}
          <button
            id="mobile-sound-toggle-btn"
            onClick={onToggleSound}
            className="p-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 hover:text-white"
            title={soundEnabled ? "Mute sounds" : "Enable sounds"}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-indigo-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
          </button>
          <button
            id="mobile-stats-btn"
            onClick={onOpenStats}
            className="p-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 hover:text-white"
            title="Statistics"
          >
            <BarChart3 className="w-4 h-4 text-indigo-400" />
          </button>
        </div>
      </div>

      {/* Pill Stats Bar (Score, Time, Moves) */}
      <div className="flex items-center bg-slate-800/90 backdrop-blur px-5 sm:px-8 py-2.5 sm:py-3 rounded-full border border-slate-700 shadow-inner w-full md:w-auto justify-around md:justify-center gap-4 sm:gap-8">
        <div className="flex flex-col items-center">
          <span className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold">
            {scoringMode === 'vegas' ? 'Vegas Balance' : 'Score'}
          </span>
          <span className={`text-lg sm:text-xl font-mono font-bold ${
            scoringMode === 'vegas'
              ? score >= 0
                ? 'text-emerald-400'
                : 'text-amber-400'
              : 'text-white'
          }`}>
            {formatScore(score)}
          </span>
        </div>
        <div className="w-px h-7 sm:h-8 bg-slate-700"></div>
        <div className="flex flex-col items-center">
          <span className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold">Time</span>
          <span className="text-lg sm:text-xl font-mono font-bold text-indigo-200">{formatTime(timeSeconds)}</span>
        </div>
        <div className="w-px h-7 sm:h-8 bg-slate-700"></div>
        <div className="flex flex-col items-center">
          <span className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold">Moves</span>
          <span className="text-lg sm:text-xl font-mono font-bold text-white">{moves}</span>
        </div>
        {scoringMode === 'vegas' && (
          <>
            <div className="w-px h-7 sm:h-8 bg-slate-700 hidden lg:block"></div>
            <div className="flex-col items-center hidden lg:flex">
              <span className="text-[10px] uppercase tracking-widest text-amber-400 font-semibold">Bankroll</span>
              <span className="text-sm font-mono font-bold text-amber-300">
                {vegasBankroll >= 0 ? `+$${vegasBankroll}` : `-$${Math.abs(vegasBankroll)}`}
              </span>
            </div>
          </>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 w-full md:w-auto justify-end">
        {/* Auto Complete / Finish (when eligible) */}
        {canAutoSolve && (
          <button
            id="auto-complete-btn"
            onClick={onAutoComplete}
            className="bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-1.5 border border-emerald-400 shadow-lg shadow-emerald-900/30 transition-all animate-bounce"
            title="Auto-solve the rest of the game"
          >
            <Sparkles className="w-4 h-4 text-emerald-200" />
            <span>AUTO-FINISH</span>
          </button>
        )}

        {/* Undo Button */}
        <button
          id="undo-btn"
          onClick={onUndo}
          disabled={!undoAvailable}
          className={`px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-1.5 border transition-all ${
            undoAvailable
              ? 'bg-slate-800 hover:bg-slate-700 text-slate-100 border-slate-600 shadow-md cursor-pointer hover:border-slate-500'
              : 'bg-slate-800/40 text-slate-500 border-slate-800 cursor-not-allowed'
          }`}
          title={undoAvailable ? `Undo previous move (${undoCount} in stack)` : 'No moves to undo'}
        >
          <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-indigo-400" />
          <span>UNDO</span>
          {undoCount > 0 && (
            <span className="text-[10px] px-1.5 py-0.2 bg-slate-700 rounded-full text-slate-300">
              {undoCount}
            </span>
          )}
        </button>

        {/* Hint Button */}
        <button
          id="hint-btn"
          onClick={onHint}
          className="bg-slate-800 hover:bg-slate-700 text-slate-100 px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-1.5 border border-slate-600 shadow-md hover:border-slate-500 transition-all"
          title="Get a move suggestion"
        >
          <Lightbulb className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" />
          <span className="hidden sm:inline">HINT</span>
        </button>

        {/* Replay Deal Button */}
        <button
          id="replay-deal-btn"
          onClick={onReplayCurrentDeal}
          className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 sm:px-3 py-2 sm:py-2.5 rounded-lg text-xs font-semibold flex items-center gap-1 border border-slate-600 shadow-md hover:border-slate-500 transition-all"
          title={`Replay current deal #${seed}`}
        >
          <RefreshCw className="w-3.5 h-3.5 text-slate-400" />
          <span className="hidden lg:inline">REPLAY</span>
        </button>

        {/* Daily Challenge Button */}
        {onOpenDailyChallenge && (
          <button
            id="daily-challenge-btn"
            onClick={onOpenDailyChallenge}
            className={`px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-lg text-xs sm:text-sm font-black flex items-center gap-1.5 border shadow-md transition-all ${
              isDailyChallenge
                ? 'bg-amber-500 text-slate-950 border-amber-300 ring-2 ring-amber-400/50 shadow-amber-900/30'
                : hasTodayCrown
                ? 'bg-slate-800 hover:bg-slate-700 text-amber-300 border-amber-500/40 hover:border-amber-400'
                : 'bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-slate-950 border-amber-300 shadow-amber-900/40 animate-pulse'
            }`}
            title="Play Today's Worldwide Seeded Challenge"
          >
            <Trophy className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>DAILY</span>
            {hasTodayCrown && <span className="text-[10px]">👑</span>}
          </button>
        )}

        {/* Worldwide Leaderboard Button */}
        {onOpenLeaderboard && (
          <button
            id="leaderboard-btn"
            onClick={onOpenLeaderboard}
            className="hidden sm:flex bg-slate-800 hover:bg-slate-700 text-slate-100 px-2.5 sm:px-3 py-2 sm:py-2.5 rounded-lg text-xs sm:text-sm font-semibold items-center gap-1.5 border border-amber-500/30 shadow-md hover:border-amber-400 transition-all text-amber-300"
            title="Worldwide Daily Leaderboard & Rankings"
          >
            <Globe className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" />
            <span className="hidden lg:inline">LEADERBOARD</span>
          </button>
        )}

        {/* Decks Gallery Button */}
        {onOpenDeckPicker && (
          <button
            id="deck-picker-btn"
            onClick={onOpenDeckPicker}
            className="bg-slate-800 hover:bg-slate-700 text-slate-100 px-2.5 sm:px-3 py-2 sm:py-2.5 rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-1.5 border border-indigo-500/40 shadow-md hover:border-indigo-400 transition-all text-indigo-300"
            title="Choose from 10 Handcrafted Deck Styles"
          >
            <Layers className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-indigo-400" />
            <span className="hidden md:inline">DECKS</span>
          </button>
        )}

        {/* Install / Download Locally Button */}
        {onOpenInstall && (
          <button
            id="install-locally-btn"
            onClick={onOpenInstall}
            className="bg-emerald-950/80 hover:bg-emerald-900/90 text-emerald-300 px-2.5 sm:px-3 py-2 sm:py-2.5 rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-1.5 border border-emerald-500/40 shadow-md hover:border-emerald-400 transition-all hover:scale-105 active:scale-95"
            title="Download and Install Locally (PWA / C Engine / Node.js)"
          >
            <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400" />
            <span className="hidden sm:inline">INSTALL</span>
          </button>
        )}

        {/* Desktop C Source */}
        <button
          id="c-code-btn"
          onClick={onOpenCCode}
          className="bg-slate-800 hover:bg-slate-700 text-slate-100 px-2.5 sm:px-3 py-2 sm:py-2.5 rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-1.5 border border-slate-600 shadow-md hover:border-slate-500 transition-all text-slate-300"
          title="View & Download C Source Code & Raylib GUI"
        >
          <Code2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400" />
          <span className="hidden xl:inline">C SOURCE</span>
        </button>

        {/* Stats Button */}
        <button
          id="stats-btn"
          onClick={onOpenStats}
          className="hidden md:flex bg-slate-800 hover:bg-slate-700 text-slate-100 px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-lg text-xs sm:text-sm font-semibold items-center gap-1.5 border border-slate-600 shadow-md hover:border-slate-500 transition-all"
          title="View Statistics & Historic Scores"
        >
          <BarChart3 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-indigo-400" />
          <span>STATS</span>
        </button>

        {/* Settings Button */}
        <button
          id="settings-btn"
          onClick={onOpenSettings}
          className="bg-slate-800 hover:bg-slate-700 text-slate-100 p-2 sm:p-2.5 rounded-lg border border-slate-600 shadow-md hover:border-slate-500 transition-all"
          title="Game Settings"
        >
          <Settings className="w-4 h-4 text-slate-300" />
        </button>

        {/* New Game Dropdown Button */}
        <div className="relative">
          <div className="flex rounded-lg shadow-lg shadow-indigo-600/30 overflow-hidden">
            <button
              id="new-game-btn"
              onClick={() => onNewGame()}
              className="bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white px-3.5 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-bold border-y border-l border-indigo-400 flex items-center gap-1.5 transition-all"
            >
              <Play className="w-3.5 h-3.5 fill-white" />
              <span>NEW GAME</span>
            </button>
            <button
              id="new-game-menu-toggle"
              onClick={() => setIsNewGameMenuOpen(prev => !prev)}
              className="bg-indigo-700 hover:bg-indigo-600 text-white px-2 py-2 sm:py-2.5 border-y border-r border-indigo-400 transition-all"
              title="Deal options"
            >
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Dropdown Options */}
          {isNewGameMenuOpen && (
            <div
              className="absolute right-0 mt-2 w-52 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-50 py-1.5 animate-fadeIn"
              onMouseLeave={() => setIsNewGameMenuOpen(false)}
            >
              {onOpenDailyChallenge && (
                <button
                  onClick={() => {
                    setIsNewGameMenuOpen(false);
                    onOpenDailyChallenge();
                  }}
                  className="w-full text-left px-4 py-2 text-xs font-bold text-amber-300 hover:bg-slate-800 flex items-center gap-2 border-b border-slate-800 pb-2 mb-1"
                >
                  <Trophy className="w-3.5 h-3.5 text-amber-400" />
                  <span>Daily Challenge 👑</span>
                </button>
              )}
              <button
                onClick={() => {
                  setIsNewGameMenuOpen(false);
                  onNewGame({ winnable: false });
                }}
                className="w-full text-left px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800 flex items-center gap-2"
              >
                <Play className="w-3.5 h-3.5 text-indigo-400" />
                <span>Random Deal</span>
              </button>
              <button
                onClick={() => {
                  setIsNewGameMenuOpen(false);
                  onNewGame({ winnable: true });
                }}
                className="w-full text-left px-4 py-2 text-xs font-semibold text-emerald-300 hover:bg-slate-800 flex items-center gap-2"
              >
                <Award className="w-3.5 h-3.5 text-emerald-400" />
                <span>Guaranteed Winnable</span>
              </button>
              <button
                onClick={() => {
                  setIsNewGameMenuOpen(false);
                  onReplayCurrentDeal();
                }}
                className="w-full text-left px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 flex items-center gap-2 border-t border-slate-800 mt-1 pt-2"
              >
                <RefreshCw className="w-3.5 h-3.5 text-slate-400" />
                <span>Replay Deal #{seed}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
