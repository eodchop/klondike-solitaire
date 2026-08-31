#!/usr/bin/env bash
set -e

echo "================================================"
echo "  Klondike Solitaire Native C Engine Installer  "
echo "================================================"

echo "[1/3] Detecting compiler (gcc / clang)..."
if command -v gcc >/dev/null 2>&1; then
    CC=gcc
elif command -v clang >/dev/null 2>&1; then
    CC=clang
else
    echo "Error: Neither gcc nor clang was found on your system."
    echo "Please install gcc (e.g. sudo apt install build-essential or brew install gcc)"
    exit 1
fi
echo "Found compiler: $CC"

echo "[2/3] Compiling CLI game engine..."
$CC -Wall -Wextra -O2 -std=c11 -o klondike_cli klondike.c main.c -lm
echo "✓ klondike_cli built successfully!"

echo "[3/3] Checking Raylib library for Desktop GUI..."
if pkg-config --exists raylib 2>/dev/null || [ -f "/usr/local/include/raylib.h" ] || [ -f "/opt/homebrew/include/raylib.h" ] || [ -f "/usr/include/raylib.h" ]; then
    echo "Raylib detected! Building native Desktop GUI..."
    make gui 2>/dev/null || echo "Note: Raylib GUI build optional. Terminal CLI is ready."
else
    echo "Tip: To enable hardware-accelerated Desktop GUI, install Raylib:"
    echo "  - macOS: brew install raylib"
    echo "  - Ubuntu/Debian: sudo apt install libraylib-dev"
    echo "  - Fedora: sudo dnf install raylib-devel"
fi

echo ""
echo "================================================"
echo "  Installation Complete! Run with: ./klondike_cli"
echo "================================================"
