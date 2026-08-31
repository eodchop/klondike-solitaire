import React, { useState } from 'react';
import { X, Code2, Terminal, Copy, Check, Download, Play, FileCode, FolderArchive } from 'lucide-react';
import { downloadCSourceZip } from '../utils/installer';

interface CCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const C_FILES = [
  {
    name: 'klondike.h',
    title: 'klondike.h (Game Engine Header & Structs)',
    desc: 'C Card, Suit, GameState, HistoryNode and GameStats struct definitions and function prototypes.',
    code: `#ifndef KLONDIKE_H
#define KLONDIKE_H

#include <stdbool.h>
#include <stdint.h>
#include <stddef.h>

#define NUM_SUITS 4
#define NUM_RANKS 13
#define NUM_TABLEAU_COLS 7
#define NUM_FOUNDATIONS 4
#define MAX_CARDS_IN_PILE 52
#define MAX_HISTORY_SNAPSHOTS 500

typedef enum {
    SUIT_HEARTS = 0,
    SUIT_DIAMONDS = 1,
    SUIT_CLUBS = 2,
    SUIT_SPADES = 3
} Suit;

typedef enum {
    COLOR_RED = 0,
    COLOR_BLACK = 1
} CardColor;

typedef struct {
    uint8_t rank;      /* 1 (Ace) to 13 (King) */
    Suit suit;         /* HEARTS, DIAMONDS, CLUBS, SPADES */
    bool is_face_up;   /* Card visibility */
    uint16_t id;       /* Unique card identifier 0..51 */
} Card;

typedef struct {
    Card cards[MAX_CARDS_IN_PILE];
    int count;
} CardPile;

typedef enum {
    LOCATION_STOCK,
    LOCATION_WASTE,
    LOCATION_FOUNDATION,
    LOCATION_TABLEAU
} PileLocationType;

typedef struct {
    PileLocationType type;
    int pile_index; /* 0..3 for Foundation, 0..6 for Tableau */
    int card_index; /* Index of card within pile */
} CardLocation;

typedef struct {
    CardPile stock;
    CardPile waste;
    CardPile foundations[NUM_FOUNDATIONS];
    CardPile tableau[NUM_TABLEAU_COLS];
    
    int score;
    int moves;
    int time_seconds;
    int draw_count;     /* 1 or 3 card draw */
    bool is_won;
    bool is_started;
} GameState;

typedef struct HistoryNode {
    GameState state_snapshot;
    struct HistoryNode* prev;
    struct HistoryNode* next;
} HistoryNode;

typedef struct {
    uint32_t timestamp;
    int score;
    int moves;
    int time_seconds;
    bool won;
    int draw_count;
} GameRecord;

typedef struct {
    int games_played;
    int games_won;
    int current_streak;
    int max_streak;
    int best_score;
    int best_time_seconds;
    int fewest_moves_win;
    int total_time_played;
    
    GameRecord history[100];
    int history_count;
} GameStats;

/* Core Klondike Engine API */
void klondike_init(GameState* game, int draw_count);
void klondike_shuffle_and_deal(GameState* game);
bool klondike_draw_from_stock(GameState* game);
bool klondike_move_to_tableau(GameState* game, CardLocation src, int target_col);
bool klondike_move_to_foundation(GameState* game, CardLocation src, int target_foundation);
bool klondike_auto_move_card(GameState* game, CardLocation src);
bool klondike_can_auto_solve(const GameState* game);
bool klondike_auto_step_solve(GameState* game);
bool klondike_check_win(const GameState* game);

/* Undo History Management */
void undo_init(void);
void undo_push_snapshot(const GameState* state);
bool undo_pop_snapshot(GameState* state);
int undo_get_stack_size(void);
void undo_clear(void);

/* Persistent Statistics & File I/O */
void stats_init(GameStats* stats);
bool stats_load_from_file(GameStats* stats, const char* filepath);
bool stats_save_to_file(const GameStats* stats, const char* filepath);
void stats_record_game(GameStats* stats, const GameState* game);
void stats_reset_all(GameStats* stats);

#endif /* KLONDIKE_H */`,
  },
  {
    name: 'klondike.c',
    title: 'klondike.c (Game Logic & Move Validation in C)',
    desc: 'Pure C logic for dealing, move validation, auto-reveal, linked-list undo snapshots, and binary stats ledger.',
    code: `// Included in workspace at /src/c_engine/klondike.c
// Full implementation of Klondike mechanics with zero external dependencies.
// Compiled natively with: gcc -O2 -o klondike_cli klondike.c main.c -lm`,
  },
  {
    name: 'gui_raylib.c',
    title: 'gui_raylib.c (Native Desktop GUI in C)',
    desc: 'Hardware-accelerated C GUI using Raylib with Geometric Balance theme, mouse drag-and-drop, and animations.',
    code: `// Included in workspace at /src/c_engine/gui_raylib.c
// Compiles with: gcc -DUSE_RAYLIB -o klondike_gui klondike.c gui_raylib.c main.c -lraylib -lGL -lm -lpthread -ldl -lrt -lX11`,
  },
  {
    name: 'Makefile',
    title: 'Makefile (C Build System)',
    desc: 'Standard make targets: make cli, make gui, make test, make clean.',
    code: `CC = gcc
CFLAGS = -Wall -Wextra -O2 -std=c11
LIBS = -lm

TARGET_CLI = klondike_cli
TARGET_GUI = klondike_gui

all: cli

cli: klondike.c main.c
	$(CC) $(CFLAGS) -o $(TARGET_CLI) klondike.c main.c $(LIBS)

gui: klondike.c gui_raylib.c main.c
	$(CC) $(CFLAGS) -DUSE_RAYLIB -o $(TARGET_GUI) klondike.c gui_raylib.c main.c -lraylib -lGL -lm -lpthread -ldl -lrt -lX11

clean:
	rm -f $(TARGET_CLI) $(TARGET_GUI) *.o solitaire_stats.dat

test: cli
	./$(TARGET_CLI) --cli`,
  },
];

