import { SolitaireStats, GameHistoryEntry, ThemeSettings } from '../types';

const STATS_STORAGE_KEY = 'klondike_solitaire_stats_v2';
const SETTINGS_STORAGE_KEY = 'klondike_solitaire_settings_v2';

export const DEFAULT_THEME_SETTINGS: ThemeSettings = {
  felt: 'obsidian',
  cardBack: 'royal_gold',
  soundEnabled: true,
  soundPack: 'casino',
  drawCount: 1,
  autoRevealCards: true,
  scoringMode: 'standard',
  vegasCumulative: true,
  largePrint: false,
  winnableDealsOnly: false,
  showStartupDeckPicker: true,
};

export const DEFAULT_STATS: SolitaireStats = {
  gamesPlayed: 0,
  gamesWon: 0,
  currentStreak: 0,
  maxStreak: 0,
  bestScore: 0,
  bestTimeSeconds: null,
  fewestMovesWin: null,
  totalTimePlayed: 0,
  vegasBankroll: 0,
  history: [],
};

export function loadStats(): SolitaireStats {
  try {
    const raw = localStorage.getItem(STATS_STORAGE_KEY);
    if (!raw) return DEFAULT_STATS;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_STATS,
      ...parsed,
      vegasBankroll: typeof parsed.vegasBankroll === 'number' ? parsed.vegasBankroll : 0,
      history: Array.isArray(parsed.history) ? parsed.history : [],
    };
  } catch {
    return DEFAULT_STATS;
  }
}

export function saveStats(stats: SolitaireStats): void {
  try {
    localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(stats));
  } catch (err) {
    console.error('Failed to save stats to localStorage', err);
  }
}

export function recordGameResult(
  entry: Omit<GameHistoryEntry, 'id' | 'timestamp' | 'date'> & { vegasChange?: number }
): SolitaireStats {
  const currentStats = loadStats();
  const timestamp = Date.now();
  const dateStr = new Date(timestamp).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const fullEntry: GameHistoryEntry = {
    ...entry,
    id: `game-${timestamp}-${Math.random().toString(36).substr(2, 6)}`,
    timestamp,
    date: dateStr,
  };

  const newGamesPlayed = currentStats.gamesPlayed + 1;
  const newGamesWon = currentStats.gamesWon + (entry.won ? 1 : 0);
  const newStreak = entry.won ? currentStats.currentStreak + 1 : 0;
  const newMaxStreak = Math.max(currentStats.maxStreak, newStreak);
  const newBestScore = Math.max(currentStats.bestScore, entry.score);

  let newBestTime = currentStats.bestTimeSeconds;
  let newFewestMoves = currentStats.fewestMovesWin;

  if (entry.won) {
    if (newBestTime === null || entry.timeSeconds < newBestTime) {
      newBestTime = entry.timeSeconds;
    }
    if (newFewestMoves === null || entry.moves < newFewestMoves) {
      newFewestMoves = entry.moves;
    }
  }

  const newTotalTime = currentStats.totalTimePlayed + entry.timeSeconds;
  const newVegasBankroll = currentStats.vegasBankroll + (entry.vegasChange ?? 0);

  // Keep last 100 historic games
  const updatedHistory = [fullEntry, ...currentStats.history].slice(0, 100);

  const updatedStats: SolitaireStats = {
    gamesPlayed: newGamesPlayed,
    gamesWon: newGamesWon,
    currentStreak: newStreak,
    maxStreak: newMaxStreak,
    bestScore: newBestScore,
    bestTimeSeconds: newBestTime,
    fewestMovesWin: newFewestMoves,
    totalTimePlayed: newTotalTime,
    vegasBankroll: newVegasBankroll,
    history: updatedHistory,
  };

  saveStats(updatedStats);
  return updatedStats;
}

export function resetAllStats(): SolitaireStats {
  saveStats(DEFAULT_STATS);
  return DEFAULT_STATS;
}

export function loadSettings(): ThemeSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_THEME_SETTINGS;
    return {
      ...DEFAULT_THEME_SETTINGS,
      ...JSON.parse(raw),
    };
  } catch {
    return DEFAULT_THEME_SETTINGS;
  }
}

export function saveSettings(settings: ThemeSettings): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch (err) {
    console.error('Failed to save settings to localStorage', err);
  }
}
