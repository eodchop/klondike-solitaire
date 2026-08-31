import React from 'react';
import { SolitaireStats } from '../types';
import { ChevronRight, Award, Trophy } from 'lucide-react';

interface FooterStatsProps {
  stats: SolitaireStats;
  onOpenStatsModal: () => void;
}

export const FooterStats: React.FC<FooterStatsProps> = ({ stats, onOpenStatsModal }) => {
  const winRate = stats.gamesPlayed > 0 ? ((stats.gamesWon / stats.gamesPlayed) * 100).toFixed(1) : '0.0';

  const formatTime = (secs: number | null) => {
    if (secs === null) return '--:--';
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${rem.toString().padStart(2, '0')}`;
  };

  // Recent 6 matches
  const recentHistory = stats.history.slice(0, 7);

  return (
    <footer
      onClick={onOpenStatsModal}
      className="mt-6 bg-slate-800/80 hover:bg-slate-800/95 backdrop-blur rounded-2xl p-4 sm:p-6 border border-slate-700/80 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4 cursor-pointer transition-all hover:border-indigo-500/50 group"
      title="Click to view detailed statistics dashboard & match history"
    >
      <div className="grid grid-cols-2 sm:flex items-center gap-6 sm:gap-12 w-full sm:w-auto">
        <div>
          <p className="text-[10px] text-slate-400 uppercase tracking-widest mb-1 font-semibold">Win Rate</p>
          <p className="text-xl sm:text-2xl font-bold text-white tracking-tight">{winRate}%</p>
        </div>
        <div>
          <p className="text-[10px] text-slate-400 uppercase tracking-widest mb-1 font-semibold">Total Wins</p>
          <p className="text-xl sm:text-2xl font-bold text-indigo-300 tracking-tight flex items-center gap-1.5">
            <Trophy className="w-4 h-4 text-amber-400 inline" />
            {stats.gamesWon} <span className="text-xs text-slate-500 font-normal">/ {stats.gamesPlayed}</span>
          </p>
        </div>
        <div>
          <p className="text-[10px] text-slate-400 uppercase tracking-widest mb-1 font-semibold">Best Time</p>
          <p className="text-xl sm:text-2xl font-bold text-white font-mono">{formatTime(stats.bestTimeSeconds)}</p>
        </div>
        <div>
          <p className="text-[10px] text-slate-400 uppercase tracking-widest mb-1 font-semibold">Current Streak</p>
          <p className="text-xl sm:text-2xl font-bold text-emerald-400 tracking-tight flex items-center gap-1.5">
            <Award className="w-4 h-4 text-emerald-400 inline" />
            {stats.currentStreak} <span className="text-xs text-slate-500 font-normal">({stats.maxStreak} max)</span>
          </p>
        </div>
      </div>

      <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center w-full sm:w-auto pt-2 sm:pt-0 border-t border-slate-700/50 sm:border-0">
        <div className="flex items-center gap-2">
          <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold sm:mb-2">Recent Games</p>
          <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all" />
        </div>
        <div className="flex items-center gap-1.5">
          {recentHistory.length > 0 ? (
            recentHistory.map((entry) => (
              <div
                key={entry.id}
                title={`${entry.won ? 'Win' : 'Loss'} • Score: ${entry.score} • ${entry.date}`}
                className={`w-3.5 h-3.5 rounded-full transition-transform hover:scale-125 shadow-sm ${
                  entry.won ? 'bg-emerald-500 ring-2 ring-emerald-500/30' : 'bg-rose-500 ring-2 ring-rose-500/30'
                }`}
              />
            ))
          ) : (
            <span className="text-xs text-slate-500 italic">No games recorded yet</span>
          )}
        </div>
      </div>
    </footer>
  );
};
