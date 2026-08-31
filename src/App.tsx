/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  Card,
  CardLocation,
  DraggedItem,
  GameState,
  HistorySnapshot,
  SolitaireStats,
  ThemeSettings,
  HintAction,
  ScoringMode,
} from './types';
import {
  dealGame,
  isValidTableauMove,
  isValidFoundationMove,
  checkWinCondition,
  canAutoComplete,
  findBestMoveForCard,
  getSmartHint,
} from './utils/deck';
import {
  loadStats,
  saveStats,
  recordGameResult,
  recordDailyChallengeResult,
  updatePlayerProfile,
  resetAllStats,
  loadSettings,
  saveSettings,
} from './utils/storage';
import { soundManager } from './utils/sound';
import { getTodayDateString, getDailySeed } from './utils/dailyChallenge';
import { Header } from './components/Header';
import { GameBoard } from './components/GameBoard';
import { FooterStats } from './components/FooterStats';
import { StatsModal } from './components/StatsModal';
import { SettingsModal } from './components/SettingsModal';
import { WinModal } from './components/WinModal';
import { CCodeModal } from './components/CCodeModal';
import { InstallModal } from './components/InstallModal';
import { StartupDeckModal } from './components/StartupDeckModal';
import { DailyChallengeBar } from './components/DailyChallengeBar';
import { DailyChallengeModal } from './components/DailyChallengeModal';
import { LeaderboardModal } from './components/LeaderboardModal';
import { VictoryCardCascade } from './components/VictoryCardCascade';
import { Lightbulb, Info } from 'lucide-react';

