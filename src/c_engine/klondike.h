#ifndef KLONDIKE_H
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
