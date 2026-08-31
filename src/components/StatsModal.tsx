import React, { useState } from 'react';
import { SolitaireStats } from '../types';
import { X, Trophy, Flame, Clock, Award, RotateCcw, Target, Layers, DollarSign } from 'lucide-react';

interface StatsModalProps {
  isOpen: boolean;
  stats: SolitaireStats;
  onClose: () => void;
  onResetStats: () => void;
}

export const StatsModal: React.FC<StatsModalProps> = ({
  isOpen,
  stats,
  onClose,
  onResetStats,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'history'>('overview');
  const [historyFilter, setHistoryFilter] = useState<'all' | 'won' | 'lost'>('all');
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  if (!isOpen) return null;

  const winRate = stats.gamesPlayed > 0 ? ((stats.gamesWon / stats.gamesPlayed) * 100).toFixed(1) : '0.0';
  
  const avgScore = stats.gamesPlayed > 0
    ? Math.round(stats.history.reduce((acc, h) => acc + h.score, 0) / stats.history.length || 0)
    : 0;

  const formatTime = (secs: number | null) => {
    if (secs === null || secs === undefined) return '--:--';
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${rem.toString().padStart(2, '0')}`;
  };

  const formatTotalTime = (secs: number) => {
    const hours = Math.floor(secs / 3600);
    const mins = Math.floor((secs % 3600) / 60);
    if (hours > 0) return `${hours}h ${mins}m`;
    return `${mins}m ${secs % 60}s`;
  };

  const filteredHistory = stats.history.filter((entry) => {
    if (historyFilter === 'won') return entry.won;
    if (historyFilter === 'lost') return !entry.won;
    return true;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div
        id="stats-modal-card"
        className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-800 bg-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">Statistics Dashboard</h2>
              <p className="text-xs text-slate-400">Long-term progress & historic scores</p>
            </div>
          </div>
          <button
            id="close-stats-modal-btn"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 px-6 pt-4 border-b border-slate-800/80 bg-slate-900/40">
          <button
            id="stats-tab-overview"
            onClick={() => setActiveTab('overview')}
            className={`pb-3 px-4 text-xs font-bold uppercase tracking-wider border-b-2 transition-all ${
              activeTab === 'overview'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Overview & Records
          </button>
          <button
            id="stats-tab-history"
            onClick={() => setActiveTab('history')}
            className={`pb-3 px-4 text-xs font-bold uppercase tracking-wider border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'history'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>Match History</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-800 text-slate-300">
              {stats.history.length}
            </span>
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
          {activeTab === 'overview' ? (
            <div className="space-y-6">
              {/* Primary Metric Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700/60">
                  <div className="flex items-center justify-between text-slate-400 mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider">Win Rate</span>
                    <Target className="w-4 h-4 text-indigo-400" />
                  </div>
                  <p className="text-xl sm:text-2xl font-black text-white">{winRate}%</p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    {stats.gamesWon} of {stats.gamesPlayed}
                  </p>
                </div>

                <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700/60">
                  <div className="flex items-center justify-between text-slate-400 mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider">Best Score</span>
                    <Award className="w-4 h-4 text-amber-400" />
                  </div>
                  <p className="text-xl sm:text-2xl font-black text-amber-300">{stats.bestScore.toLocaleString()}</p>
                  <p className="text-[11px] text-slate-400 mt-1">Avg: {avgScore.toLocaleString()}</p>
                </div>

                <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700/60">
                  <div className="flex items-center justify-between text-slate-400 mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider">Vegas Bank</span>
                    <DollarSign className="w-4 h-4 text-amber-400" />
                  </div>
                  <p className={`text-xl sm:text-2xl font-black font-mono ${stats.vegasBankroll >= 0 ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {stats.vegasBankroll >= 0 ? `+$${stats.vegasBankroll}` : `-$${Math.abs(stats.vegasBankroll)}`}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1">Running balance</p>
                </div>

                <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700/60">
                  <div className="flex items-center justify-between text-slate-400 mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider">Best Time</span>
                    <Clock className="w-4 h-4 text-emerald-400" />
                  </div>
                  <p className="text-xl sm:text-2xl font-black font-mono text-white">{formatTime(stats.bestTimeSeconds)}</p>
                  <p className="text-[11px] text-slate-400 mt-1">Fewest: {stats.fewestMovesWin ?? '--'} moves</p>
                </div>

                <div className="bg-slate-800/60 p-4 rounded-xl border border-slate-700/60">
                  <div className="flex items-center justify-between text-slate-400 mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider">Win Streak</span>
                    <Flame className="w-4 h-4 text-rose-400" />
                  </div>
                  <p className="text-xl sm:text-2xl font-black text-emerald-400">{stats.currentStreak}</p>
                  <p className="text-[11px] text-slate-400 mt-1">Longest: {stats.maxStreak}</p>
                </div>
              </div>

              {/* Secondary Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-800/40 p-5 rounded-xl border border-slate-700/50 space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                    <Layers className="w-4 h-4 text-indigo-400" />
                    Activity Totals
                  </h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between py-1 border-b border-slate-800">
                      <span className="text-slate-400">Total Games Played</span>
                      <span className="font-semibold text-white">{stats.gamesPlayed}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-800">
                      <span className="text-slate-400">Victories (Won)</span>
                      <span className="font-semibold text-emerald-400">{stats.gamesWon}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-800">
                      <span className="text-slate-400">Losses / Resets</span>
                      <span className="font-semibold text-rose-400">{stats.gamesPlayed - stats.gamesWon}</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-slate-400">Total Time Played</span>
                      <span className="font-semibold text-indigo-300">{formatTotalTime(stats.totalTimePlayed)}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-800/40 p-5 rounded-xl border border-slate-700/50 space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-amber-400" />
                    High Scores & Efficiency
                  </h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between py-1 border-b border-slate-800">
                      <span className="text-slate-400">Highest Game Score</span>
                      <span className="font-bold text-amber-300 font-mono">{stats.bestScore.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-800">
                      <span className="text-slate-400">Fastest Win Duration</span>
                      <span className="font-bold text-white font-mono">{formatTime(stats.bestTimeSeconds)}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-800">
                      <span className="text-slate-400">Fewest Moves Win</span>
                      <span className="font-bold text-white font-mono">{stats.fewestMovesWin ? `${stats.fewestMovesWin} moves` : 'None yet'}</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-slate-400">Max Win Streak</span>
                      <span className="font-bold text-emerald-400 font-mono">{stats.maxStreak}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Filter Tabs */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-lg border border-slate-700">
                  <button
                    onClick={() => setHistoryFilter('all')}
                    className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                      historyFilter === 'all' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    All ({stats.history.length})
                  </button>
                  <button
                    onClick={() => setHistoryFilter('won')}
                    className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                      historyFilter === 'won' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Won ({stats.history.filter(h => h.won).length})
                  </button>
                  <button
                    onClick={() => setHistoryFilter('lost')}
                    className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                      historyFilter === 'lost' ? 'bg-rose-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Lost ({stats.history.filter(h => !h.won).length})
                  </button>
                </div>
              </div>

              {/* History Table */}
              {filteredHistory.length === 0 ? (
                <div className="text-center py-12 text-slate-500 bg-slate-800/20 rounded-xl border border-slate-800">
                  <Trophy className="w-10 h-10 mx-auto text-slate-600 mb-2 opacity-50" />
                  <p className="text-sm font-semibold">No historic game records found.</p>
                  <p className="text-xs text-slate-500 mt-0.5">Complete games to populate your score ledger!</p>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-700/80">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-800/90 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-700">
                      <tr>
                        <th className="py-3 px-4">Result</th>
                        <th className="py-3 px-4">Date</th>
                        <th className="py-3 px-4">Score</th>
                        <th className="py-3 px-4">Moves</th>
                        <th className="py-3 px-4">Time</th>
                        <th className="py-3 px-4">Mode</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {filteredHistory.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-800/40 transition-colors">
                          <td className="py-3 px-4">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase tracking-wide ${
                                item.won
                                  ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-500/40'
                                  : 'bg-rose-950/80 text-rose-400 border border-rose-500/40'
                              }`}
                            >
                              {item.won ? 'Victory' : 'Loss'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-slate-300">{item.date}</td>
                          <td className="py-3 px-4 font-mono font-bold text-white">
                            {item.scoringMode === 'vegas'
                              ? `${item.score >= 0 ? '$' : '-$'}${Math.abs(item.score)}`
                              : item.score.toLocaleString()}
                          </td>
                          <td className="py-3 px-4 font-mono text-slate-300">{item.moves}</td>
                          <td className="py-3 px-4 font-mono text-indigo-300">{formatTime(item.timeSeconds)}</td>
                          <td className="py-3 px-4 text-slate-400">
                            {item.scoringMode === 'vegas' ? 'Vegas' : 'Standard'} (D{item.drawCount})
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-800 bg-slate-900/80">
          <div>
            {showResetConfirm ? (
              <div className="flex items-center gap-2">
                <span className="text-xs text-rose-400 font-semibold">Confirm erase all stats?</span>
                <button
                  id="confirm-reset-stats-btn"
                  onClick={() => {
                    onResetStats();
                    setShowResetConfirm(false);
                  }}
                  className="px-2.5 py-1 bg-rose-600 hover:bg-rose-500 text-white rounded text-xs font-bold"
                >
                  Yes, Reset
                </button>
                <button
                  onClick={() => setShowResetConfirm(false)}
                  className="px-2.5 py-1 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded text-xs"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                id="reset-stats-init-btn"
                onClick={() => setShowResetConfirm(true)}
                className="text-xs text-slate-500 hover:text-rose-400 flex items-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset All Stats</span>
              </button>
            )}
          </div>

          <button
            id="close-stats-footer-btn"
            onClick={onClose}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold shadow-md shadow-indigo-600/30 transition-all"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
