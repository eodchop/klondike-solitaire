import React from 'react';
import { Calendar, Trophy, Globe, Award, Sparkles, X, RotateCcw } from 'lucide-react';
import { formatDateReadable } from '../utils/dailyChallenge';
import { DailyChallengeCompletion } from '../types';

interface DailyChallengeBarProps {
  date: string;
  seed: number;
  completion?: DailyChallengeCompletion;
  onOpenCalendar: () => void;
  onOpenLeaderboard: () => void;
  onRestartChallenge: () => void;
  onExitChallenge: () => void;
}

export const DailyChallengeBar: React.FC<DailyChallengeBarProps> = ({
  date,
  seed,
  completion,
  onOpenCalendar,
  onOpenLeaderboard,
  onRestartChallenge,
  onExitChallenge,
}) => {
  const isCompleted = completion?.completed;

  return (
    <div
      id="daily-challenge-banner"
      className="w-full mb-4 bg-gradient-to-r from-amber-950/80 via-slate-900/90 to-indigo-950/80 border border-amber-500/40 rounded-2xl p-3 sm:p-4 shadow-xl shadow-amber-950/20 backdrop-blur flex flex-col md:flex-row items-center justify-between gap-3 text-white"
    >
      {/* Left info: Crown icon, Date, Seed */}
      <div className="flex items-center gap-3 w-full md:w-auto">
        <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-tr from-amber-600 to-amber-400 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-amber-500/20 shrink-0 border border-amber-200/50 animate-pulse">
          <Trophy className="w-5 h-5 sm:w-6 sm:h-6" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Worldwide Daily Challenge
            </span>
            <span className="text-xs font-mono text-slate-400">
              Seed #{seed}
            </span>
          </div>
          <h2 className="text-base sm:text-lg font-bold text-white tracking-tight flex items-center gap-2 mt-0.5">
            {formatDateReadable(date)}
            {isCompleted && (
              <span className="text-xs px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-700/60 font-semibold flex items-center gap-1">
                <Award className="w-3 h-3 text-amber-400" /> Crown Won!
              </span>
            )}
          </h2>
        </div>
      </div>

      {/* Right actions: Leaderboard, Calendar, Restart, Exit */}
      <div className="flex items-center gap-2 w-full md:w-auto justify-end flex-wrap">
        <button
          id="daily-bar-leaderboard-btn"
          onClick={onOpenLeaderboard}
          className="bg-amber-600 hover:bg-amber-500 text-slate-950 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-xs font-black flex items-center gap-1.5 shadow-lg shadow-amber-900/30 border border-amber-300 transition-all cursor-pointer"
        >
          <Globe className="w-3.5 h-3.5" />
          <span>LEADERBOARD</span>
        </button>

        <button
          id="daily-bar-calendar-btn"
          onClick={onOpenCalendar}
          className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 sm:py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border border-slate-700 hover:border-slate-600 transition-all cursor-pointer"
        >
          <Calendar className="w-3.5 h-3.5 text-indigo-400" />
          <span>CALENDAR</span>
        </button>

        <button
          id="daily-bar-restart-btn"
          onClick={onRestartChallenge}
          className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1.5 sm:py-2 rounded-xl text-xs font-bold flex items-center gap-1 border border-slate-700 transition-all cursor-pointer"
          title="Restart this Daily Challenge from move 1"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">RESTART</span>
        </button>

        <button
          id="daily-bar-exit-btn"
          onClick={onExitChallenge}
          className="bg-slate-800/80 hover:bg-rose-950/80 text-slate-400 hover:text-rose-300 p-1.5 sm:p-2 rounded-xl border border-slate-700 hover:border-rose-700 transition-all cursor-pointer"
          title="Exit Daily Challenge mode back to Free Play"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
