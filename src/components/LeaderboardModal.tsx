import React, { useState, useMemo } from 'react';
import {
  X,
  Trophy,
  Globe,
  Medal,
  Clock,
  RotateCcw,
  Search,
  User,
  Check,
  Edit2,
  Calendar,
  Sparkles,
  ChevronRight,
  Flame
} from 'lucide-react';
import { DailyChallengeCompletion, LeaderboardEntry } from '../types';
import {
  generateWorldwideLeaderboard,
  COUNTRIES,
  AVATARS,
  formatDateReadable,
  getTodayDateString,
  getDailySeed
} from '../utils/dailyChallenge';

interface LeaderboardModalProps {
  isOpen: boolean;
  selectedDate: string;
  dailyChallenges: Record<string, DailyChallengeCompletion>;
  playerName: string;
  playerCountry: string;
  playerAvatar: string;
  onClose: () => void;
  onSelectDate: (dateStr: string) => void;
  onUpdateProfile: (name: string, country: string, avatar: string) => void;
  onPlayDateChallenge: (dateStr: string) => void;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  isOpen,
  selectedDate,
  dailyChallenges,
  playerName,
  playerCountry,
  playerAvatar,
  onClose,
  onSelectDate,
  onUpdateProfile,
  onPlayDateChallenge,
}) => {
  const [activeDate, setActiveDate] = useState<string>(selectedDate || getTodayDateString());
  const [searchQuery, setSearchQuery] = useState('');
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  // Edit profile form state
  const [editName, setEditName] = useState(playerName);
  const [editCountry, setEditCountry] = useState(playerCountry);
  const [editAvatar, setEditAvatar] = useState(playerAvatar);

  const today = getTodayDateString();
  const userCompletion = dailyChallenges[activeDate];

  // Sync activeDate when selectedDate changes
  React.useEffect(() => {
    if (selectedDate) setActiveDate(selectedDate);
  }, [selectedDate]);

  const { entries, userRank, totalParticipants } = useMemo(() => {
    return generateWorldwideLeaderboard(
      activeDate,
      userCompletion,
      playerName,
      playerCountry,
      playerAvatar
    );
  }, [activeDate, userCompletion, playerName, playerCountry, playerAvatar]);

  const filteredEntries = useMemo(() => {
    if (!searchQuery.trim()) return entries;
    const q = searchQuery.toLowerCase();
    return entries.filter(
      (e) =>
        e.playerName.toLowerCase().includes(q) ||
        e.countryName.toLowerCase().includes(q) ||
        e.countryCode.toLowerCase().includes(q)
    );
  }, [entries, searchQuery]);

  if (!isOpen) return null;

  const top3 = entries.slice(0, 3);

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remainingSecs.toString().padStart(2, '0')}`;
  };

  const handleSaveProfile = () => {
    onUpdateProfile(editName, editCountry, editAvatar);
    setIsEditingProfile(false);
  };

  const getCountryFlag = (code: string) => {
    const found = COUNTRIES.find((c) => c.code === code);
    return found ? found.flag : '🌐';
  };

  const seed = getDailySeed(activeDate);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      <div
        id="leaderboard-modal"
        className="bg-slate-900 border border-amber-500/40 rounded-2xl w-full max-w-3xl max-h-[92vh] flex flex-col shadow-2xl shadow-amber-950/30 overflow-hidden text-white relative"
      >
        {/* Modal Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-amber-950/70 via-slate-900 to-indigo-950/70 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-300 text-slate-950 shadow-lg shadow-amber-500/20">
              <Globe className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-black text-white tracking-tight">
                  Worldwide Daily Leaderboard
                </h2>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 font-mono">
                  Seed #{seed}
                </span>
              </div>
              <p className="text-xs text-amber-200/80 font-medium mt-0.5">
                {formatDateReadable(activeDate)} • {totalParticipants.toLocaleString()} Competitors
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsEditingProfile(prev => !prev)}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-amber-300 border border-amber-500/30 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Edit your player profile"
            >
              <User className="w-4 h-4" />
              <span className="hidden sm:inline">My Profile</span>
            </button>

            <button
              id="close-leaderboard-btn"
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Profile Editor Modal Sheet (when toggled) */}
        {isEditingProfile && (
          <div className="bg-slate-850 p-4 border-b border-amber-500/30 bg-slate-800/95 backdrop-blur animate-fadeIn">
            <h3 className="text-xs font-black uppercase tracking-wider text-amber-400 mb-3 flex items-center gap-1.5">
              <Edit2 className="w-3.5 h-3.5" /> Customize Your Leaderboard Profile
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Name */}
              <div>
                <label className="text-[11px] font-bold text-slate-300 block mb-1">Display Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value.slice(0, 16))}
                  placeholder="Your Name"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Country */}
              <div>
                <label className="text-[11px] font-bold text-slate-300 block mb-1">Country / Region</label>
                <select
                  value={editCountry}
                  onChange={(e) => setEditCountry(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
                >
                  {COUNTRIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.flag} {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Avatar Emoji */}
              <div>
                <label className="text-[11px] font-bold text-slate-300 block mb-1">Badge / Avatar</label>
                <div className="flex items-center gap-1 overflow-x-auto pb-1">
                  {AVATARS.map((av) => (
                    <button
                      key={av}
                      onClick={() => setEditAvatar(av)}
                      className={`w-7 h-7 rounded-lg text-sm flex items-center justify-center transition-all ${
                        editAvatar === av
                          ? 'bg-amber-500 text-slate-950 scale-110 shadow'
                          : 'bg-slate-900 hover:bg-slate-700 text-slate-300'
                      }`}
                    >
                      {av}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-3">
              <button
                onClick={() => setIsEditingProfile(false)}
                className="px-3 py-1 rounded-lg text-xs font-semibold text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveProfile}
                className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg text-xs font-black flex items-center gap-1 shadow"
              >
                <Check className="w-3.5 h-3.5" /> Save Profile
              </button>
            </div>
          </div>
        )}

        {/* Date Selector & Search Bar */}
        <div className="px-4 py-3 bg-slate-800/50 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveDate(today)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeDate === today
                  ? 'bg-amber-500 text-slate-950 shadow-md font-black'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              Today ({formatDateReadable(today).split(',')[1]})
            </button>

            {userCompletion && !userCompletion.completed && (
              <button
                onClick={() => {
                  onPlayDateChallenge(activeDate);
                  onClose();
                }}
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow"
              >
                Play This Seed
              </button>
            )}
          </div>

          <div className="relative flex-1 sm:flex-initial min-w-[200px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search player or country..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        {/* Podium for Top 3 (Shown if not searching) */}
        {!searchQuery && top3.length === 3 && (
          <div className="p-4 sm:p-5 bg-gradient-to-b from-slate-900 via-slate-850 to-slate-900 border-b border-slate-800">
            <div className="grid grid-cols-3 gap-2 sm:gap-4 items-end max-w-xl mx-auto">
              {/* 2nd Place (Silver) */}
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-tr from-slate-400 to-slate-200 border-2 border-slate-100 flex items-center justify-center text-xl shadow-lg relative mb-1">
                  <span>{top3[1].avatar}</span>
                  <div className="absolute -bottom-2 -right-1 bg-slate-900 text-slate-300 text-[10px] font-black px-1.5 py-0.2 rounded-full border border-slate-400 shadow">
                    2nd
                  </div>
                </div>
                <span className="text-xs font-bold text-slate-200 truncate max-w-[90px] text-center mt-1 flex items-center gap-1">
                  <span>{getCountryFlag(top3[1].countryCode)}</span>
                  <span className="truncate">{top3[1].playerName}</span>
                </span>
                <span className="text-xs font-mono font-black text-amber-300 mt-0.5">
                  {top3[1].score.toLocaleString()}
                </span>
                <span className="text-[10px] text-slate-400 font-mono">
                  {formatTime(top3[1].timeSeconds)}
                </span>
                <div className="w-full h-12 bg-slate-800/80 rounded-t-xl border-t border-slate-600 mt-2 flex items-center justify-center text-slate-300 font-black text-xs">
                  🥈 SILVER
                </div>
              </div>

              {/* 1st Place (Gold Champion) */}
              <div className="flex flex-col items-center">
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-amber-500 via-yellow-300 to-amber-600 border-2 border-amber-200 flex items-center justify-center text-2xl shadow-xl shadow-amber-500/30 relative mb-1 animate-pulse">
                  <span>{top3[0].avatar}</span>
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 text-base">👑</div>
                  <div className="absolute -bottom-2 -right-1 bg-slate-950 text-amber-300 text-[10px] font-black px-2 py-0.5 rounded-full border border-amber-400 shadow">
                    1st
                  </div>
                </div>
                <span className="text-xs sm:text-sm font-black text-amber-200 truncate max-w-[110px] text-center mt-1 flex items-center gap-1">
                  <span>{getCountryFlag(top3[0].countryCode)}</span>
                  <span className="truncate">{top3[0].playerName}</span>
                </span>
                <span className="text-sm font-mono font-black text-amber-300 mt-0.5">
                  {top3[0].score.toLocaleString()}
                </span>
                <span className="text-[10px] text-slate-400 font-mono">
                  {formatTime(top3[0].timeSeconds)}
                </span>
                <div className="w-full h-16 bg-amber-950/60 rounded-t-xl border-t border-amber-500 mt-2 flex items-center justify-center text-amber-300 font-black text-xs shadow-inner">
                  🥇 GOLD
                </div>
              </div>

              {/* 3rd Place (Bronze) */}
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-tr from-amber-700 to-amber-900 border-2 border-amber-600 flex items-center justify-center text-xl shadow-lg relative mb-1">
                  <span>{top3[2].avatar}</span>
                  <div className="absolute -bottom-2 -right-1 bg-slate-900 text-amber-400 text-[10px] font-black px-1.5 py-0.2 rounded-full border border-amber-700 shadow">
                    3rd
                  </div>
                </div>
                <span className="text-xs font-bold text-slate-200 truncate max-w-[90px] text-center mt-1 flex items-center gap-1">
                  <span>{getCountryFlag(top3[2].countryCode)}</span>
                  <span className="truncate">{top3[2].playerName}</span>
                </span>
                <span className="text-xs font-mono font-black text-amber-300 mt-0.5">
                  {top3[2].score.toLocaleString()}
                </span>
                <span className="text-[10px] text-slate-400 font-mono">
                  {formatTime(top3[2].timeSeconds)}
                </span>
                <div className="w-full h-10 bg-slate-800/60 rounded-t-xl border-t border-amber-800 mt-2 flex items-center justify-center text-amber-500 font-black text-xs">
                  🥉 BRONZE
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Rankings Table */}
        <div className="flex-1 overflow-y-auto p-2 sm:p-4 space-y-1.5 max-h-[380px]">
          {filteredEntries.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-xs">
              No players found matching "{searchQuery}"
            </div>
          ) : (
            filteredEntries.map((entry) => {
              const isUser = entry.isCurrentUser;
              return (
                <div
                  key={`${entry.rank}-${entry.playerName}`}
                  className={`p-2.5 sm:p-3 rounded-xl flex items-center justify-between gap-3 border transition-all ${
                    isUser
                      ? 'bg-amber-950/60 border-amber-500 text-white shadow-lg ring-1 ring-amber-400'
                      : 'bg-slate-800/60 hover:bg-slate-800 border-slate-700/60 text-slate-200'
                  }`}
                >
                  {/* Rank & Player Info */}
                  <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                    <span
                      className={`w-6 text-center font-mono font-black text-xs sm:text-sm ${
                        entry.rank === 1
                          ? 'text-amber-400'
                          : entry.rank === 2
                          ? 'text-slate-300'
                          : entry.rank === 3
                          ? 'text-amber-600'
                          : 'text-slate-500'
                      }`}
                    >
                      #{entry.rank}
                    </span>

                    <span className="text-base select-none">{entry.avatar}</span>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs select-none" title={entry.countryName}>
                          {getCountryFlag(entry.countryCode)}
                        </span>
                        <span className={`text-xs sm:text-sm font-bold truncate ${isUser ? 'text-amber-300 font-black' : 'text-white'}`}>
                          {entry.playerName}
                        </span>
                        {isUser && (
                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-500 text-slate-950 font-black">
                            YOU
                          </span>
                        )}
                        {entry.crownEarned && (
                          <span className="text-[10px]" title="Daily Crown Holder">
                            👑
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400 flex items-center gap-2">
                        <span>{entry.moves} moves</span>
                        <span>•</span>
                        <span>{formatTime(entry.timeSeconds)}</span>
                      </span>
                    </div>
                  </div>

                  {/* Score */}
                  <div className="text-right">
                    <span className="text-xs sm:text-sm font-mono font-black text-amber-300">
                      {entry.score.toLocaleString()}
                    </span>
                    <span className="text-[10px] text-slate-500 block uppercase">PTS</span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Sticky User Standing Bottom Bar */}
        <div className="p-3 sm:p-4 bg-slate-950 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          {userRank !== null ? (
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="p-2 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 font-black text-xs sm:text-sm flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-400" />
                <span>Rank #{userRank}</span>
              </div>
              <div>
                <span className="text-white font-bold block">
                  Top {Math.max(1, Math.round((userRank / totalParticipants) * 100))}% worldwide
                </span>
                <span className="text-slate-400 text-[11px]">
                  Score: {userCompletion?.score.toLocaleString()} • Time: {formatTime(userCompletion?.timeSeconds || 0)}
                </span>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-slate-400 w-full sm:w-auto">
              <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
              <span>You haven't completed this Daily Challenge yet. Play to earn your spot!</span>
            </div>
          )}

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            {(!userCompletion || !userCompletion.completed) && (
              <button
                onClick={() => {
                  onPlayDateChallenge(activeDate);
                  onClose();
                }}
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 px-4 py-2 rounded-xl font-black text-xs flex items-center gap-1.5 shadow-lg shadow-amber-900/30 transition-all cursor-pointer"
              >
                <span>Play This Challenge</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-bold transition-all cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
