import React, { useState } from 'react';
import { X, Trophy, Calendar as CalendarIcon, ChevronLeft, ChevronRight, Play, Award, CheckCircle2, Flame, Globe } from 'lucide-react';
import { DailyChallengeCompletion } from '../types';
import { getTodayDateString, getDaysInMonth, getMonthlyChallengeStats, formatDateReadable } from '../utils/dailyChallenge';

interface DailyChallengeModalProps {
  isOpen: boolean;
  dailyChallenges: Record<string, DailyChallengeCompletion>;
  currentPlayingDate?: string;
  onClose: () => void;
  onSelectDate: (dateStr: string) => void;
  onOpenLeaderboardForDate: (dateStr: string) => void;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export const DailyChallengeModal: React.FC<DailyChallengeModalProps> = ({
  isOpen,
  dailyChallenges,
  currentPlayingDate,
  onClose,
  onSelectDate,
  onOpenLeaderboardForDate,
}) => {
  const today = getTodayDateString();
  const todayDateObj = new Date();

  const [currentYear, setCurrentYear] = useState<number>(todayDateObj.getFullYear());
  const [currentMonth, setCurrentMonth] = useState<number>(todayDateObj.getMonth());

  if (!isOpen) return null;

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDayOfWeek = new Date(currentYear, currentMonth, 1).getDay(); // 0 = Sunday

  const monthlyStats = getMonthlyChallengeStats(dailyChallenges, currentYear, currentMonth);

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(prev => prev - 1);
    } else {
      setCurrentMonth(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    // Prevent navigating past current actual month/year
    if (currentYear === todayDateObj.getFullYear() && currentMonth >= todayDateObj.getMonth()) {
      return;
    }
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(prev => prev + 1);
    } else {
      setCurrentMonth(prev => prev + 1);
    }
  };

  const isNextDisabled = currentYear === todayDateObj.getFullYear() && currentMonth >= todayDateObj.getMonth();

  const todayCompleted = Boolean(dailyChallenges[today]?.completed);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      <div
        id="daily-challenge-modal"
        className="bg-slate-900 border border-amber-500/40 rounded-2xl w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl shadow-amber-950/30 overflow-hidden text-white"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-amber-950/60 via-slate-900 to-indigo-950/60 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-tr from-amber-600 to-amber-400 text-slate-950 shadow-md">
              <Trophy className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-white tracking-tight flex items-center gap-2">
                Daily Challenges Calendar
              </h2>
              <p className="text-xs text-amber-300/90 font-medium">
                Play the same seeded deal as players worldwide each day
              </p>
            </div>
          </div>

