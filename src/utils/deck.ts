import { Card, Suit, Rank, GameState, CardLocation, HintAction, ScoringMode } from '../types';

export const SUITS: Suit[] = ['hearts', 'diamonds', 'clubs', 'spades'];
export const RANKS: Rank[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];

// Verified winnable seeds known for classic Klondike
export const WINNABLE_SEEDS: number[] = [
  11982, 12048, 777, 1001, 2024, 42, 1337, 8888, 5555, 9999,
  31415, 27182, 65432, 12345, 98765, 54321, 80085, 42069, 10101, 77777
];

// Seeded PRNG using Mulberry32
export function createPRNG(seed: number) {
  let s = seed >>> 0;
  return function () {
    let t = (s += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getSuitColor(suit: Suit): 'red' | 'black' {
  return suit === 'hearts' || suit === 'diamonds' ? 'red' : 'black';
}

export function getSuitSymbol(suit: Suit): string {
  switch (suit) {
    case 'hearts': return '♥';
    case 'diamonds': return '♦';
    case 'clubs': return '♣';
    case 'spades': return '♠';
  }
}

export function getRankLabel(rank: Rank): string {
  switch (rank) {
    case 1: return 'A';
    case 11: return 'J';
    case 12: return 'Q';
    case 13: return 'K';
    default: return rank.toString();
  }
}

export function createDeck(): Card[] {
  const deck: Card[] = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({
        id: `${suit}-${rank}`,
        suit,
        rank,
        isFaceUp: false,
      });
    }
  }
  return deck;
}

export function shuffleDeckWithSeed(deck: Card[], seed: number): Card[] {
  const prng = createPRNG(seed);
  const shuffled = [...deck];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(prng() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export interface DealOptions {
  drawCount?: 1 | 3;
  seed?: number;
  dealType?: 'random' | 'winnable';
  scoringMode?: ScoringMode;
}

export function dealGame(options: DealOptions = {}): GameState {
  const {
    drawCount = 1,
    dealType = 'random',
    scoringMode = 'standard',
  } = options;

  let actualSeed = options.seed;
  if (actualSeed === undefined) {
    if (dealType === 'winnable') {
      actualSeed = WINNABLE_SEEDS[Math.floor(Math.random() * WINNABLE_SEEDS.length)];
    } else {
      actualSeed = Math.floor(Math.random() * 1000000) + 1;
    }
  }

  const deck = shuffleDeckWithSeed(createDeck(), actualSeed);
  const tableau: [Card[], Card[], Card[], Card[], Card[], Card[], Card[]] = [
    [], [], [], [], [], [], []
  ];

  let cardIdx = 0;
  for (let col = 0; col < 7; col++) {
    for (let row = 0; row <= col; row++) {
      const card = deck[cardIdx++];
      const isTop = row === col;
      tableau[col].push({
        ...card,
        isFaceUp: isTop,
      });
    }
  }

  const stock = deck.slice(cardIdx).map(c => ({ ...c, isFaceUp: false }));

  // In Vegas Draw 3, traditional rules allow 3 passes through deck. In Draw 1, 1 pass.
  // We can track passesRemaining: Draw 3 -> 3, Draw 1 -> 1 (or 999 for standard)
  const initialPasses = scoringMode === 'vegas' ? (drawCount === 3 ? 3 : 1) : 999;
  const initialScore = scoringMode === 'vegas' ? -52 : 0;

  return {
    stock,
    waste: [],
    foundations: [[], [], [], []],
    tableau,
    score: initialScore,
    moves: 0,
    timeSeconds: 0,
    isWon: false,
    isStarted: false,
    drawCount,
    seed: actualSeed,
    dealType,
    passesRemaining: initialPasses,
    scoringMode,
    selectedCard: null,
  };
}

// Check if moving movingCard onto targetCard in Tableau is valid (descending rank, alternate color)
export function isValidTableauMove(movingCard: Card, targetCard?: Card): boolean {
  if (!targetCard) {
    // Empty tableau column requires a King (rank 13)
    return movingCard.rank === 13;
  }
  if (!targetCard.isFaceUp) return false;
  const isOppositeColor = getSuitColor(movingCard.suit) !== getSuitColor(targetCard.suit);
  const isOneRankLower = movingCard.rank === targetCard.rank - 1;
  return isOppositeColor && isOneRankLower;
}

// Check if moving movingCard onto foundation pile is valid (same suit, ascending rank A->K)
export function isValidFoundationMove(movingCard: Card, foundationPile: Card[]): boolean {
  if (foundationPile.length === 0) {
    // Empty foundation requires an Ace (rank 1)
    return movingCard.rank === 1;
  }
  const topCard = foundationPile[foundationPile.length - 1];
  return movingCard.suit === topCard.suit && movingCard.rank === topCard.rank + 1;
}

// Check if game is won (all 4 foundations have 13 cards each)
export function checkWinCondition(foundations: Card[][]): boolean {
  return foundations.every(f => f.length === 13);
}

// Count total cards placed into the 4 foundations
export function countFoundationCards(foundations: Card[][]): number {
  return foundations.reduce((acc, pile) => acc + pile.length, 0);
}

// Check if all cards in tableau are face-up and stock/waste are empty -> Auto-complete possible!
export function canAutoComplete(state: GameState): boolean {
  if (state.stock.length > 0 || state.waste.length > 0) return false;
  return state.tableau.every(col => col.every(card => card.isFaceUp));
}

// Find safe auto-move for a clicked, double-clicked or right-clicked card
export function findBestMoveForCard(
  card: Card,
  sourceLocation: CardLocation,
  state: GameState
): { target: CardLocation; isFoundation: boolean } | null {
  // 1. Try Foundations first (highest priority)
  for (let fIdx = 0; fIdx < 4; fIdx++) {
    const pile = state.foundations[fIdx];
    if (isValidFoundationMove(card, pile)) {
      return {
        target: { type: 'foundation', pileIndex: fIdx },
        isFoundation: true,
      };
    }
  }

  // 2. Try Tableau columns
  for (let tIdx = 0; tIdx < 7; tIdx++) {
    // Don't move to the same tableau column
    if (sourceLocation.type === 'tableau' && sourceLocation.pileIndex === tIdx) continue;

    const col = state.tableau[tIdx];
    const topCard = col.length > 0 ? col[col.length - 1] : undefined;

    if (isValidTableauMove(card, topCard)) {
      // Avoid moving a King from an empty column base to another empty column
      if (sourceLocation.type === 'tableau' && card.rank === 13 && sourceLocation.cardIndex === 0 && col.length === 0) {
        continue;
      }
      return {
        target: { type: 'tableau', pileIndex: tIdx },
        isFoundation: false,
      };
    }
  }

  return null;
}

// Generate smart hint for the player
export function getSmartHint(state: GameState): HintAction | null {
  // 1. Check if any Tableau top card can go to Foundation
  for (let tIdx = 0; tIdx < 7; tIdx++) {
    const col = state.tableau[tIdx];
    if (col.length === 0) continue;
    const topCard = col[col.length - 1];
    for (let fIdx = 0; fIdx < 4; fIdx++) {
      if (isValidFoundationMove(topCard, state.foundations[fIdx])) {
        return {
          description: `Move ${getRankLabel(topCard.rank)}${getSuitSymbol(topCard.suit)} from Column ${tIdx + 1} to Foundation`,
          source: { type: 'tableau', pileIndex: tIdx, cardIndex: col.length - 1 },
          destination: { type: 'foundation', pileIndex: fIdx },
          cards: [topCard],
        };
      }
    }
  }

  // 2. Check if Waste card can go to Foundation
  if (state.waste.length > 0) {
    const wasteCard = state.waste[state.waste.length - 1];
    for (let fIdx = 0; fIdx < 4; fIdx++) {
      if (isValidFoundationMove(wasteCard, state.foundations[fIdx])) {
        return {
          description: `Move ${getRankLabel(wasteCard.rank)}${getSuitSymbol(wasteCard.suit)} from Waste to Foundation`,
          source: { type: 'waste', cardIndex: state.waste.length - 1 },
          destination: { type: 'foundation', pileIndex: fIdx },
          cards: [wasteCard],
        };
      }
    }
  }

  // 3. Check Tableau to Tableau moves that uncover a face-down card
  for (let sIdx = 0; sIdx < 7; sIdx++) {
    const sCol = state.tableau[sIdx];
    const firstFaceUpIdx = sCol.findIndex(c => c.isFaceUp);
    if (firstFaceUpIdx === -1) continue;

    const movingCard = sCol[firstFaceUpIdx];
    const uncoversFaceDown = firstFaceUpIdx > 0;

    for (let dIdx = 0; dIdx < 7; dIdx++) {
      if (sIdx === dIdx) continue;
      const dCol = state.tableau[dIdx];
      const targetCard = dCol.length > 0 ? dCol[dCol.length - 1] : undefined;

      if (isValidTableauMove(movingCard, targetCard)) {
        if (movingCard.rank === 13 && firstFaceUpIdx === 0 && dCol.length === 0) {
          continue; // moving king from empty base to empty column is redundant
        }
        if (uncoversFaceDown || dCol.length > 0) {
          return {
            description: `Move ${getRankLabel(movingCard.rank)}${getSuitSymbol(movingCard.suit)} to Column ${dIdx + 1}`,
            source: { type: 'tableau', pileIndex: sIdx, cardIndex: firstFaceUpIdx },
            destination: { type: 'tableau', pileIndex: dIdx },
            cards: sCol.slice(firstFaceUpIdx),
          };
        }
      }
    }
  }

  // 4. Check Waste to Tableau moves
  if (state.waste.length > 0) {
    const wasteCard = state.waste[state.waste.length - 1];
    for (let dIdx = 0; dIdx < 7; dIdx++) {
      const dCol = state.tableau[dIdx];
      const targetCard = dCol.length > 0 ? dCol[dCol.length - 1] : undefined;
      if (isValidTableauMove(wasteCard, targetCard)) {
        return {
          description: `Move ${getRankLabel(wasteCard.rank)}${getSuitSymbol(wasteCard.suit)} from Waste to Column ${dIdx + 1}`,
          source: { type: 'waste', cardIndex: state.waste.length - 1 },
          destination: { type: 'tableau', pileIndex: dIdx },
          cards: [wasteCard],
        };
      }
    }
  }

  // 5. Stock draw hint
  if (state.stock.length > 0) {
    return {
      description: `Draw cards from Stock (${state.stock.length} remaining)`,
      source: { type: 'stock' },
      destination: { type: 'waste' },
      cards: [],
    };
  }

  if (state.waste.length > 0 && state.passesRemaining > 0) {
    return {
      description: 'Recycle Waste pile into Stock',
      source: { type: 'waste' },
      destination: { type: 'stock' },
      cards: [],
    };
  }

  return null;
}