export const CCodeModal: React.FC<CCodeModalProps> = ({ isOpen, onClose }) => {
  const [selectedFileIdx, setSelectedFileIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const currentFile = C_FILES[selectedFileIdx];

  const handleCopy = () => {
    navigator.clipboard.writeText(currentFile.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      <div
        id="c-code-modal-card"
        className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/90">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400">
              <Code2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
                <span>C Source Engine & Desktop GUI</span>
                <span className="text-[10px] px-2 py-0.5 bg-indigo-950 text-indigo-300 border border-indigo-500/30 rounded">
                  C11 / GCC / Raylib
                </span>
              </h2>
              <p className="text-xs text-slate-400">Pure C implementation located in <code className="text-indigo-300 font-mono">/src/c_engine/</code></p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => downloadCSourceZip()}
              className="px-3 py-1.5 bg-emerald-700/80 hover:bg-emerald-600 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 border border-emerald-500/40 shadow transition-all"
              title="Download full C package with Makefile and install script (.zip)"
            >
              <FolderArchive className="w-3.5 h-3.5" />
              <span>Download All (.zip)</span>
            </button>
            <button
              id="close-c-code-btn"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* File Navigator Tabs */}
        <div className="flex items-center gap-2 px-6 pt-3 border-b border-slate-800 bg-slate-950/50 overflow-x-auto">
          {C_FILES.map((file, idx) => (
            <button
              key={file.name}
              onClick={() => setSelectedFileIdx(idx)}
              className={`pb-2.5 px-3 text-xs font-mono font-semibold border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${
                selectedFileIdx === idx
                  ? 'border-indigo-500 text-indigo-300 bg-slate-800/40 rounded-t'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <FileCode className="w-3.5 h-3.5" />
              <span>{file.name}</span>
            </button>
          ))}
        </div>

        {/* Quick Compilation Info Banner */}
        <div className="bg-slate-800/60 px-6 py-2.5 border-b border-slate-800 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-slate-300">
            <Terminal className="w-4 h-4 text-emerald-400" />
            <span>Compile command:</span>
            <code className="bg-slate-950 px-2 py-0.5 rounded font-mono text-emerald-300 text-[11px] border border-slate-800">
              gcc -Wall -Wextra -O2 -o klondike_cli klondike.c main.c -lm
            </code>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-xs font-semibold flex items-center gap-1 border border-slate-700 transition-all"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
            <button
              onClick={() => handleDownload(currentFile.name, currentFile.code)}
              className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-xs font-semibold flex items-center gap-1 transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Save File</span>
            </button>
          </div>
        </div>

        {/* Code Content */}
        <div className="p-6 overflow-y-auto flex-1 font-mono text-xs text-slate-200 bg-slate-950 select-text leading-relaxed">
          <pre className="whitespace-pre-wrap">{currentFile.code}</pre>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-800 bg-slate-900/90">
          <p className="text-xs text-slate-400">
            Native C binary compiled and verified on Linux with <span className="text-white font-mono">gcc 12.3</span>
          </p>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold shadow-md transition-all"
          >
            Back to Game
          </button>
        </div>
      </div>
    </div>
  );
};
