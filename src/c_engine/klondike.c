#include "klondike.h"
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

    // Generate 52 deck
    Card deck[52];
    int idx = 0;
    for (int s = 0; s < NUM_SUITS; s++) {
        for (int r = 1; r <= NUM_RANKS; r++) {
            deck[idx].rank = (uint8_t)r;
            deck[idx].suit = (Suit)s;
            deck[idx].is_face_up = false;
            deck[idx].id = (uint16_t)idx;
            idx++;
        }
    }

    // Fisher-Yates shuffle with random seed
    srand((unsigned int)time(NULL));
    for (int i = 51; i > 0; i--) {
        int j = rand() % (i + 1);
        Card temp = deck[i];
        deck[i] = deck[j];
        deck[j] = temp;
    }

    // Deal into tableau (1 to 7 columns)
    int deck_idx = 0;
    for (int col = 0; col < NUM_TABLEAU_COLS; col++) {
        for (int row = 0; row <= col; row++) {
            Card card = deck[deck_idx++];
            card.is_face_up = (row == col); // only top card is face up
            game->tableau[col].cards[game->tableau[col].count++] = card;
        }
    }

    // Rest of deck goes to stock
    while (deck_idx < 52) {
        Card card = deck[deck_idx++];
        card.is_face_up = false;
        game->stock.cards[game->stock.count++] = card;
    }
}

bool klondike_draw_from_stock(GameState* game) {
    if (!game) return false;
    undo_push_snapshot(game);
    game->is_started = true;
    game->moves++;

    if (game->stock.count > 0) {
        int draw_num = (game->stock.count < game->draw_count) ? game->stock.count : game->draw_count;
        for (int i = 0; i < draw_num; i++) {
            Card card = game->stock.cards[--game->stock.count];
            card.is_face_up = true;
            game->waste.cards[game->waste.count++] = card;
        }
        return true;
    } else if (game->waste.count > 0) {
        // Recycle waste to stock
        while (game->waste.count > 0) {
            Card card = game->waste.cards[--game->waste.count];
            card.is_face_up = false;
            game->stock.cards[game->stock.count++] = card;
        }
        // Small score penalty on stock recycling in classic rules
        if (game->score >= 20) game->score -= 20;
        else game->score = 0;
        return true;
    }
    return false;
}

bool is_valid_tableau_move(Card moving_card, const Card* target_card) {
    if (!target_card) {
        // Empty tableau column requires a King (Rank 13)
        return moving_card.rank == 13;
    }
    if (!target_card->is_face_up) return false;
    
    bool alt_color = get_card_color(moving_card.suit) != get_card_color(target_card->suit);
    bool descending = moving_card.rank == target_card->rank - 1;
    return alt_color && descending;
}

bool is_valid_foundation_move(Card moving_card, const CardPile* foundation) {
    if (!foundation || foundation->count == 0) {
        // Empty foundation requires an Ace (Rank 1)
        return moving_card.rank == 1;
    }
    Card top_card = foundation->cards[foundation->count - 1];
    return (moving_card.suit == top_card.suit) && (moving_card.rank == top_card.rank + 1);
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

        // Auto-turn the uncovered card
        if (src_pile->count > 0 && !src_pile->cards[src_pile->count - 1].is_face_up) {
            src_pile->cards[src_pile->count - 1].is_face_up = true;
            game->score += 5; // score reward for uncovering card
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
        
        // Can only move the top card to foundation
        Card moving = src_pile->cards[src_pile->count - 1];
        if (!moving.is_face_up || !is_valid_foundation_move(moving, f_pile)) return false;

        undo_push_snapshot(game);
        src_pile->count--;
        f_pile->cards[f_pile->count++] = moving;
        game->score += 10;
        game->moves++;
        game->is_started = true;

        // Auto-turn newly uncovered card
        if (src_pile->count > 0 && !src_pile->cards[src_pile->count - 1].is_face_up) {
            src_pile->cards[src_pile->count - 1].is_face_up = true;
            game->score += 5;
        }

        game->is_won = klondike_check_win(game);
        return true;
    }

    return false;
}

bool klondike_auto_move_card(GameState* game, CardLocation src) {
    if (!game) return false;

    // First attempt to move to Foundation
    for (int f = 0; f < NUM_FOUNDATIONS; f++) {
        if (klondike_move_to_foundation(game, src, f)) return true;
    }

    // Then attempt to move to Tableau
    for (int t = 0; t < NUM_TABLEAU_COLS; t++) {
        if (src.type == LOCATION_TABLEAU && src.pile_index == t) continue;
        if (klondike_move_to_tableau(game, src, t)) return true;
    }

    return false;
}

bool klondike_can_auto_solve(const GameState* game) {
    if (!game) return false;
    if (game->stock.count > 0 || game->waste.count > 0) return false;
    for (int i = 0; i < NUM_TABLEAU_COLS; i++) {
        for (int j = 0; j < game->tableau[i].count; j++) {
            if (!game->tableau[i].cards[j].is_face_up) return false;
        }
    }
    return true;
}

bool klondike_auto_step_solve(GameState* game) {
    if (!game) return false;
    for (int col = 0; col < NUM_TABLEAU_COLS; col++) {
        if (game->tableau[col].count > 0) {
            CardLocation loc = { LOCATION_TABLEAU, col, game->tableau[col].count - 1 };
            for (int f = 0; f < NUM_FOUNDATIONS; f++) {
                if (klondike_move_to_foundation(game, loc, f)) {
                    return true;
                }
            }
        }
    }
    return false;
}

bool klondike_check_win(const GameState* game) {
    if (!game) return false;
    for (int i = 0; i < NUM_FOUNDATIONS; i++) {
        if (game->foundations[i].count != 13) return false;
    }
    return true;
}

/* Undo system implementation */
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

    if (undo_head) {
        undo_head->prev = node;
    }
    undo_head = node;
    undo_count++;

    // Prune if exceeds max limit
    if (undo_count > MAX_HISTORY_SNAPSHOTS) {
        HistoryNode* curr = undo_head;
        while (curr->next) curr = curr->next;
        if (curr->prev) curr->prev->next = NULL;
        free(curr);
        undo_count--;
    }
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

/* Statistics and file persistence */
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

    // Shift history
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
