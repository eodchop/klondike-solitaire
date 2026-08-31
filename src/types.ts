export type Suit = 'hearts' | 'diamonds' | 'clubs' | 'spades';
export type CardColor = 'red' | 'black';
export type Rank = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13;

export interface Card {
  id: string;
  suit: Suit;
  rank: Rank;
  isFaceUp: boolean;
}

export type PileType = 'stock' | 'waste' | 'foundation' | 'tableau';

export interface CardLocation {
  type: PileType;
  pileIndex?: number; // 0-3 for foundation, 0-6 for tableau
  cardIndex?: number; // index inside the pile
}

export interface DraggedItem {
  cards: Card[];
  source: CardLocation;
}

export type ScoringMode = 'standard' | 'vegas';

export interface DailyChallengeCompletion {
  date: string; // YYYY-MM-DD
  seed: number;
  completed: boolean;
  score: number;
  timeSeconds: number;
  moves: number;
  completedAt: number;
  crown: boolean;
}

export interface LeaderboardEntry {
  rank: number;
  playerName: string;
  avatar: string;
  countryCode: string;
  countryName: string;
  score: number;
  timeSeconds: number;
  moves: number;
  isCurrentUser?: boolean;
  crownEarned: boolean;
  date: string;
}

export interface GameState {
  stock: Card[];
  waste: Card[];
  foundations: [Card[], Card[], Card[], Card[]];
  tableau: [Card[], Card[], Card[], Card[], Card[], Card[], Card[]];
  score: number;
  moves: number;
  timeSeconds: number;
  isWon: boolean;
  isStarted: boolean;
  drawCount: 1 | 3;
  seed: number;
  dealType: 'random' | 'winnable';
  passesRemaining: number; // For Vegas mode (Draw 3 allows 3 passes, Draw 1 allows 1 pass)
  scoringMode: ScoringMode;
  selectedCard: { card: Card; location: CardLocation } | null;
  isDailyChallenge?: boolean;
  dailyChallengeDate?: string;
}

export interface HistorySnapshot {
  stock: Card[];
  waste: Card[];
  foundations: [Card[], Card[], Card[], Card[]];
  tableau: [Card[], Card[], Card[], Card[], Card[], Card[], Card[]];
  score: number;
  moves: number;
  passesRemaining?: number;
}

export interface GameHistoryEntry {
  id: string;
  date: string;
  timestamp: number;
  won: boolean;
  score: number;
  moves: number;
  timeSeconds: number;
  drawCount: 1 | 3;
  scoringMode?: ScoringMode;
  seed?: number;
}

export interface SolitaireStats {
  gamesPlayed: number;
  gamesWon: number;
  currentStreak: number;
  maxStreak: number;
  bestScore: number;
  bestTimeSeconds: number | null;
  fewestMovesWin: number | null;
  totalTimePlayed: number;
  vegasBankroll: number;
  history: GameHistoryEntry[];
  dailyChallenges: Record<string, DailyChallengeCompletion>;
  playerName: string;
  playerCountry: string;
  playerAvatar: string;
}

export type FeltTheme = 'emerald' | 'navy' | 'crimson' | 'obsidian' | 'mahogany';

export type CardBackStyle =
  | 'royal_gold'
  | 'classic_blue'
  | 'classic_red'
  | 'forest_gem'
  | 'dark_crest'
  | 'cyber_neon'
  | 'vintage_botanical'
  | 'cosmic_galaxy'
  | 'dragon_gold'
  | 'nordic_frost';

export interface DeckDefinition {
  id: CardBackStyle;
  name: string;
  subtitle: string;
  description: string;
  category: 'Classic' | 'Luxury' | 'Fantasy & Sci-Fi' | 'Art & Heritage';
  accentColor: string;
  badgeBg: string;
}

export type SoundPack = 'casino' | 'arcade' | 'minimalist';

export interface ThemeSettings {
  felt: FeltTheme;
  cardBack: CardBackStyle;
  soundEnabled: boolean;
  soundPack: SoundPack;
  drawCount: 1 | 3;
  autoRevealCards: boolean;
  scoringMode: ScoringMode;
  vegasCumulative: boolean;
  largePrint: boolean;
  winnableDealsOnly: boolean;
  showStartupDeckPicker?: boolean;
}

export interface HintAction {
  description: string;
  source: CardLocation;
  destination: CardLocation;
  cards: Card[];
}
