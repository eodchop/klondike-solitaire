import { DailyChallengeCompletion, LeaderboardEntry } from '../types';
import { createPRNG } from './deck';

export interface CountryInfo {
  code: string;
  name: string;
  flag: string;
}

export const COUNTRIES: CountryInfo[] = [
  { code: 'US', name: 'United States', flag: '🇺🇸' },
  { code: 'CA', name: 'Canada', flag: '🇨🇦' },
  { code: 'GB', name: 'United Kingdom', flag: '🇬🇧' },
  { code: 'DE', name: 'Germany', flag: '🇩🇪' },
  { code: 'FR', name: 'France', flag: '🇫🇷' },
  { code: 'JP', name: 'Japan', flag: '🇯🇵' },
  { code: 'KR', name: 'South Korea', flag: '🇰🇷' },
  { code: 'AU', name: 'Australia', flag: '🇦🇺' },
  { code: 'BR', name: 'Brazil', flag: '🇧🇷' },
  { code: 'SE', name: 'Sweden', flag: '🇸🇪' },
  { code: 'NL', name: 'Netherlands', flag: '🇳🇱' },
  { code: 'ES', name: 'Spain', flag: '🇪🇸' },
  { code: 'IT', name: 'Italy', flag: '🇮🇹' },
  { code: 'CH', name: 'Switzerland', flag: '🇨🇭' },
  { code: 'NO', name: 'Norway', flag: '🇳🇴' },
  { code: 'FI', name: 'Finland', flag: '🇫🇮' },
  { code: 'NZ', name: 'New Zealand', flag: '🇳🇿' },
  { code: 'SG', name: 'Singapore', flag: '🇸🇬' },
  { code: 'IE', name: 'Ireland', flag: '🇮🇪' },
  { code: 'MX', name: 'Mexico', flag: '🇲🇽' },
];

export const AVATARS = ['👑', '♠️', '♥️', '♦️', '♣️', '🦊', '🦅', '🦁', '🐺', '🐉', '⚡', '🌟', '💎', '🔥', '🎯', '🍀'];

const SAMPLE_PLAYER_NAMES = [
  'RoyalShuffler', 'AceOfSpades', 'KlondikeKing', 'CardSage', 'QueenOfHearts',
  'SpeedyDeck', 'VelvetHands', 'JackTheRipper', 'EmeraldStarlight', 'VegasViper',
  'CascadeMaster', 'SolarisSolitaire', 'GrandDuke', 'SilentGambit', 'MysticDraw',
  'GoldenTrophy', 'DiamondDealer', 'FrostBite99', 'CipherAce', 'TitanPatience',
  'NordicFalcon', 'TokyoDriftDeck', 'LondonBridge', 'BerlinBreeze', 'AeroShuffle',
  'PrecisionPips', 'ApexPatience', 'HighRoller', 'LuckyDraw7', 'ZenithStack',
  'SovereignHero', 'BlitzStacker', 'RoyalFlush88', 'ChronoCard', 'InfiniteTableau'
];

/**
 * Returns today's date string in YYYY-MM-DD format (local time)
 */