          <button
            id="close-daily-modal-btn"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5">
          {/* Today Callout Card */}
          <div className="bg-gradient-to-r from-amber-950/40 via-slate-800/80 to-indigo-950/40 border border-amber-500/30 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 shrink-0 text-xl font-bold">
                {todayCompleted ? '👑' : <CalendarIcon className="w-6 h-6 text-amber-400" />}
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-amber-400 flex items-center gap-1">
                  Today's Challenge
                </span>
                <h3 className="text-base sm:text-lg font-bold text-white">
                  {formatDateReadable(today)}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {todayCompleted
                    ? `Completed with score ${dailyChallenges[today]?.score.toLocaleString()} in ${Math.floor(dailyChallenges[today]?.timeSeconds / 60)}m ${dailyChallenges[today]?.timeSeconds % 60}s!`
                    : 'Compete for the #1 spot on the global leaderboard!'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                id="play-today-challenge-btn"
                onClick={() => {
                  onSelectDate(today);
                  onClose();
                }}
                className="flex-1 sm:flex-initial bg-amber-500 hover:bg-amber-400 text-slate-950 px-4 py-2.5 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-amber-900/30 transition-all cursor-pointer"
              >
                <Play className="w-4 h-4 fill-slate-950" />
                <span>{todayCompleted ? 'REPLAY TODAY' : 'PLAY TODAY'}</span>
              </button>
              <button
                onClick={() => {
                  onOpenLeaderboardForDate(today);
                }}
                className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 transition-all cursor-pointer"
                title="View Today's Leaderboard"
              >
                <Globe className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Month Stats Bar: Crowns, Streak, Progress */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 text-center">
            <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/80">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-center gap-1">
                <Trophy className="w-3 h-3 text-amber-400" /> Crowns
              </span>
              <p className="text-lg sm:text-xl font-black text-amber-300 mt-0.5">
                {monthlyStats.crownCount} <span className="text-xs font-normal text-slate-400">/ {monthlyStats.totalDays}</span>
              </p>
            </div>

            <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/80">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-center gap-1">
                <Flame className="w-3 h-3 text-orange-400" /> Current Streak
              </span>
              <p className="text-lg sm:text-xl font-black text-orange-400 mt-0.5">
                {monthlyStats.currentStreak} <span className="text-xs font-normal text-slate-400">days</span>
              </p>
            </div>

            <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/80">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-center gap-1">
                <Award className="w-3 h-3 text-emerald-400" /> Completion
              </span>
              <p className="text-lg sm:text-xl font-black text-emerald-300 mt-0.5">
                {Math.round((monthlyStats.completedCount / monthlyStats.totalDays) * 100)}%
              </p>
            </div>
          </div>

          {/* Calendar Grid */}
          <div className="bg-slate-800/40 p-4 rounded-2xl border border-slate-800">
            {/* Month Navigation */}
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-base font-bold text-white flex items-center gap-2">
                <CalendarIcon className="w-4 h-4 text-indigo-400" />
                <span>{MONTH_NAMES[currentMonth]} {currentYear}</span>
              </h4>

              <div className="flex items-center gap-1">
                <button
                  onClick={handlePrevMonth}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                  title="Previous Month"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={handleNextMonth}
                  disabled={isNextDisabled}
                  className={`p-1.5 rounded-lg transition-colors ${
                    isNextDisabled
                      ? 'bg-slate-800/30 text-slate-600 cursor-not-allowed'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                  }`}
                  title="Next Month"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Weekday headers */}
            <div className="grid grid-cols-7 gap-1 text-center mb-2">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                <span key={day} className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  {day}
                </span>
              ))}
            </div>

            {/* Days Matrix */}
            <div className="grid grid-cols-7 gap-1.5">
              {/* Empty leading padding */}
              {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                <div key={`empty-${i}`} className="aspect-square rounded-xl bg-slate-900/30" />
              ))}

              {daysInMonth.map((dateStr) => {
                const dayNum = parseInt(dateStr.split('-')[2], 10);
                const isToday = dateStr === today;
                const isFuture = dateStr > today;
                const completion = dailyChallenges[dateStr];
                const isCompleted = Boolean(completion?.completed);
                const isCurrentPlaying = dateStr === currentPlayingDate;

                return (
                  <button
                    key={dateStr}
                    disabled={isFuture}
                    onClick={() => {
                      onSelectDate(dateStr);
                      onClose();
                    }}
                    className={`aspect-square rounded-xl p-1 flex flex-col items-center justify-between relative transition-all group ${
                      isFuture
                        ? 'bg-slate-900/20 text-slate-600 cursor-not-allowed border border-slate-900'
                        : isCurrentPlaying
                        ? 'bg-indigo-950 border-2 border-indigo-400 text-white shadow-lg shadow-indigo-950/50'
                        : isCompleted
                        ? 'bg-amber-950/40 hover:bg-amber-900/50 border border-amber-500/50 text-amber-200 cursor-pointer'
                        : isToday
                        ? 'bg-indigo-900/40 hover:bg-indigo-800/50 border border-indigo-500/50 text-white cursor-pointer'
                        : 'bg-slate-800/70 hover:bg-slate-700/80 border border-slate-700/60 text-slate-200 cursor-pointer'
                    }`}
                  >
                    <span className={`text-xs font-bold self-start leading-none ${isToday ? 'text-indigo-300 underline' : ''}`}>
                      {dayNum}
                    </span>

                    <div className="flex-1 flex items-center justify-center">
                      {isCompleted ? (
                        <span className="text-sm select-none animate-bounce" title="Crown Won!">
                          👑
                        </span>
                      ) : isFuture ? (
                        <span className="text-[10px] text-slate-600">🔒</span>
                      ) : (
                        <Play className="w-3 h-3 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                      )}
                    </div>

                    {isCompleted && (
                      <span className="text-[8px] font-mono text-amber-300 font-bold leading-none">
                        {completion.score}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <span>👑 = Challenge Completed & Crown Collected</span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-bold transition-all"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
