# Klondike Solitaire in C

A complete, high-performance **Klondike Solitaire** game engine and Graphical User Interface written in standard **C (C11)**.

## Features
- **Pure C Game Engine (`klondike.c`, `klondike.h`)**:
  - Full Klondike standard rules (Draw 1 / Draw 3).
  - Fisher-Yates card shuffling algorithm.
  - Move validation for Tableau (alternating color descending) and Foundations (same suit ascending Ace->King).
  - Automatic move solver detection (`klondike_can_auto_solve` / `klondike_auto_step_solve`).
  - Safe auto-move on double-click / quick-move.
- **Dynamic Undo System**:
  - Doubly-linked-list stack of game states snapshots.
- **Persistent Statistics & Scoring**:
  - Binary/file serialization (`solitaire_stats.dat`) recording games played, win rate, win streaks, best time, fewest moves, and match history.
- **GUI Options**:
  - **Raylib GUI (`gui_raylib.c`)**: Native desktop hardware-accelerated GUI with drag-and-drop mechanics, felt themes, animations, and sound effects.
  - **Web GUI / Interactive Web**: Plays seamlessly in the live web preview with Geometric Balance styling.
  - **Terminal / CLI mode (`main.c`)**: Terminal-based interactive board.

## Compilation & Run Instructions

### 1. Terminal / CLI Mode (No external dependencies)
```bash
cd src/c_engine
gcc -Wall -Wextra -O2 -o klondike_cli klondike.c main.c -lm
./klondike_cli
```

### 2. Native Raylib Desktop GUI
Prerequisite: Install `raylib` (`sudo apt install libraylib-dev` on Debian/Ubuntu or `brew install raylib` on macOS).
```bash
cd src/c_engine
gcc -Wall -Wextra -O2 -DUSE_RAYLIB -o klondike_gui klondike.c gui_raylib.c main.c -lraylib -lGL -lm -lpthread -ldl -lrt -lX11
./klondike_gui
```

### 3. Using Makefile
```bash
cd src/c_engine
make cli   # Builds terminal game
make gui   # Builds Raylib GUI
make test  # Runs game test
```
