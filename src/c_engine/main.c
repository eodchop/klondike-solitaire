#include "klondike.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#if defined(USE_RAYLIB)
extern void run_raylib_gui(void);
#endif

void print_cli_board(const GameState* game) {
    printf("\n==================== KLONDIKE SOLITAIRE (C ENGINE) ====================\n");
    printf(" Score: %-6d | Moves: %-4d | Time: %02d:%02d | Undo Stack: %d\n",
           game->score, game->moves, game->time_seconds / 60, game->time_seconds % 60, undo_get_stack_size());
    printf("----------------------------------------------------------------------\n");

    // Stock & Waste
    printf(" [Stock: %2d cards]   [Waste: ", game->stock.count);
    if (game->waste.count > 0) {
        Card top = game->waste.cards[game->waste.count - 1];
        printf("%s%s", get_rank_str(top.rank), get_suit_symbol(top.suit));
    } else {
        printf("Empty");
    }
    printf("]         Foundations: ");

    // Foundations
    for (int f = 0; f < NUM_FOUNDATIONS; f++) {
        if (game->foundations[f].count > 0) {
            Card top = game->foundations[f].cards[game->foundations[f].count - 1];
            printf("[%s%s] ", get_rank_str(top.rank), get_suit_symbol(top.suit));
        } else {
            printf("[   ] ");
        }
    }
    printf("\n----------------------------------------------------------------------\n");

    // Tableau Columns
    printf(" Col 1   Col 2   Col 3   Col 4   Col 5   Col 6   Col 7\n");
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
        printf("\n");
    }
    printf("======================================================================\n");
}

int main(int argc, char* argv[]) {
    bool cli_mode = false;
    for (int i = 1; i < argc; i++) {
        if (strcmp(argv[i], "--cli") == 0 || strcmp(argv[i], "-c") == 0) {
            cli_mode = true;
        }
    }

#if defined(USE_RAYLIB)
    if (!cli_mode) {
        printf("Starting native C Raylib GUI...\n");
        run_raylib_gui();
        return 0;
    }
#else
    (void)cli_mode;
#endif

    printf("Klondike Solitaire C Engine starting in Terminal / CLI mode.\n");
    printf("Commands: 'd' (draw), 'w->f <f_idx>' (waste to foundation), 'w->t <col>' (waste to tableau),\n");
    printf("          't->t <from_col> <card_idx> <to_col>', 't->f <col> <f_idx>', 'u' (undo), 'q' (quit)\n");

    GameState game;
    klondike_init(&game, 1);

    print_cli_board(&game);

    char cmd[64];
    while (!game.is_won) {
        printf("\nEnter action > ");
        if (!fgets(cmd, sizeof(cmd), stdin)) break;

        if (cmd[0] == 'q') {
            break;
        } else if (cmd[0] == 'd') {
            klondike_draw_from_stock(&game);
        } else if (cmd[0] == 'u') {
            if (undo_pop_snapshot(&game)) {
                printf("Move undone!\n");
            } else {
                printf("No moves to undo.\n");
            }
        } else if (strncmp(cmd, "w->f", 4) == 0) {
            int f = 0;
            if (sscanf(cmd + 4, "%d", &f) == 1 && f >= 1 && f <= 4) {
                CardLocation loc = { LOCATION_WASTE, 0, game.waste.count - 1 };
                klondike_move_to_foundation(&game, loc, f - 1);
            }
        } else if (strncmp(cmd, "w->t", 4) == 0) {
            int col = 0;
            if (sscanf(cmd + 4, "%d", &col) == 1 && col >= 1 && col <= 7) {
                CardLocation loc = { LOCATION_WASTE, 0, game.waste.count - 1 };
                klondike_move_to_tableau(&game, loc, col - 1);
            }
        } else if (strncmp(cmd, "t->f", 4) == 0) {
            int col = 0, f = 0;
            if (sscanf(cmd + 4, "%d %d", &col, &f) == 2 && col >= 1 && col <= 7 && f >= 1 && f <= 4) {
                CardLocation loc = { LOCATION_TABLEAU, col - 1, game.tableau[col - 1].count - 1 };
                klondike_move_to_foundation(&game, loc, f - 1);
            }
        } else if (strncmp(cmd, "t->t", 4) == 0) {
            int from_col = 0, card_idx = 0, to_col = 0;
            if (sscanf(cmd + 4, "%d %d %d", &from_col, &card_idx, &to_col) == 3) {
                CardLocation loc = { LOCATION_TABLEAU, from_col - 1, card_idx };
                klondike_move_to_tableau(&game, loc, to_col - 1);
            }
        }

        print_cli_board(&game);
    }

    if (game.is_won) {
        printf("\n🎉 CONGRATULATIONS! YOU WON THE KLONDIKE SOLITAIRE GAME! 🎉\n");
    }

    undo_clear();
    return 0;
}