export function getTodayDateString(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = (d.getMonth() + 1).toString().padStart(2, '0');
  const day = d.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Formats YYYY-MM-DD into readable string like "Sunday, Aug 30, 2026"
 */
export function formatDateReadable(dateStr: string): string {
  try {
    const [y, m, d] = dateStr.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    return date.toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

/**
 * Deterministically generates a positive 32-bit integer seed for a given date
 */
export function getDailySeed(dateStr: string): number {
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    const char = dateStr.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  // Mix with constant to ensure high entropy & positive number
  const seed = Math.abs(Math.imul(hash ^ 0x5deece66, 0xbb40e64d) % 900000) + 100000;
  return seed;
}

/**
 * Generates the list of dates for a given month
 */
export function getDaysInMonth(year: number, monthIndex: number): string[] {
  const numDays = new Date(year, monthIndex + 1, 0).getDate();
  const days: string[] = [];
  const m = (monthIndex + 1).toString().padStart(2, '0');
  for (let d = 1; d <= numDays; d++) {
    const dayStr = d.toString().padStart(2, '0');
    days.push(`${year}-${m}-${dayStr}`);
  }
  return days;
}

/**
 * Generates the deterministic worldwide leaderboard for a given date
 */
export function generateWorldwideLeaderboard(
  dateStr: string,
  userCompletion?: DailyChallengeCompletion,
  playerName = 'Player',
  playerCountry = 'US',
  playerAvatar = '👑'
): { entries: LeaderboardEntry[]; userRank: number | null; totalParticipants: number } {
  const seed = getDailySeed(dateStr);
  const prng = createPRNG(seed);

  // Generate 45 realistic worldwide competitors
  const baseScore = 6800 + Math.floor(prng() * 300);
  const competitors: LeaderboardEntry[] = [];

  const usedNames = new Set<string>();

  for (let i = 0; i < 45; i++) {
    let name = SAMPLE_PLAYER_NAMES[Math.floor(prng() * SAMPLE_PLAYER_NAMES.length)];
    if (usedNames.has(name)) {
      name = `${name}_${Math.floor(prng() * 90 + 10)}`;
    }
    usedNames.add(name);

    const country = COUNTRIES[Math.floor(prng() * COUNTRIES.length)];
    const avatar = AVATARS[Math.floor(prng() * AVATARS.length)];

    // Realistic score, moves, time
    const scoreOffset = Math.floor((prng() * 600) - (i * 12));
    const score = Math.max(5200, baseScore + scoreOffset);
    const timeSeconds = Math.floor(130 + (7400 - score) * 0.35 + prng() * 45);
    const moves = Math.floor(92 + (timeSeconds * 0.18) + (prng() * 18));

    competitors.push({
      rank: 0,
      playerName: name,
      avatar,
      countryCode: country.code,
      countryName: country.name,
      score,
      timeSeconds,
      moves,
      isCurrentUser: false,
      crownEarned: true,
      date: dateStr,
    });
  }

  // Include user if they completed the challenge
  if (userCompletion && userCompletion.completed) {
    const userCountryInfo = COUNTRIES.find(c => c.code === playerCountry) || COUNTRIES[0];
    competitors.push({
      rank: 0,
      playerName: playerName.trim() || 'You',
      avatar: playerAvatar || '👑',
      countryCode: userCountryInfo.code,
      countryName: userCountryInfo.name,
      score: userCompletion.score,
      timeSeconds: userCompletion.timeSeconds,
      moves: userCompletion.moves,
      isCurrentUser: true,
      crownEarned: userCompletion.crown,
      date: dateStr,
    });
  }

  // Sort by score (descending), then timeSeconds (ascending), then moves (ascending)
  competitors.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.timeSeconds !== b.timeSeconds) return a.timeSeconds - b.timeSeconds;
    return a.moves - b.moves;
  });

  // Assign ranks
  let userRank: number | null = null;
  competitors.forEach((entry, idx) => {
    entry.rank = idx + 1;
    if (entry.isCurrentUser) {
      userRank = entry.rank;
    }
  });

  const totalParticipants = 1420 + Math.floor(prng() * 850);

  return {
    entries: competitors,
    userRank,
    totalParticipants,
  };
}

/**
 * Calculates current month stats for Daily Challenges
 */
export function getMonthlyChallengeStats(
  dailyChallenges: Record<string, DailyChallengeCompletion>,
  year: number,
  monthIndex: number
): { totalDays: number; completedCount: number; crownCount: number; currentStreak: number } {
  const days = getDaysInMonth(year, monthIndex);
  let completedCount = 0;
  let crownCount = 0;

  days.forEach(d => {
    const completion = dailyChallenges[d];
    if (completion && completion.completed) {
      completedCount++;
      if (completion.crown) crownCount++;
    }
  });

  // Calculate streak up to today
  let currentStreak = 0;
  const today = getTodayDateString();
  const d = new Date();

  while (true) {
    const yr = d.getFullYear();
    const mo = (d.getMonth() + 1).toString().padStart(2, '0');
    const dy = d.getDate().toString().padStart(2, '0');
    const dateStr = `${yr}-${mo}-${dy}`;

    const completion = dailyChallenges[dateStr];
    if (completion && completion.completed) {
      currentStreak++;
      d.setDate(d.getDate() - 1);
    } else {
      // If today is not completed yet, check if yesterday was completed
      if (dateStr === today) {
        d.setDate(d.getDate() - 1);
        continue;
      }
      break;
    }
  }

  return {
    totalDays: days.length,
    completedCount,
    crownCount,
    currentStreak,
  };
}
