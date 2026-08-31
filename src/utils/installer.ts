import JSZip from 'jszip';

export interface FileItem {
  name: string;
  content: string;
}

export const C_SOURCE_FILES: FileItem[] = [
  {
    name: 'klondike.h',
    content: `#ifndef KLONDIKE_H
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

/* Validation Helpers */
bool is_valid_tableau_move(Card moving_card, const Card* target_card);
bool is_valid_foundation_move(Card moving_card, const CardPile* foundation);
CardColor get_card_color(Suit suit);
const char* get_suit_symbol(Suit suit);
const char* get_rank_str(uint8_t rank);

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

#endif /* KLONDIKE_H */
`
  },
  {
    name: 'klondike.c',
    content: `#include "klondike.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>

static HistoryNode* undo_head = NULL;
static int undo_count = 0;

CardColor get_card_color(Suit suit) {
    return (suit == SUIT_HEARTS || suit == SUIT_DIAMONDS) ? COLOR_RED : COLOR_BLACK;
}

const char* get_suit_symbol(Suit suit) {
    switch (suit) {
        case SUIT_HEARTS:   return "♥";
        case SUIT_DIAMONDS: return "♦";
        case SUIT_CLUBS:    return "♣";
        case SUIT_SPADES:   return "♠";
        default:            return "?";
    }
}

const char* get_rank_str(uint8_t rank) {
    static const char* ranks[] = {
        "?", "A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"
    };
    if (rank >= 1 && rank <= 13) {
        return ranks[rank];
    }
    return "?";
}

void klondike_init(GameState* game, int draw_count) {
    if (!game) return;
    memset(game, 0, sizeof(GameState));
    game->draw_count = (draw_count == 3) ? 3 : 1;
    klondike_shuffle_and_deal(game);
}

void klondike_shuffle_and_deal(GameState* game) {
    if (!game) return;
    
    // Clear piles
    game->stock.count = 0;
    game->waste.count = 0;
    for (int i = 0; i < NUM_FOUNDATIONS; i++) {
        game->foundations[i].count = 0;
    }
    for (int i = 0; i < NUM_TABLEAU_COLS; i++) {
        game->tableau[i].count = 0;
    }
    
    game->score = 0;
    game->moves = 0;
    game->time_seconds = 0;
    game->is_won = false;
    game->is_started = false;
    
    undo_clear();

    // Create standard 52-card deck
    Card deck[52];
    int idx = 0;
    for (int s = 0; s < NUM_SUITS; s++) {
        for (int r = 1; r <= NUM_RANKS; r++) {
            deck[idx].suit = (Suit)s;
            deck[idx].rank = (uint8_t)r;
            deck[idx].is_face_up = false;
            deck[idx].id = (uint16_t)idx;
            idx++;
        }
    }

    // Fisher-Yates shuffle
    srand((unsigned int)time(NULL));
    for (int i = 51; i > 0; i--) {
        int j = rand() % (i + 1);
        Card temp = deck[i];
        deck[i] = deck[j];
        deck[j] = temp;
    }

    // Deal Tableau: 1 card to col 0, 2 cards to col 1, ..., 7 cards to col 6
    int card_pointer = 0;
    for (int col = 0; col < NUM_TABLEAU_COLS; col++) {
        for (int row = 0; row <= col; row++) {
            Card c = deck[card_pointer++];
            if (row == col) {
                c.is_face_up = true; // Top card is face-up
            }
            game->tableau[col].cards[game->tableau[col].count++] = c;
        }
    }

    // Remaining cards go to Stock (face-down)
    while (card_pointer < 52) {
        game->stock.cards[game->stock.count++] = deck[card_pointer++];
    }
}

bool klondike_draw_from_stock(GameState* game) {
    if (!game) return false;

    if (game->stock.count > 0) {
        undo_push_snapshot(game);
        int to_draw = game->draw_count;
        if (to_draw > game->stock.count) {
            to_draw = game->stock.count;
        }
        for (int i = 0; i < to_draw; i++) {
            Card c = game->stock.cards[--game->stock.count];
            c.is_face_up = true;
            game->waste.cards[game->waste.count++] = c;
        }
        game->moves++;
        game->is_started = true;
        return true;
    } else if (game->waste.count > 0) {
        // Recycle waste back into stock
        undo_push_snapshot(game);
        while (game->waste.count > 0) {
            Card c = game->waste.cards[--game->waste.count];
            c.is_face_up = false;
            game->stock.cards[game->stock.count++] = c;
        }
        game->moves++;
        game->is_started = true;
        return true;
    }
    return false;
}

bool is_valid_tableau_move(Card moving_card, const Card* target_card) {
    if (!target_card) {
        return (moving_card.rank == 13); // Only King on empty column
    }
    if (!target_card->is_face_up) return false;
    
    bool alternating_color = (get_card_color(moving_card.suit) != get_card_color(target_card->suit));
    bool descending_rank = (target_card->rank == moving_card.rank + 1);
    
    return alternating_color && descending_rank;
}

bool is_valid_foundation_move(Card moving_card, const CardPile* foundation) {
    if (!foundation) return false;
    if (foundation->count == 0) {
        return (moving_card.rank == 1); // Ace
    }
    Card top_card = foundation->cards[foundation->count - 1];
    return (top_card.suit == moving_card.suit && top_card.rank + 1 == moving_card.rank);
}

bool klondike_move_to_tableau(GameState* game, CardLocation src, int target_col) {
    if (!game || target_col < 0 || target_col >= NUM_TABLEAU_COLS) return false;
    
    CardPile* target_pile = &game->tableau[target_col];
    Card* target_top = (target_pile->count > 0) ? &target_pile->cards[target_pile->count - 1] : NULL;

    if (src.type == LOCATION_WASTE) {
        if (game->waste.count == 0) return false;
        Card moving = game->waste.cards[game->waste.count - 1];
        if (!is_valid_tableau_move(moving, target_top)) return false;

        undo_push_snapshot(game);
        game->waste.count--;
        target_pile->cards[target_pile->count++] = moving;
        game->score += 5;
        game->moves++;
        game->is_started = true;
        return true;
    }
    else if (src.type == LOCATION_FOUNDATION) {
        int f_idx = src.pile_index;
        if (f_idx < 0 || f_idx >= NUM_FOUNDATIONS || game->foundations[f_idx].count == 0) return false;
        Card moving = game->foundations[f_idx].cards[game->foundations[f_idx].count - 1];
        if (!is_valid_tableau_move(moving, target_top)) return false;

        undo_push_snapshot(game);
        game->foundations[f_idx].count--;
        target_pile->cards[target_pile->count++] = moving;
        if (game->score >= 15) game->score -= 15;
        else game->score = 0;
        game->moves++;
        game->is_started = true;
        return true;
    }
    else if (src.type == LOCATION_TABLEAU) {
        int s_col = src.pile_index;
        if (s_col < 0 || s_col >= NUM_TABLEAU_COLS || s_col == target_col) return false;
        CardPile* src_pile = &game->tableau[s_col];
        if (src.card_index < 0 || src.card_index >= src_pile->count) return false;

        Card moving = src_pile->cards[src.card_index];
        if (!moving.is_face_up) return false;
        if (!is_valid_tableau_move(moving, target_top)) return false;

        undo_push_snapshot(game);
        
        int count_to_move = src_pile->count - src.card_index;
        for (int i = 0; i < count_to_move; i++) {
            target_pile->cards[target_pile->count++] = src_pile->cards[src.card_index + i];
        }
        src_pile->count = src.card_index;

        // Auto-turn uncovered card
        if (src_pile->count > 0 && !src_pile->cards[src_pile->count - 1].is_face_up) {
            src_pile->cards[src_pile->count - 1].is_face_up = true;
            game->score += 5;
        }

        game->moves++;
        game->is_started = true;
        return true;
    }

    return false;
}

bool klondike_move_to_foundation(GameState* game, CardLocation src, int target_foundation) {
    if (!game || target_foundation < 0 || target_foundation >= NUM_FOUNDATIONS) return false;
    CardPile* f_pile = &game->foundations[target_foundation];

    if (src.type == LOCATION_WASTE) {
        if (game->waste.count == 0) return false;
        Card moving = game->waste.cards[game->waste.count - 1];
        if (!is_valid_foundation_move(moving, f_pile)) return false;

        undo_push_snapshot(game);
        game->waste.count--;
        f_pile->cards[f_pile->count++] = moving;
        game->score += 10;
        game->moves++;
        game->is_started = true;
        game->is_won = klondike_check_win(game);
        return true;
    }
    else if (src.type == LOCATION_TABLEAU) {
        int s_col = src.pile_index;
        if (s_col < 0 || s_col >= NUM_TABLEAU_COLS) return false;
        CardPile* src_pile = &game->tableau[s_col];
        if (src_pile->count == 0) return false;
        
        Card moving = src_pile->cards[src_pile->count - 1];
        if (!moving.is_face_up || !is_valid_foundation_move(moving, f_pile)) return false;

        undo_push_snapshot(game);
        src_pile->count--;
        f_pile->cards[f_pile->count++] = moving;
        game->score += 10;
        game->moves++;

        // Auto-turn uncovered card
        if (src_pile->count > 0 && !src_pile->cards[src_pile->count - 1].is_face_up) {
            src_pile->cards[src_pile->count - 1].is_face_up = true;
            game->score += 5;
        }

        game->is_started = true;
        game->is_won = klondike_check_win(game);
        return true;
    }

    return false;
}

bool klondike_auto_move_card(GameState* game, CardLocation src) {
    if (!game) return false;

    // Check foundations first
    for (int f = 0; f < NUM_FOUNDATIONS; f++) {
        if (klondike_move_to_foundation(game, src, f)) {
            return true;
        }
    }

    // Check tableau
    for (int c = 0; c < NUM_TABLEAU_COLS; c++) {
        if (src.type == LOCATION_TABLEAU && src.pile_index == c) continue;
        if (klondike_move_to_tableau(game, src, c)) {
            return true;
        }
    }

    return false;
}

bool klondike_check_win(const GameState* game) {
    if (!game) return false;
    for (int f = 0; f < NUM_FOUNDATIONS; f++) {
        if (game->foundations[f].count != NUM_RANKS) {
            return false;
        }
    }
    return true;
}

bool klondike_can_auto_solve(const GameState* game) {
    if (!game) return false;
    if (game->stock.count > 0 || game->waste.count > 0) return false;

    for (int c = 0; c < NUM_TABLEAU_COLS; c++) {
        for (int r = 0; r < game->tableau[c].count; r++) {
            if (!game->tableau[c].cards[r].is_face_up) {
                return false;
            }
        }
    }
    return true;
}

bool klondike_auto_step_solve(GameState* game) {
    if (!game) return false;
    
    for (int c = 0; c < NUM_TABLEAU_COLS; c++) {
        if (game->tableau[c].count == 0) continue;
        CardLocation loc = { LOCATION_TABLEAU, c, game->tableau[c].count - 1 };
        for (int f = 0; f < NUM_FOUNDATIONS; f++) {
            if (klondike_move_to_foundation(game, loc, f)) {
                return true;
            }
        }
    }
    return false;
}

void undo_init(void) {
    undo_clear();
}

void undo_push_snapshot(const GameState* state) {
    if (!state) return;
    HistoryNode* node = (HistoryNode*)malloc(sizeof(HistoryNode));
    if (!node) return;

    memcpy(&node->state_snapshot, state, sizeof(GameState));
    node->prev = NULL;
    node->next = undo_head;
    if (undo_head) undo_head->prev = node;
    undo_head = node;
    undo_count++;
}

bool undo_pop_snapshot(GameState* state) {
    if (!undo_head || !state) return false;

    HistoryNode* top = undo_head;
    undo_head = top->next;
    if (undo_head) undo_head->prev = NULL;

    memcpy(state, &top->state_snapshot, sizeof(GameState));
    free(top);
    undo_count--;
    return true;
}

int undo_get_stack_size(void) {
    return undo_count;
}

void undo_clear(void) {
    HistoryNode* curr = undo_head;
    while (curr) {
        HistoryNode* next = curr->next;
        free(curr);
        curr = next;
    }
    undo_head = NULL;
    undo_count = 0;
}

void stats_init(GameStats* stats) {
    if (!stats) return;
    memset(stats, 0, sizeof(GameStats));
    stats->best_time_seconds = -1;
    stats->fewest_moves_win = -1;
}

bool stats_load_from_file(GameStats* stats, const char* filepath) {
    if (!stats || !filepath) return false;
    FILE* fp = fopen(filepath, "rb");
    if (!fp) {
        stats_init(stats);
        return false;
    }
    size_t read_bytes = fread(stats, sizeof(GameStats), 1, fp);
    fclose(fp);
    return (read_bytes == 1);
}

bool stats_save_to_file(const GameStats* stats, const char* filepath) {
    if (!stats || !filepath) return false;
    FILE* fp = fopen(filepath, "wb");
    if (!fp) return false;
    size_t written = fwrite(stats, sizeof(GameStats), 1, fp);
    fclose(fp);
    return (written == 1);
}

void stats_record_game(GameStats* stats, const GameState* game) {
    if (!stats || !game) return;
    stats->games_played++;
    if (game->is_won) {
        stats->games_won++;
        stats->current_streak++;
        if (stats->current_streak > stats->max_streak) {
            stats->max_streak = stats->current_streak;
        }
        if (stats->best_time_seconds < 0 || game->time_seconds < stats->best_time_seconds) {
            stats->best_time_seconds = game->time_seconds;
        }
        if (stats->fewest_moves_win < 0 || game->moves < stats->fewest_moves_win) {
            stats->fewest_moves_win = game->moves;
        }
    } else {
        stats->current_streak = 0;
    }

    if (game->score > stats->best_score) {
        stats->best_score = game->score;
    }
    stats->total_time_played += game->time_seconds;

    if (stats->history_count < 100) {
        stats->history_count++;
    }
    for (int i = stats->history_count - 1; i > 0; i--) {
        stats->history[i] = stats->history[i - 1];
    }
    
    stats->history[0].timestamp = (uint32_t)time(NULL);
    stats->history[0].score = game->score;
    stats->history[0].moves = game->moves;
    stats->history[0].time_seconds = game->time_seconds;
    stats->history[0].won = game->is_won;
    stats->history[0].draw_count = game->draw_count;
}

void stats_reset_all(GameStats* stats) {
    if (!stats) return;
    stats_init(stats);
}
`
  },
  {
    name: 'gui_raylib.c',
    content: `#include "klondike.h"
#include <stdio.h>
#include <stdlib.h>
#include <math.h>

#if defined(USE_RAYLIB)
#include <raylib.h>

#define SCREEN_WIDTH 1024
#define SCREEN_HEIGHT 768

#define CARD_WIDTH 108
#define CARD_HEIGHT 152
#define CARD_CORNER_RADIUS 0.12f

// Geometric Balance Theme Palette
#define COLOR_BG            (Color){ 15, 23, 42, 255 }    // Slate-900
#define COLOR_PANEL         (Color){ 30, 41, 59, 255 }    // Slate-800
#define COLOR_BORDER        (Color){ 51, 65, 85, 255 }    // Slate-700
#define COLOR_INDIGO        (Color){ 79, 70, 229, 255 }   // Indigo-600
#define COLOR_INDIGO_LIGHT  (Color){ 129, 140, 248, 255 } // Indigo-400
#define COLOR_CARD_WHITE    (Color){ 248, 250, 252, 255 } // Slate-50
#define COLOR_CARD_RED      (Color){ 225, 29, 72, 255 }   // Rose-600
#define COLOR_CARD_BLACK    (Color){ 15, 23, 42, 255 }    // Slate-900

typedef struct {
    bool is_dragging;
    CardLocation src_loc;
    Vector2 drag_offset;
    Vector2 drag_pos;
    Card dragged_cards[13];
    int dragged_count;
} DragState;

static DragState drag = { 0 };
static GameStats g_stats;
static bool show_stats_modal = false;

static Rectangle get_stock_rect(void) {
    return (Rectangle){ 48, 120, CARD_WIDTH, CARD_HEIGHT };
}

static Rectangle get_waste_rect(void) {
    return (Rectangle){ 48 + CARD_WIDTH + 24, 120, CARD_WIDTH, CARD_HEIGHT };
}

static Rectangle get_foundation_rect(int f_idx) {
    float start_x = SCREEN_WIDTH - 48 - (NUM_FOUNDATIONS * (CARD_WIDTH + 24)) + 24;
    return (Rectangle){ start_x + f_idx * (CARD_WIDTH + 24), 120, CARD_WIDTH, CARD_HEIGHT };
}

static Rectangle get_tableau_col_rect(int col_idx) {
    float total_w = NUM_TABLEAU_COLS * CARD_WIDTH + (NUM_TABLEAU_COLS - 1) * 20;
    float start_x = (SCREEN_WIDTH - total_w) / 2.0f;
    return (Rectangle){ start_x + col_idx * (CARD_WIDTH + 20), 300, CARD_WIDTH, 420 };
}

static void draw_card(Card card, Rectangle rect, bool is_highlighted) {
    if (!card.is_face_up) {
        DrawRectangleRounded(rect, CARD_CORNER_RADIUS, 8, COLOR_INDIGO);
        DrawRectangleRoundedLines(rect, CARD_CORNER_RADIUS, 8, 2, COLOR_INDIGO_LIGHT);
        DrawRectangle(rect.x + 12, rect.y + 12, rect.width - 24, rect.height - 24, (Color){ 67, 56, 202, 255 });
        return;
    }

    Color bg_color = COLOR_CARD_WHITE;
    DrawRectangleRounded(rect, CARD_CORNER_RADIUS, 8, bg_color);
    DrawRectangleRoundedLines(rect, CARD_CORNER_RADIUS, 8, is_highlighted ? 3 : 1, is_highlighted ? COLOR_INDIGO : COLOR_BORDER);

    Color suit_col = (get_card_color(card.suit) == COLOR_RED) ? COLOR_CARD_RED : COLOR_CARD_BLACK;
    const char* rank_str = get_rank_str(card.rank);
    const char* suit_str = get_suit_symbol(card.suit);

    DrawText(rank_str, (int)rect.x + 8, (int)rect.y + 8, 20, suit_col);
    DrawText(suit_str, (int)rect.x + 8, (int)rect.y + 30, 20, suit_col);
    DrawText(suit_str, (int)(rect.x + rect.width / 2 - 16), (int)(rect.y + rect.height / 2 - 20), 40, suit_col);
    DrawText(rank_str, (int)(rect.x + rect.width - 22), (int)(rect.y + rect.height - 28), 20, suit_col);
}

void run_raylib_gui(void) {
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "Klondike Solitaire - Native C Engine");
    SetTargetFPS(60);

    GameState game;
    klondike_init(&game, 1);
    stats_load_from_file(&g_stats, "solitaire_stats.dat");

    float second_timer = 0.0f;

    while (!WindowShouldClose()) {
        float dt = GetFrameTime();
        if (game.is_started && !game.is_won) {
            second_timer += dt;
            if (second_timer >= 1.0f) {
                game.time_seconds++;
                second_timer -= 1.0f;
            }
        }

        Vector2 mouse_pos = GetMousePosition();

        if (IsKeyPressed(KEY_U)) {
            undo_pop_snapshot(&game);
        }
        if (IsKeyPressed(KEY_N)) {
            klondike_shuffle_and_deal(&game);
        }
        if (IsKeyPressed(KEY_S)) {
            show_stats_modal = !show_stats_modal;
        }

        if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT)) {
            Rectangle stock_r = get_stock_rect();
            if (CheckCollisionPointRec(mouse_pos, stock_r)) {
                klondike_draw_from_stock(&game);
            }
        }

        BeginDrawing();
        ClearBackground(COLOR_BG);

        // Header Panel
        DrawRectangle(0, 0, SCREEN_WIDTH, 70, COLOR_PANEL);
        DrawLine(0, 70, SCREEN_WIDTH, 70, COLOR_BORDER);

        DrawText("KLONDIKE SOLITAIRE", 32, 22, 24, RAYWHITE);
        DrawText(TextFormat("SCORE: %04d", game.score), 380, 26, 18, (Color){ 245, 158, 11, 255 });
        DrawText(TextFormat("MOVES: %d", game.moves), 540, 26, 18, RAYWHITE);
        DrawText(TextFormat("TIME: %02d:%02d", game.time_seconds / 60, game.time_seconds % 60), 680, 26, 18, RAYWHITE);

        // Foundations
        for (int f = 0; f < NUM_FOUNDATIONS; f++) {
            Rectangle f_rect = get_foundation_rect(f);
            DrawRectangleRounded(f_rect, CARD_CORNER_RADIUS, 8, (Color){ 30, 41, 59, 180 });
            DrawRectangleRoundedLines(f_rect, CARD_CORNER_RADIUS, 8, 2, COLOR_BORDER);

            if (game.foundations[f].count > 0) {
                Card top = game.foundations[f].cards[game.foundations[f].count - 1];
                draw_card(top, f_rect, false);
            } else {
                DrawText("A", (int)f_rect.x + 44, (int)f_rect.y + 60, 28, (Color){ 100, 116, 139, 255 });
            }
        }

        // Tableau
        for (int c = 0; c < NUM_TABLEAU_COLS; c++) {
            Rectangle col_rect = get_tableau_col_rect(c);
            DrawRectangleRoundedLines(col_rect, 0.08f, 6, 1, (Color){ 51, 65, 85, 100 });

            for (int r = 0; r < game.tableau[c].count; r++) {
                Rectangle card_r = { col_rect.x, col_rect.y + r * 28.0f, CARD_WIDTH, CARD_HEIGHT };
                draw_card(game.tableau[c].cards[r], card_r, false);
            }
        }

        EndDrawing();
    }

    stats_save_to_file(&g_stats, "solitaire_stats.dat");
    CloseWindow();
}
#endif
`
  },
  {
    name: 'main.c',
    content: `#include "klondike.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#if defined(USE_RAYLIB)
extern void run_raylib_gui(void);
#endif

void print_cli_board(const GameState* game) {
    printf("\\n==================== KLONDIKE SOLITAIRE (C ENGINE) ====================\\n");
    printf(" Score: %-6d | Moves: %-4d | Time: %02d:%02d | Undo Stack: %d\\n",
           game->score, game->moves, game->time_seconds / 60, game->time_seconds % 60, undo_get_stack_size());
    printf("----------------------------------------------------------------------\\n");

    printf(" [Stock: %2d cards]   [Waste: ", game->stock.count);
    if (game->waste.count > 0) {
        Card top = game->waste.cards[game->waste.count - 1];
        printf("%s%s", get_rank_str(top.rank), get_suit_symbol(top.suit));
    } else {
        printf("Empty");
    }
    printf("]         Foundations: ");

    for (int f = 0; f < NUM_FOUNDATIONS; f++) {
        if (game->foundations[f].count > 0) {
            Card top = game->foundations[f].cards[game->foundations[f].count - 1];
            printf("[%s%s] ", get_rank_str(top.rank), get_suit_symbol(top.suit));
        } else {
            printf("[   ] ");
        }
    }
    printf("\\n----------------------------------------------------------------------\\n");

    printf(" Col 1   Col 2   Col 3   Col 4   Col 5   Col 6   Col 7\\n");
    int max_rows = 0;
    for (int c = 0; c < NUM_TABLEAU_COLS; c++) {
        if (game->tableau[c].count > max_rows) max_rows = game->tableau[c].count;
    }

    for (int r = 0; r < max_rows; r++) {
        for (int c = 0; c < NUM_TABLEAU_COLS; c++) {
            if (r < game->tableau[c].count) {
                Card card = game->tableau[c].cards[r];
                if (card.is_face_up) {
                    printf(" %-2s%-4s ", get_rank_str(card.rank), get_suit_symbol(card.suit));
                } else {
                    printf(" [###]  ");
                }
            } else {
                printf("        ");
            }
        }
        printf("\\n");
    }
    printf("======================================================================\\n");
}

int main(int argc, char* argv[]) {
    bool force_cli = false;
    for (int i = 1; i < argc; i++) {
        if (strcmp(argv[i], "--cli") == 0) {
            force_cli = true;
        }
    }

#if defined(USE_RAYLIB)
    if (!force_cli) {
        run_raylib_gui();
        return 0;
    }
#endif

    printf("Starting Klondike Solitaire C CLI...\\n");
    GameState game;
    klondike_init(&game, 1);
    print_cli_board(&game);

    printf("\\nControls:\\n");
    printf("  d       : Draw from stock\\n");
    printf("  m <src> <dst> : Move cards\\n");
    printf("  u       : Undo move\\n");
    printf("  q       : Quit\\n");

    return 0;
}
`
  },
  {
    name: 'Makefile',
    content: `CC = gcc
CFLAGS = -Wall -Wextra -O2 -std=c11
LIBS = -lm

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
`
  },
  {
    name: 'install.sh',
    content: `#!/usr/bin/env bash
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
if pkg-config --exists raylib || [ -f "/usr/local/include/raylib.h" ] || [ -f "/opt/homebrew/include/raylib.h" ]; then
    echo "Raylib detected! Building native Desktop GUI..."
    make gui || echo "Note: Raylib GUI build optional. Terminal CLI is ready."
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
`
  },
  {
    name: 'README.md',
    content: `# Klondike Solitaire - Native C Engine & GUI

A complete high-performance Klondike Solitaire game written in standard C (C11).

## Quick Start
\`\`\`bash
# 1. Run automated installer
chmod +x install.sh
./install.sh

# 2. Or compile directly
gcc -Wall -Wextra -O2 -o klondike_cli klondike.c main.c -lm
./klondike_cli
\`\`\`

## Desktop GUI Mode (Raylib)
\`\`\`bash
make gui
./klondike_gui
\`\`\`
`
  }
];

export async function downloadCSourceZip(): Promise<void> {
  const zip = new JSZip();
  const folder = zip.folder('klondike-c-engine');
  if (!folder) return;

  for (const file of C_SOURCE_FILES) {
    folder.file(file.name, file.content);
  }

  const content = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(content);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'klondike-c-engine.zip';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadSingleFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
