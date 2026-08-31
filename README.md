# Klondike Solitaire Master & Native C Engine

A feature-complete Klondike Solitaire game featuring:
- **Web App**: Built with React, TypeScript, Tailwind CSS, Daily Challenges, Worldwide Leaderboards, 10 Custom Deck Styles, and Vegas/Standard scoring.
- **Progressive Web App (PWA)**: 1-click install as a standalone desktop or mobile app with full offline support.
- **Native ANSI C Engine & Raylib Desktop GUI**: Ultra-fast, zero-dependency C11 engine with terminal CLI and optional hardware-accelerated 60 FPS desktop GUI.

---

## 🚀 Installation Options

You can install and run this application in three different ways:

1. [Option 1: 1-Click Desktop / Mobile PWA (Zero Setup)](#option-1-1-click-desktop--mobile-pwa-recommended)
2. [Option 2: Native C Engine & Raylib Desktop GUI](#option-2-native-c-engine--raylib-desktop-gui)
3. [Option 3: Run Full Web App with Node.js & Vite](#option-3-run-full-web-app-with-nodejs--vite)

---

## Option 1: 1-Click Desktop / Mobile PWA (Recommended)

Install Solitaire directly onto your operating system without needing compilers or Node.js. It runs in its own native-like standalone window and works **100% offline**.

### In the Web App UI:
1. Open the Solitaire game in your browser.
2. Click the green **INSTALL** button in the top navigation bar (or open **Settings** ⚙️ > **Install Options**).
3. Click **Install App Now**.

### Via Browser Controls:
- **Google Chrome / Microsoft Edge (Windows, macOS, Linux)**:
  - Click the **Install icon (⊕)** on the right side of the address bar.
  - Or go to menu `⋮` → **Cast, save, and share** → **Install Solitaire**.
- **Safari on iOS (iPhone & iPad)**:
  - Tap the **Share** button (box with upward arrow) in the Safari toolbar.
  - Scroll down and tap **Add to Home Screen**.
- **Google Chrome on Android**:
  - Tap the **Menu (⋮)** in the top right.
  - Tap **Install app** or **Add to Home screen**.

---

## Option 2: Native C Engine & Raylib Desktop GUI

The repository includes a pure ANSI C (C11) implementation in `src/c_engine/`.

### Quick 1-Step Terminal Build (CLI Mode)

Requires `gcc` or `clang`:

```bash
# 1. Navigate to the C engine directory
cd src/c_engine

# 2. Run the automated installer
chmod +x install.sh
./install.sh

# 3. Launch the game
./klondike_cli
```

Or compile manually in a single command:
```bash
gcc -Wall -Wextra -O2 -std=c11 -o klondike_cli klondike.c main.c -lm
./klondike_cli
```

### Desktop Hardware-Accelerated GUI Mode (Raylib)

To play with the 60 FPS Raylib desktop window:

1. Install `raylib`:
   - **macOS (Homebrew)**: `brew install raylib`
   - **Ubuntu / Debian**: `sudo apt install libraylib-dev`
   - **Fedora**: `sudo dnf install raylib-devel`
   - **Arch Linux**: `sudo pacman -S raylib`

2. Compile and launch:
```bash
cd src/c_engine
make gui
./klondike_gui
```

### Download C Source Package (.zip)
Inside the web app:
- Click the **C-CODE** button or the **INSTALL** button in the header.
- Click **Download C Package (.zip)** to get a standalone zip archive with `klondike.c`, `klondike.h`, `gui_raylib.c`, `main.c`, `Makefile`, and `install.sh`.

---

## Option 3: Run Full Web App with Node.js & Vite

To run the React + TypeScript frontend locally on your machine:

### Prerequisites
- [Node.js](https://nodejs.org/) (version 18.0.0 or higher recommended)
- `npm` (bundled with Node.js)

### Steps

1. **Clone or Download the Project Repository**:
   - In Google AI Studio, click the menu in the top-right and choose **Export to GitHub** or **Download ZIP**.
   - If using a ZIP file, extract it to a directory on your machine.

2. **Open your terminal in the project root directory**:
   ```bash
   cd path/to/solitaire-project
   ```

3. **Install Dependencies**:
   ```bash
   npm install
   ```

4. **Start the Local Development Server**:
   ```bash
   npm run dev
   ```

5. **Open in Browser**:
   Open your browser and navigate to:
   ```
   http://localhost:3000
   ```

### Production Build & Preview

To test the optimized production build locally:

```bash
# 1. Build the production bundle
npm run build

# 2. Preview the production server locally
npm run preview
```

---

## 🎮 Game Controls & Features

### Web Version
- **Drag & Drop / Tap-to-Move**: Drag cards between columns/foundations, or tap/double-click to auto-move.
- **Draw 1 / Draw 3**: Switch deal mode anytime from the header or new game menu.
- **Daily Challenge & Leaderboard**: Global synchronized seed per calendar date with monthly crown progress and worldwide rankings.
- **10 Custom Card Decks**: Royal Gold, Cyberpunk Neon, Classic Red, Midnight Blue, Botanical Green, and more.
- **Undo & Smart Hints**: Step-by-step move suggestions and unlimited undo history.

### Terminal C Version (`klondike_cli`)
- `d` : Draw from stock
- `m <src> <dst>` : Move card (e.g. `m w 1` moves waste to tableau col 1)
- `u` : Undo last move
- `q` : Quit game
