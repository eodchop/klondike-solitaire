CC = gcc
CFLAGS = -Wall -Wextra -O2 -std=c11
LIBS = -lm

# Detect OS for Raylib linking
UNAME_S := $(shell uname -s)
ifeq ($(UNAME_S),Darwin)
	RAYLIB_FLAGS = -lraylib -framework OpenGL -framework Cocoa -framework IOKit -framework CoreVideo
else
	RAYLIB_FLAGS = -lraylib -lGL -lm -lpthread -ldl -lrt -lX11
endif

TARGET_CLI = klondike_cli
TARGET_GUI = klondike_gui

all: cli

cli: klondike.c main.c
	$(CC) $(CFLAGS) -o $(TARGET_CLI) klondike.c main.c $(LIBS)

gui: klondike.c gui_raylib.c main.c
	$(CC) $(CFLAGS) -DUSE_RAYLIB -o $(TARGET_GUI) klondike.c gui_raylib.c main.c $(RAYLIB_FLAGS)

clean:
	rm -f $(TARGET_CLI) $(TARGET_GUI) *.o solitaire_stats.dat

test: cli
	./$(TARGET_CLI) --cli

.PHONY: all cli gui clean test