export default function App() {
  const [settings, setSettings] = useState<ThemeSettings>(() => loadSettings());
  const [stats, setStats] = useState<SolitaireStats>(() => loadStats());
  const [gameState, setGameState] = useState<GameState>(() =>
    dealGame({
      drawCount: settings.drawCount,
      dealType: settings.winnableDealsOnly ? 'winnable' : 'random',
      scoringMode: settings.scoringMode,
    })
  );
  const [undoStack, setUndoStack] = useState<HistorySnapshot[]>([]);
  const [draggedItem, setDraggedItem] = useState<DraggedItem | null>(null);
  const [hint, setHint] = useState<HintAction | null>(null);
  const [hintMessage, setHintMessage] = useState<string | null>(null);

  // Modals & Cascade
  const [isStatsOpen, setIsStatsOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isInstallOpen, setIsInstallOpen] = useState(false);
  const [isDeckPickerOpen, setIsDeckPickerOpen] = useState(() => {
    const s = loadSettings();
    return s.showStartupDeckPicker !== false;
  });
  const [isDailyModalOpen, setIsDailyModalOpen] = useState(false);
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState(false);
  const [selectedLeaderboardDate, setSelectedLeaderboardDate] = useState<string>(getTodayDateString());
  const [isWinModalOpen, setIsWinModalOpen] = useState(false);
  const [isCCodeOpen, setIsCCodeOpen] = useState(false);
  const [showVictoryCascade, setShowVictoryCascade] = useState(false);
  const [winRecordFlags, setWinRecordFlags] = useState({ isNewBestScore: false, isNewBestTime: false });

  // Auto-complete interval ref
  const autoSolvingRef = useRef<boolean>(false);
  const hintTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize sound settings
  useEffect(() => {
    soundManager.setEnabled(settings.soundEnabled);
    soundManager.setSoundPack(settings.soundPack);
  }, [settings.soundEnabled, settings.soundPack]);

  // Timer Tick
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (gameState.isStarted && !gameState.isWon) {
      interval = setInterval(() => {
        setGameState((prev) => {
          let scorePenalty = 0;
          // In standard mode, small time penalty every 10s (-2 pts)
          if (prev.scoringMode === 'standard' && prev.timeSeconds > 0 && prev.timeSeconds % 10 === 0) {
            scorePenalty = -2;
          }
          return {
            ...prev,
            timeSeconds: prev.timeSeconds + 1,
            score: Math.max(0, prev.score + scorePenalty),
          };
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [gameState.isStarted, gameState.isWon]);

  // Create Snapshot for Undo
  const pushUndoSnapshot = useCallback((state: GameState) => {
    const snapshot: HistorySnapshot = {
      stock: state.stock.map(c => ({ ...c })),
      waste: state.waste.map(c => ({ ...c })),
      foundations: [
        state.foundations[0].map(c => ({ ...c })),
        state.foundations[1].map(c => ({ ...c })),
        state.foundations[2].map(c => ({ ...c })),
        state.foundations[3].map(c => ({ ...c })),
      ],
      tableau: [
        state.tableau[0].map(c => ({ ...c })),
        state.tableau[1].map(c => ({ ...c })),
        state.tableau[2].map(c => ({ ...c })),
        state.tableau[3].map(c => ({ ...c })),
        state.tableau[4].map(c => ({ ...c })),
        state.tableau[5].map(c => ({ ...c })),
        state.tableau[6].map(c => ({ ...c })),
      ],
      score: state.score,
      moves: state.moves,
      passesRemaining: state.passesRemaining,
    };
    setUndoStack(prev => [...prev.slice(-30), snapshot]);
  }, []);

  // Handle Win Trigger
  const triggerWin = useCallback((finalScore: number, finalMoves: number, finalSeconds: number) => {
    soundManager.playVictoryFanfare();
    confetti({
      particleCount: 140,
      spread: 80,
      origin: { y: 0.6 },
    });

    const isNewBestScore = finalScore > stats.bestScore;
    const isNewBestTime = stats.bestTimeSeconds === null || finalSeconds < stats.bestTimeSeconds;
    setWinRecordFlags({ isNewBestScore, isNewBestTime });

    const vegasChange = gameState.scoringMode === 'vegas' ? finalScore : 0;

    let updatedStats = recordGameResult({
      won: true,
      score: finalScore,
      moves: finalMoves,
      timeSeconds: finalSeconds,
      drawCount: gameState.drawCount,
      scoringMode: gameState.scoringMode,
      seed: gameState.seed,
      vegasChange,
    });

    // Record Daily Challenge Completion & Crown
    if (gameState.isDailyChallenge && gameState.dailyChallengeDate) {
      updatedStats = recordDailyChallengeResult({
        date: gameState.dailyChallengeDate,
        seed: gameState.seed,
        score: finalScore,
        timeSeconds: finalSeconds,
        moves: finalMoves,
        completed: true,
        crown: true,
      });
    }

    setStats(updatedStats);
    setIsWinModalOpen(true);
    setShowVictoryCascade(true);
  }, [stats.bestScore, stats.bestTimeSeconds, gameState.drawCount, gameState.scoringMode, gameState.seed, gameState.isDailyChallenge, gameState.dailyChallengeDate]);

  // Check win condition whenever foundations change
  useEffect(() => {
    if (!gameState.isWon && checkWinCondition(gameState.foundations)) {
      setGameState(prev => ({ ...prev, isWon: true }));
      triggerWin(gameState.score, gameState.moves, gameState.timeSeconds);
    }
  }, [gameState.foundations, gameState.isWon, gameState.score, gameState.moves, gameState.timeSeconds, triggerWin]);

  // Start new game
  const handleNewGame = useCallback((options?: { winnable?: boolean; seed?: number; drawCountOverride?: 1 | 3 }) => {
    // If abandoning a game with more than 4 moves, record as loss in history
    if (gameState.isStarted && !gameState.isWon && gameState.moves > 4) {
      const vegasLoss = gameState.scoringMode === 'vegas' ? gameState.score : 0;
      const updatedStats = recordGameResult({
        won: false,
        score: gameState.score,
        moves: gameState.moves,
        timeSeconds: gameState.timeSeconds,
        drawCount: gameState.drawCount,
        scoringMode: gameState.scoringMode,
        seed: gameState.seed,
        vegasChange: vegasLoss,
      });
      setStats(updatedStats);
    }

    autoSolvingRef.current = false;
    const count = options?.drawCountOverride ?? settings.drawCount;
    const dealType = options?.winnable !== undefined
      ? (options.winnable ? 'winnable' : 'random')
      : (settings.winnableDealsOnly ? 'winnable' : 'random');

    setGameState({
      ...dealGame({
        drawCount: count,
        dealType,
        seed: options?.seed,
        scoringMode: settings.scoringMode,
      }),
      isDailyChallenge: false,
      dailyChallengeDate: undefined,
    });
    setUndoStack([]);
    setHint(null);
    setHintMessage(null);
    setIsWinModalOpen(false);
    setShowVictoryCascade(false);
    soundManager.playCardFlip();
  }, [gameState.isStarted, gameState.isWon, gameState.moves, gameState.score, gameState.timeSeconds, gameState.drawCount, gameState.scoringMode, gameState.seed, settings.drawCount, settings.winnableDealsOnly, settings.scoringMode]);

  // Start Daily Challenge
  const handleStartDailyChallenge = useCallback((dateStr?: string) => {
    const targetDate = dateStr || getTodayDateString();
    const seed = getDailySeed(targetDate);

    // Deal deterministic game for the worldwide seed
    const newDeal = dealGame({
      drawCount: 1,
      dealType: 'winnable',
      seed,
      scoringMode: 'standard',
    });

    autoSolvingRef.current = false;
    setGameState({
      ...newDeal,
      isDailyChallenge: true,
      dailyChallengeDate: targetDate,
    });
    setUndoStack([]);
    setHint(null);
    setHintMessage(null);
    setIsWinModalOpen(false);
    setShowVictoryCascade(false);
    soundManager.playCardFlip();
  }, []);

  // Replay current exact seed
  const handleReplayCurrentDeal = useCallback(() => {
    if (gameState.isDailyChallenge && gameState.dailyChallengeDate) {
      handleStartDailyChallenge(gameState.dailyChallengeDate);
    } else {
      handleNewGame({ seed: gameState.seed, winnable: gameState.dealType === 'winnable' });
    }
  }, [handleNewGame, handleStartDailyChallenge, gameState.seed, gameState.dealType, gameState.isDailyChallenge, gameState.dailyChallengeDate]);

  // Exit Daily Challenge mode
  const handleExitDailyChallenge = useCallback(() => {
    handleNewGame();
  }, [handleNewGame]);

  // Player Profile update handler
  const handleUpdatePlayerProfile = useCallback((name: string, country: string, avatar: string) => {
    const updated = updatePlayerProfile(name, country, avatar);
    setStats(updated);
  }, []);

  // Undo Handler
  const handleUndo = useCallback(() => {
    if (undoStack.length === 0 || gameState.isWon) return;

    const previousSnapshot = undoStack[undoStack.length - 1];
    setUndoStack(prev => prev.slice(0, -1));

    setGameState(prev => ({
      ...prev,
      stock: previousSnapshot.stock,
      waste: previousSnapshot.waste,
      foundations: previousSnapshot.foundations,
      tableau: previousSnapshot.tableau,
      score: previousSnapshot.score,
      moves: previousSnapshot.moves + 1,
      passesRemaining: previousSnapshot.passesRemaining ?? prev.passesRemaining,
      selectedCard: null,
    }));

    setHint(null);
    setHintMessage(null);
    soundManager.playUndo();
  }, [undoStack, gameState.isWon]);

  // Stock click handler
  const handleStockClick = useCallback(() => {
    if (gameState.isWon) return;
    pushUndoSnapshot(gameState);

    setGameState(prev => {
      let newStock = [...prev.stock];
      let newWaste = [...prev.waste];
      let scoreChange = 0;
      let newPassesRemaining = prev.passesRemaining;

      if (newStock.length > 0) {
        // Draw cards
        const drawNum = Math.min(prev.drawCount, newStock.length);
        const drawnCards = newStock.slice(0, drawNum).map(c => ({ ...c, isFaceUp: true }));
        newStock = newStock.slice(drawNum);
        newWaste = [...newWaste, ...drawnCards];
        soundManager.playCardFlip();
      } else if (newWaste.length > 0 && prev.passesRemaining > 0) {
        // Recycle waste back to stock
        newStock = newWaste.reverse().map(c => ({ ...c, isFaceUp: false }));
        newWaste = [];
        if (prev.scoringMode === 'standard') {
          scoreChange = prev.drawCount === 1 ? -50 : -20;
        }
        if (prev.scoringMode === 'vegas') {
          newPassesRemaining = Math.max(0, prev.passesRemaining - 1);
        }
        soundManager.playCardFlip();
      }

      return {
        ...prev,
        stock: newStock,
        waste: newWaste,
        moves: prev.moves + 1,
        score: prev.scoringMode === 'standard' ? Math.max(0, prev.score + scoreChange) : prev.score,
        passesRemaining: newPassesRemaining,
        selectedCard: null,
        isStarted: true,
      };
    });

    setHint(null);
    setHintMessage(null);
  }, [gameState, pushUndoSnapshot]);

  // Execute a card move
  const executeMove = useCallback((
    source: CardLocation,
    target: CardLocation,
    cardsToMove: Card[],
    scoreDelta: number
  ) => {
    pushUndoSnapshot(gameState);

    setGameState(prev => {
      const nextTableau = [
        [...prev.tableau[0]],
        [...prev.tableau[1]],
        [...prev.tableau[2]],
        [...prev.tableau[3]],
        [...prev.tableau[4]],
        [...prev.tableau[5]],
        [...prev.tableau[6]],
      ] as [Card[], Card[], Card[], Card[], Card[], Card[], Card[]];

      const nextFoundations = [
        [...prev.foundations[0]],
        [...prev.foundations[1]],
        [...prev.foundations[2]],
        [...prev.foundations[3]],
      ] as [Card[], Card[], Card[], Card[]];

      let nextWaste = [...prev.waste];
      let additionalScore = 0;

      // 1. Remove from source
      if (source.type === 'waste') {
        nextWaste = nextWaste.slice(0, -1);
      } else if (source.type === 'tableau' && source.pileIndex !== undefined) {
        const col = nextTableau[source.pileIndex];
        const cardIndex = source.cardIndex ?? (col.length - cardsToMove.length);
        nextTableau[source.pileIndex] = col.slice(0, cardIndex);

        // Auto-reveal newly uncovered card
        if (nextTableau[source.pileIndex].length > 0) {
          const topIdx = nextTableau[source.pileIndex].length - 1;
          if (!nextTableau[source.pileIndex][topIdx].isFaceUp && settings.autoRevealCards) {
            nextTableau[source.pileIndex][topIdx] = {
              ...nextTableau[source.pileIndex][topIdx],
              isFaceUp: true,
            };
            if (prev.scoringMode === 'standard') {
              additionalScore += 5;
            }
          }
        }
      } else if (source.type === 'foundation' && source.pileIndex !== undefined) {
        nextFoundations[source.pileIndex] = nextFoundations[source.pileIndex].slice(0, -1);
      }

      // 2. Add to target
      if (target.type === 'tableau' && target.pileIndex !== undefined) {
        nextTableau[target.pileIndex] = [...nextTableau[target.pileIndex], ...cardsToMove];
        soundManager.playCardPlace();
      } else if (target.type === 'foundation' && target.pileIndex !== undefined) {
        const pileBefore = nextFoundations[target.pileIndex].length;
        nextFoundations[target.pileIndex] = [...nextFoundations[target.pileIndex], ...cardsToMove];

        // Check if suit completed King (13)
        if (pileBefore === 12 && nextFoundations[target.pileIndex].length === 13) {
          soundManager.playFoundationCompletedFanfare();
        } else {
          soundManager.playFoundationChime();
        }
      }

      let newScore = prev.score;
      if (prev.scoringMode === 'vegas') {
        if (target.type === 'foundation') newScore += 5;
        if (source.type === 'foundation') newScore -= 5;
      } else {
        newScore = Math.max(0, prev.score + scoreDelta + additionalScore);
      }

      return {
        ...prev,
        waste: nextWaste,
        tableau: nextTableau,
        foundations: nextFoundations,
        score: newScore,
        moves: prev.moves + 1,
        selectedCard: null,
        isStarted: true,
      };
    });

    setHint(null);
    setHintMessage(null);
  }, [gameState, settings.autoRevealCards, pushUndoSnapshot]);

  // Drag Start
  const handleDragStartCard = useCallback((
    e: React.DragEvent,
    card: Card,
    location: CardLocation
  ) => {
    if (!card.isFaceUp || gameState.isWon) return;

    let cardsToDrag: Card[] = [card];
    if (location.type === 'tableau' && location.pileIndex !== undefined && location.cardIndex !== undefined) {
      const col = gameState.tableau[location.pileIndex];
      cardsToDrag = col.slice(location.cardIndex);
    }

    setDraggedItem({
      cards: cardsToDrag,
      source: location,
    });

    e.dataTransfer.setData('text/plain', JSON.stringify({
      cardId: card.id,
      source: location,
    }));
  }, [gameState]);

  // Drop on Tableau Column
  const handleDropOnTableau = useCallback((targetColIdx: number) => {
    if (!draggedItem || gameState.isWon) return;
    const movingCard = draggedItem.cards[0];
    const targetCol = gameState.tableau[targetColIdx];
    const targetCard = targetCol.length > 0 ? targetCol[targetCol.length - 1] : undefined;

    if (draggedItem.source.type === 'tableau' && draggedItem.source.pileIndex === targetColIdx) {
      setDraggedItem(null);
      return;
    }

    if (isValidTableauMove(movingCard, targetCard)) {
      let scoreGain = 0;
      if (draggedItem.source.type === 'waste') scoreGain = 5;
      if (draggedItem.source.type === 'foundation') scoreGain = -15;

      executeMove(
        draggedItem.source,
        { type: 'tableau', pileIndex: targetColIdx },
        draggedItem.cards,
        scoreGain
      );
    }
    setDraggedItem(null);
  }, [draggedItem, gameState.isWon, gameState.tableau, executeMove]);

  // Drop on Foundation Pile
  const handleDropOnFoundation = useCallback((targetFoundationIdx: number) => {
    if (!draggedItem || gameState.isWon) return;
    if (draggedItem.cards.length !== 1) {
      setDraggedItem(null);
      return;
    }

    const card = draggedItem.cards[0];
    const targetPile = gameState.foundations[targetFoundationIdx];

    if (isValidFoundationMove(card, targetPile)) {
      executeMove(
        draggedItem.source,
        { type: 'foundation', pileIndex: targetFoundationIdx },
        [card],
        10
      );
    }
    setDraggedItem(null);
  }, [draggedItem, gameState.isWon, gameState.foundations, executeMove]);

  // Right-click card handler (instant fast auto-move)
  const handleCardRightClick = useCallback((card: Card, location: CardLocation) => {
    if (gameState.isWon || !card.isFaceUp) return;
    const bestMove = findBestMoveForCard(card, location, gameState);
    if (bestMove) {
      let cardsToMove = [card];
      if (location.type === 'tableau' && location.pileIndex !== undefined && location.cardIndex !== undefined) {
        cardsToMove = gameState.tableau[location.pileIndex].slice(location.cardIndex);
      }
      if (bestMove.isFoundation && cardsToMove.length > 1) return;

      const scoreDelta = bestMove.isFoundation ? 10 : (location.type === 'waste' ? 5 : 0);
      executeMove(location, bestMove.target, cardsToMove, scoreDelta);
    }
  }, [gameState, executeMove]);

  // Single click / Tap-to-move and Selection handler
  const handleCardClick = useCallback((card: Card, location: CardLocation) => {
    if (gameState.isWon) return;

    // 1. If clicking a face-down card at the top of a tableau column, flip it face up!
    if (!card.isFaceUp && location.type === 'tableau' && location.pileIndex !== undefined) {
      const col = gameState.tableau[location.pileIndex];
      if (location.cardIndex === col.length - 1) {
        pushUndoSnapshot(gameState);
        setGameState(prev => {
          const nextTableau = [...prev.tableau] as [Card[], Card[], Card[], Card[], Card[], Card[], Card[]];
          nextTableau[location.pileIndex!] = [
            ...nextTableau[location.pileIndex!].slice(0, -1),
            { ...card, isFaceUp: true },
          ];
          soundManager.playCardFlip();
          return {
            ...prev,
            tableau: nextTableau,
            score: prev.scoringMode === 'standard' ? prev.score + 5 : prev.score,
            moves: prev.moves + 1,
            selectedCard: null,
            isStarted: true,
          };
        });
        return;
      }
    }

    // 2. If a card was already selected, and user clicks another card, see if we can move selected onto it
    if (gameState.selectedCard && card.isFaceUp) {
      const sel = gameState.selectedCard;
      if (sel.card.id === card.id) {
        // Deselect or try auto-move
        const bestMove = findBestMoveForCard(card, location, gameState);
        if (bestMove) {
          let cardsToMove = [card];
          if (location.type === 'tableau' && location.pileIndex !== undefined && location.cardIndex !== undefined) {
            cardsToMove = gameState.tableau[location.pileIndex].slice(location.cardIndex);
          }
          if (!(bestMove.isFoundation && cardsToMove.length > 1)) {
            const scoreDelta = bestMove.isFoundation ? 10 : (location.type === 'waste' ? 5 : 0);
            executeMove(location, bestMove.target, cardsToMove, scoreDelta);
            return;
          }
        }
        setGameState(prev => ({ ...prev, selectedCard: null }));
        return;
      }

      // Check if sel card can move onto this clicked tableau card
      if (location.type === 'tableau' && location.pileIndex !== undefined) {
        const col = gameState.tableau[location.pileIndex];
        const isTop = location.cardIndex === col.length - 1;
        if (isTop && isValidTableauMove(sel.card, card)) {
          let cardsToMove = [sel.card];
          if (sel.location.type === 'tableau' && sel.location.pileIndex !== undefined && sel.location.cardIndex !== undefined) {
            cardsToMove = gameState.tableau[sel.location.pileIndex].slice(sel.location.cardIndex);
          }
          executeMove(sel.location, { type: 'tableau', pileIndex: location.pileIndex }, cardsToMove, 5);
          return;
        }
      }
    }

    // 3. Fast Auto-Move or Select on Single Click
    if (card.isFaceUp) {
      const bestMove = findBestMoveForCard(card, location, gameState);
      if (bestMove) {
        let cardsToMove = [card];
        if (location.type === 'tableau' && location.pileIndex !== undefined && location.cardIndex !== undefined) {
          cardsToMove = gameState.tableau[location.pileIndex].slice(location.cardIndex);
        }
        if (!(bestMove.isFoundation && cardsToMove.length > 1)) {
          const scoreDelta = bestMove.isFoundation ? 10 : (location.type === 'waste' ? 5 : 0);
          executeMove(location, bestMove.target, cardsToMove, scoreDelta);
          return;
        }
      }

      // If no immediate safe move, set as selected card for tap-to-place
      setGameState(prev => ({
        ...prev,
        selectedCard: prev.selectedCard?.card.id === card.id ? null : { card, location },
      }));
    }
  }, [gameState, pushUndoSnapshot, executeMove]);

  // Click on Tableau column background / empty space with selected card
  const handleTableauColumnClick = useCallback((colIndex: number) => {
    if (!gameState.selectedCard || gameState.isWon) return;
    const sel = gameState.selectedCard;
    const col = gameState.tableau[colIndex];
    const targetCard = col.length > 0 ? col[col.length - 1] : undefined;

    if (isValidTableauMove(sel.card, targetCard)) {
      let cardsToMove = [sel.card];
      if (sel.location.type === 'tableau' && sel.location.pileIndex !== undefined && sel.location.cardIndex !== undefined) {
        cardsToMove = gameState.tableau[sel.location.pileIndex].slice(sel.location.cardIndex);
      }
      executeMove(sel.location, { type: 'tableau', pileIndex: colIndex }, cardsToMove, 5);
    }
  }, [gameState.selectedCard, gameState.tableau, gameState.isWon, executeMove]);

  // Click on Foundation pile with selected card
  const handleFoundationClick = useCallback((fIndex: number) => {
    if (!gameState.selectedCard || gameState.isWon) return;
    const sel = gameState.selectedCard;
    const targetPile = gameState.foundations[fIndex];

    if (isValidFoundationMove(sel.card, targetPile)) {
      executeMove(sel.location, { type: 'foundation', pileIndex: fIndex }, [sel.card], 10);
    }
  }, [gameState.selectedCard, gameState.foundations, gameState.isWon, executeMove]);

  // Hint Generator
  const handleHint = useCallback(() => {
    if (gameState.isWon) return;
    const foundHint = getSmartHint(gameState);
    if (foundHint) {
      setHint(foundHint);
      setHintMessage(foundHint.description);
      soundManager.playCardFlip();

      if (hintTimeoutRef.current) clearTimeout(hintTimeoutRef.current);
      hintTimeoutRef.current = setTimeout(() => {
        setHint(null);
        setHintMessage(null);
      }, 5000);
    } else {
      setHintMessage('No obvious moves found. Try drawing from stock or undoing!');
      if (hintTimeoutRef.current) clearTimeout(hintTimeoutRef.current);
      hintTimeoutRef.current = setTimeout(() => setHintMessage(null), 4000);
    }
  }, [gameState]);

  // Auto-Complete / Auto-Solve Cascade
  const handleAutoComplete = useCallback(() => {
    if (autoSolvingRef.current || gameState.isWon) return;
    autoSolvingRef.current = true;

    const runStep = () => {
      if (!autoSolvingRef.current) return;

      setGameState(currentState => {
        if (checkWinCondition(currentState.foundations)) {
          autoSolvingRef.current = false;
          return currentState;
        }

        // Find any tableau top card that can go to Foundation
        for (let tIdx = 0; tIdx < 7; tIdx++) {
          const col = currentState.tableau[tIdx];
          if (col.length === 0) continue;
          const topCard = col[col.length - 1];

          for (let fIdx = 0; fIdx < 4; fIdx++) {
            if (isValidFoundationMove(topCard, currentState.foundations[fIdx])) {
              const nextTableau = [...currentState.tableau] as [Card[], Card[], Card[], Card[], Card[], Card[], Card[]];
              nextTableau[tIdx] = col.slice(0, -1);

              const nextFoundations = [...currentState.foundations] as [Card[], Card[], Card[], Card[]];
              nextFoundations[fIdx] = [...nextFoundations[fIdx], topCard];

              soundManager.playFoundationChime();

              // Schedule next step
              setTimeout(runStep, 80);

              const scoreGain = currentState.scoringMode === 'vegas' ? 5 : 10;

              return {
                ...currentState,
                tableau: nextTableau,
                foundations: nextFoundations,
                score: currentState.score + scoreGain,
                moves: currentState.moves + 1,
              };
            }
          }
        }

        autoSolvingRef.current = false;
        return currentState;
      });
    };

    runStep();
  }, [gameState.isWon]);

  // Settings update handler
  const handleUpdateSettings = useCallback((newSettings: Partial<ThemeSettings>) => {
    setSettings(prev => {
      const updated = { ...prev, ...newSettings };
      saveSettings(updated);
      if (
        (newSettings.drawCount !== undefined && newSettings.drawCount !== prev.drawCount) ||
        (newSettings.scoringMode !== undefined && newSettings.scoringMode !== prev.scoringMode) ||
        (newSettings.winnableDealsOnly !== undefined && newSettings.winnableDealsOnly !== prev.winnableDealsOnly)
      ) {
        handleNewGame({
          drawCountOverride: newSettings.drawCount ?? prev.drawCount,
          winnable: newSettings.winnableDealsOnly ?? prev.winnableDealsOnly,
        });
      }
      return updated;
    });
  }, [handleNewGame]);

  // Reset Stats handler
  const handleResetStats = useCallback(() => {
    const freshStats = resetAllStats();
    setStats(freshStats);
  }, []);

  const canAutoSolve = canAutoComplete(gameState);

  // Felt background class based on theme
  const getFeltBackground = () => {
    switch (settings.felt) {
      case 'emerald': return 'bg-emerald-950 text-slate-100';
      case 'navy': return 'bg-[#0a1526] text-slate-100';
      case 'crimson': return 'bg-[#2a040e] text-slate-100';
      case 'mahogany': return 'bg-[#1c0f0a] text-slate-100';
      case 'obsidian':
      default:
        return 'bg-slate-900 text-slate-50';
    }
  };

  return (
    <div
      id="solitaire-app-root"
      className={`min-h-screen w-full ${getFeltBackground()} bg-geometric-grid flex flex-col justify-between p-4 sm:p-6 md:p-8 select-none transition-colors duration-300 font-sans`}
    >
      <div className="w-full max-w-6xl mx-auto flex flex-col flex-1 justify-between">
        {/* Header Bar with Logo, Pills & Actions */}
        <Header
          score={gameState.score}
          timeSeconds={gameState.timeSeconds}
          moves={gameState.moves}
          undoAvailable={undoStack.length > 0 && !gameState.isWon}
          undoCount={undoStack.length}
          canAutoSolve={canAutoSolve && !gameState.isWon}
          soundEnabled={settings.soundEnabled}
          scoringMode={gameState.scoringMode}
          vegasBankroll={stats.vegasBankroll}
          seed={gameState.seed}
          dealType={gameState.dealType}
          isDailyChallenge={gameState.isDailyChallenge}
          hasTodayCrown={Boolean(stats.dailyChallenges[getTodayDateString()]?.completed)}
          onUndo={handleUndo}
          onHint={handleHint}
          onAutoComplete={handleAutoComplete}
          onNewGame={handleNewGame}
          onReplayCurrentDeal={handleReplayCurrentDeal}
          onOpenStats={() => setIsStatsOpen(true)}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenDeckPicker={() => setIsDeckPickerOpen(true)}
          onOpenDailyChallenge={() => setIsDailyModalOpen(true)}
          onOpenLeaderboard={() => {
            setSelectedLeaderboardDate(gameState.dailyChallengeDate || getTodayDateString());
            setIsLeaderboardOpen(true);
          }}
          onToggleSound={() => handleUpdateSettings({ soundEnabled: !settings.soundEnabled })}
          onOpenCCode={() => setIsCCodeOpen(true)}
          onOpenInstall={() => setIsInstallOpen(true)}
        />

        {/* Daily Challenge Top Banner when active */}
        {gameState.isDailyChallenge && gameState.dailyChallengeDate && (
          <DailyChallengeBar
            date={gameState.dailyChallengeDate}
            seed={gameState.seed}
            completion={stats.dailyChallenges[gameState.dailyChallengeDate]}
            onOpenCalendar={() => setIsDailyModalOpen(true)}
            onOpenLeaderboard={() => {
              setSelectedLeaderboardDate(gameState.dailyChallengeDate || getTodayDateString());
              setIsLeaderboardOpen(true);
            }}
            onRestartChallenge={() => handleStartDailyChallenge(gameState.dailyChallengeDate)}
            onExitChallenge={handleExitDailyChallenge}
          />
        )}

        {/* Hint Notification Banner */}
        {hintMessage && (
          <div
            id="hint-banner"
            className="mb-4 mx-auto bg-indigo-950/90 text-indigo-200 border border-indigo-500/50 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 shadow-lg shadow-indigo-950/50 animate-fadeIn"
          >
            <Lightbulb className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{hintMessage}</span>
          </div>
        )}

        {/* Main Solitaire Game Felt Area */}
        <GameBoard
          gameState={gameState}
          cardBackStyle={settings.cardBack}
          largePrint={settings.largePrint}
          hint={hint}
          onStockClick={handleStockClick}
          onCardClick={handleCardClick}
          onCardDoubleClick={handleCardClick}
          onCardRightClick={handleCardRightClick}
          onTableauColumnClick={handleTableauColumnClick}
          onFoundationClick={handleFoundationClick}
          onDragStartCard={handleDragStartCard}
          onDropOnTableau={handleDropOnTableau}
          onDropOnFoundation={handleDropOnFoundation}
        />

        {/* Persistent Footer Stats Bar */}
        <FooterStats
          stats={stats}
          onOpenStatsModal={() => setIsStatsOpen(true)}
        />
      </div>

      {/* Victory Physics Card Bounce Cascade Canvas Overlay */}
      {showVictoryCascade && (
        <VictoryCardCascade
          onClose={() => setShowVictoryCascade(false)}
          cardBackStyle={settings.cardBack}
        />
      )}

      {/* Modals */}
      <InstallModal
        isOpen={isInstallOpen}
        onClose={() => setIsInstallOpen(false)}
        onOpenCCode={() => setIsCCodeOpen(true)}
      />

      <CCodeModal
        isOpen={isCCodeOpen}
        onClose={() => setIsCCodeOpen(false)}
      />

      <StatsModal
        isOpen={isStatsOpen}
        stats={stats}
        onClose={() => setIsStatsOpen(false)}
        onResetStats={handleResetStats}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        settings={settings}
        onClose={() => setIsSettingsOpen(false)}
        onUpdateSettings={handleUpdateSettings}
        onOpenDeckGallery={() => setIsDeckPickerOpen(true)}
        onOpenInstall={() => setIsInstallOpen(true)}
      />

      <StartupDeckModal
        isOpen={isDeckPickerOpen}
        currentStyle={settings.cardBack}
        showOnStartup={settings.showStartupDeckPicker !== false}
        onSelectStyle={(style) => handleUpdateSettings({ cardBack: style })}
        onToggleShowOnStartup={(show) => handleUpdateSettings({ showStartupDeckPicker: show })}
        onClose={() => setIsDeckPickerOpen(false)}
      />

      <DailyChallengeModal
        isOpen={isDailyModalOpen}
        dailyChallenges={stats.dailyChallenges}
        currentPlayingDate={gameState.dailyChallengeDate}
        onClose={() => setIsDailyModalOpen(false)}
        onSelectDate={(dateStr) => {
          handleStartDailyChallenge(dateStr);
        }}
        onOpenLeaderboardForDate={(dateStr) => {
          setSelectedLeaderboardDate(dateStr);
          setIsDailyModalOpen(false);
          setIsLeaderboardOpen(true);
        }}
      />

      <LeaderboardModal
        isOpen={isLeaderboardOpen}
        selectedDate={selectedLeaderboardDate}
        dailyChallenges={stats.dailyChallenges}
        playerName={stats.playerName}
        playerCountry={stats.playerCountry}
        playerAvatar={stats.playerAvatar}
        onClose={() => setIsLeaderboardOpen(false)}
        onSelectDate={(dateStr) => setSelectedLeaderboardDate(dateStr)}
        onUpdateProfile={handleUpdatePlayerProfile}
        onPlayDateChallenge={(dateStr) => {
          handleStartDailyChallenge(dateStr);
        }}
      />

      <WinModal
        isOpen={isWinModalOpen}
        score={gameState.score}
        moves={gameState.moves}
        timeSeconds={gameState.timeSeconds}
        isNewBestScore={winRecordFlags.isNewBestScore}
        isNewBestTime={winRecordFlags.isNewBestTime}
        scoringMode={gameState.scoringMode}
        seed={gameState.seed}
        isDailyChallenge={gameState.isDailyChallenge}
        dailyChallengeDate={gameState.dailyChallengeDate}
        onPlayAgain={() => handleNewGame()}
        onReplayDeal={handleReplayCurrentDeal}
        onTriggerCascade={() => setShowVictoryCascade(true)}
        onOpenLeaderboard={() => {
          setSelectedLeaderboardDate(gameState.dailyChallengeDate || getTodayDateString());
          setIsWinModalOpen(false);
          setIsLeaderboardOpen(true);
        }}
        onViewStats={() => {
          setIsWinModalOpen(false);
          setIsStatsOpen(true);
        }}
      />
    </div>
  );
}
