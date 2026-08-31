import React from 'react';
import { Trophy, Clock, Play, BarChart3, Sparkles, RefreshCw, Globe, Award } from 'lucide-react';
import { ScoringMode } from '../types';
import { formatDateReadable } from '../utils/dailyChallenge';

interface WinModalProps {
  isOpen: boolean;
  score: number;
  moves: number;
  timeSeconds: number;
  isNewBestScore: boolean;
  isNewBestTime: boolean;
  scoringMode?: ScoringMode;
  seed?: number;
  isDailyChallenge?: boolean;
  dailyChallengeDate?: string;
  onPlayAgain: () => void;
  onReplayDeal: () => void;
  onViewStats: () => void;
  onTriggerCascade: () => void;
  onOpenLeaderboard?: () => void;
}

export const WinModal: React.FC<WinModalProps> = ({
  isOpen,
  score,
  moves,
  timeSeconds,
  isNewBestScore,
  isNewBestTime,
  scoringMode = 'standard',
  seed,
  isDailyChallenge = false,
  dailyChallengeDate,
  onPlayAgain,
  onReplayDeal,
  onViewStats,
  onTriggerCascade,
  onOpenLeaderboard,
}) => {
  if (!isOpen) return null;

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remainingSecs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      <div
        id="win-modal-card"
        className={`bg-slate-900 border-2 rounded-2xl w-full max-w-md shadow-2xl p-6 sm:p-8 text-center relative overflow-hidden ${
          isDailyChallenge
            ? 'border-amber-400/90 shadow-amber-500/30 ring-2 ring-amber-400/40'
            : 'border-indigo-500/80 shadow-indigo-500/20'
        }`}
      >
        {/* Decorative background glow */}
        <div
          className={`absolute -top-24 left-1/2 -translate-x-1/2 w-48 h-48 rounded-full blur-3xl pointer-events-none ${
            isDailyChallenge ? 'bg-amber-500/25' : 'bg-indigo-500/20'
          }`}
        />

        {/* Victory Icon */}
        <div className="mx-auto w-16 h-16 bg-gradient-to-tr from-amber-500 to-yellow-300 rounded-2xl flex items-center justify-center shadow-lg shadow-amber-500/30 mb-4 border border-amber-200/50 animate-bounce">
          <Trophy className="w-8 h-8 text-slate-950" />
        </div>

        {isDailyChallenge ? (
          <>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-black uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5" /> Daily Crown Collected! 👑
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight uppercase">
              Challenge Won!
            </h2>
            <p className="text-xs sm:text-sm text-amber-200/90 mt-1 font-medium">
              {dailyChallengeDate ? formatDateReadable(dailyChallengeDate) : 'Today\'s Daily Challenge'}
            </p>
          </>
        ) : (
          <>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight uppercase">
              Victory Achieved!
            </h2>
            <p className="text-sm text-indigo-300 mt-1">
              {scoringMode === 'vegas'
                ? 'Full House! You cleared all 52 cards for max Vegas payout!'
                : 'You conquered all 4 suits in Klondike Solitaire!'}
            </p>
          </>
        )}

        {/* Score & Time Badges */}
        <div className="grid grid-cols-3 gap-3 my-6">
          <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700">
            <span className="text-[10px] uppercase font-bold text-slate-400">
              {scoringMode === 'vegas' ? 'Payout' : 'Score'}
            </span>
            <p className="text-lg font-black text-amber-300 mt-0.5">
              {scoringMode === 'vegas' ? `+$208 ($260)` : score.toLocaleString()}
            </p>
            {isNewBestScore && (
              <span className="text-[9px] font-bold text-amber-400 bg-amber-950/80 px-1.5 py-0.5 rounded border border-amber-600/50 mt-1 inline-block">
                NEW BEST!
              </span>
            )}
          </div>

          <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700">
            <span className="text-[10px] uppercase font-bold text-slate-400">Time</span>
            <p className="text-lg font-black font-mono text-indigo-200 mt-0.5 flex items-center justify-center gap-1">
              <Clock className="w-3.5 h-3.5 inline" />
              {formatTime(timeSeconds)}
            </p>
            {isNewBestTime && (
              <span className="text-[9px] font-bold text-emerald-400 bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-600/50 mt-1 inline-block">
                FASTEST!
              </span>
            )}
          </div>

          <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700">
            <span className="text-[10px] uppercase font-bold text-slate-400">Moves</span>
            <p className="text-lg font-black font-mono text-white mt-0.5">{moves}</p>
          </div>
        </div>

        {/* Daily Challenge Leaderboard Link */}
        {isDailyChallenge && onOpenLeaderboard && (
          <button
            onClick={onOpenLeaderboard}
            className="w-full mb-3 py-3 px-4 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 rounded-xl text-xs font-black flex items-center justify-center gap-2 shadow-lg shadow-amber-900/40 border border-amber-200 transition-all cursor-pointer"
          >
            <Globe className="w-4 h-4" />
            <span>SEE YOUR RANK ON WORLDWIDE LEADERBOARD</span>
          </button>
        )}

        {/* Card Cascade Animation trigger */}
        <button
          onClick={onTriggerCascade}
          className="w-full mb-4 py-2.5 px-4 bg-gradient-to-r from-amber-600 to-indigo-600 hover:from-amber-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-lg transition-all"
        >
          <Sparkles className="w-4 h-4 text-amber-200" />
          <span>Launch Classic Card Cascade Bounce</span>
        </button>

        {/* Action Buttons */}
        <div className="grid grid-cols-3 gap-2 mt-2">
          <button
            id="win-view-stats-btn"
            onClick={onViewStats}
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 py-2.5 rounded-xl font-bold text-xs border border-slate-700 flex items-center justify-center gap-1.5 transition-all"
          >
            <BarChart3 className="w-3.5 h-3.5 text-indigo-400" />
            <span>Stats</span>
          </button>
          <button
            id="win-replay-btn"
            onClick={onReplayDeal}
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 py-2.5 rounded-xl font-bold text-xs border border-slate-700 flex items-center justify-center gap-1.5 transition-all"
            title={`Replay Deal #${seed}`}
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-400" />
            <span>Replay</span>
          </button>
          <button
            id="win-play-again-btn"
            onClick={onPlayAgain}
            className="bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white py-2.5 rounded-xl font-bold text-xs border border-indigo-400 shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-1.5 transition-all"
          >
            <Play className="w-3.5 h-3.5 fill-white" />
            <span>New Game</span>
          </button>
        </div>
      </div>
    </div>
  );
};
