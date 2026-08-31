#include "klondike.h"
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
        // Back of card in Indigo/Gold styling
        DrawRectangleRounded(rect, CARD_CORNER_RADIUS, 8, COLOR_INDIGO);
        Rectangle inner = { rect.x + 6, rect.y + 6, rect.width - 12, rect.height - 12 };
        DrawRectangleRoundedLines(inner, CARD_CORNER_RADIUS, 8, 2, (Color){ 255, 255, 255, 60 });
        DrawCircle((int)(rect.x + rect.width / 2), (int)(rect.y + rect.height / 2), 16, (Color){ 255, 255, 255, 40 });
        return;
    }

    // Face up card
    DrawRectangleRounded(rect, CARD_CORNER_RADIUS, 8, COLOR_CARD_WHITE);
    DrawRectangleRoundedLines(rect, CARD_CORNER_RADIUS, 8, is_highlighted ? 3 : 1, is_highlighted ? COLOR_INDIGO_LIGHT : COLOR_BORDER);

    Color suit_col = (get_card_color(card.suit) == COLOR_RED) ? COLOR_CARD_RED : COLOR_CARD_BLACK;
    const char* rank_txt = get_rank_str(card.rank);
    const char* suit_txt = get_suit_symbol(card.suit);

    // Top-left
    DrawText(rank_txt, (int)rect.x + 8, (int)rect.y + 8, 18, suit_col);
    DrawText(suit_txt, (int)rect.x + 8, (int)rect.y + 26, 16, suit_col);

    // Center symbol
    DrawText(suit_txt, (int)(rect.x + rect.width / 2 - 12), (int)(rect.y + rect.height / 2 - 16), 32, suit_col);

    // Bottom-right
    DrawText(rank_txt, (int)(rect.x + rect.width - 20), (int)(rect.y + rect.height - 26), 18, suit_col);
}

void run_raylib_gui(void) {
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "Klondike Solitaire - C GUI (Geometric Balance)");
    SetTargetFPS(60);

    GameState game;
    klondike_init(&game, 1);
    stats_init(&g_stats);
    stats_load_from_file(&g_stats, "solitaire_stats.dat");

    float timer_accum = 0.0f;

    while (!WindowShouldClose()) {
        float dt = GetFrameTime();
        if (game.is_started && !game.is_won) {
            timer_accum += dt;
            if (timer_accum >= 1.0f) {
                game.time_seconds++;
                timer_accum -= 1.0f;
            }
        }

        Vector2 mouse = GetMousePosition();

        // Stock Click
        if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT)) {
            Rectangle stock_r = get_stock_rect();
            if (CheckCollisionPointRec(mouse, stock_r)) {
                klondike_draw_from_stock(&game);
            }
        }

        // Handle Drag Start
        if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT) && !drag.is_dragging) {
            // Check Waste
            if (game.waste.count > 0) {
                Rectangle waste_r = get_waste_rect();
                if (CheckCollisionPointRec(mouse, waste_r)) {
                    drag.is_dragging = true;
                    drag.src_loc = (CardLocation){ LOCATION_WASTE, 0, game.waste.count - 1 };
                    drag.drag_offset = (Vector2){ mouse.x - waste_r.x, mouse.y - waste_r.y };
                    drag.drag_pos = mouse;
                    drag.dragged_cards[0] = game.waste.cards[game.waste.count - 1];
                    drag.dragged_count = 1;
                }
            }

            // Check Tableau
            for (int col = 0; col < NUM_TABLEAU_COLS; col++) {
                CardPile* p = &game.tableau[col];
                Rectangle col_base = get_tableau_col_rect(col);
                for (int c = p->count - 1; c >= 0; c--) {
                    if (!p->cards[c].is_face_up) continue;
                    float card_y = col_base.y + c * 28;
                    Rectangle card_r = { col_base.x, card_y, CARD_WIDTH, CARD_HEIGHT };
                    if (CheckCollisionPointRec(mouse, card_r)) {
                        drag.is_dragging = true;
                        drag.src_loc = (CardLocation){ LOCATION_TABLEAU, col, c };
                        drag.drag_offset = (Vector2){ mouse.x - card_r.x, mouse.y - card_r.y };
                        drag.drag_pos = mouse;
                        drag.dragged_count = p->count - c;
                        for (int k = 0; k < drag.dragged_count; k++) {
                            drag.dragged_cards[k] = p->cards[c + k];
                        }
                        break;
                    }
                }
                if (drag.is_dragging) break;
            }
        }

        // Drag update
        if (drag.is_dragging) {
            drag.drag_pos = mouse;

            if (IsMouseButtonReleased(MOUSE_BUTTON_LEFT)) {
                // Drop check on Foundations
                bool dropped = false;
                if (drag.dragged_count == 1) {
                    for (int f = 0; f < NUM_FOUNDATIONS; f++) {
                        Rectangle f_r = get_foundation_rect(f);
                        if (CheckCollisionPointRec(mouse, f_r)) {
                            if (klondike_move_to_foundation(&game, drag.src_loc, f)) {
                                dropped = true;
                                break;
                            }
                        }
                    }
                }

                // Drop check on Tableau
                if (!dropped) {
                    for (int col = 0; col < NUM_TABLEAU_COLS; col++) {
                        Rectangle col_r = get_tableau_col_rect(col);
                        col_r.height += 200; // extend catch area
                        if (CheckCollisionPointRec(mouse, col_r)) {
                            if (klondike_move_to_tableau(&game, drag.src_loc, col)) {
                                dropped = true;
                                break;
                            }
                        }
                    }
                }

                drag.is_dragging = false;
                drag.dragged_count = 0;
            }
        }

        // Render Frame
        BeginDrawing();
        ClearBackground(COLOR_BG);

        // Header Panel
        DrawRectangle(0, 0, SCREEN_WIDTH, 90, COLOR_PANEL);
        DrawLine(0, 90, SCREEN_WIDTH, 90, COLOR_BORDER);

        // Logo
        DrawRectangleRounded((Rectangle){ 32, 22, 44, 44 }, 0.25f, 4, COLOR_INDIGO);
        DrawText("KLONDIKE", 90, 24, 26, WHITE);
        DrawText("PRO", 230, 28, 18, COLOR_INDIGO_LIGHT);

        // Stats pill in header
        Rectangle pill_r = { 320, 20, 360, 50 };
        DrawRectangleRounded(pill_r, 0.5f, 16, (Color){ 15, 23, 42, 180 });
        DrawRectangleRoundedLines(pill_r, 0.5f, 16, 1, COLOR_BORDER);

        char score_buf[32], time_buf[32], moves_buf[32];
        snprintf(score_buf, sizeof(score_buf), "%d", game.score);
        snprintf(time_buf, sizeof(time_buf), "%02d:%02d", game.time_seconds / 60, game.time_seconds % 60);
        snprintf(moves_buf, sizeof(moves_buf), "%d", game.moves);

        DrawText("SCORE", 345, 28, 10, (Color){ 148, 163, 184, 255 });
        DrawText(score_buf, 345, 42, 18, WHITE);

        DrawLine(430, 26, 430, 64, COLOR_BORDER);
        DrawText("TIME", 460, 28, 10, (Color){ 148, 163, 184, 255 });
        DrawText(time_buf, 460, 42, 18, COLOR_INDIGO_LIGHT);

        DrawLine(550, 26, 550, 64, COLOR_BORDER);
        DrawText("MOVES", 580, 28, 10, (Color){ 148, 163, 184, 255 });
        DrawText(moves_buf, 580, 42, 18, WHITE);

        // Header Buttons: UNDO, NEW GAME, STATS
        Rectangle undo_btn = { 700, 26, 90, 38 };
        bool undo_hover = CheckCollisionPointRec(mouse, undo_btn);
        DrawRectangleRounded(undo_btn, 0.2f, 4, undo_hover ? (Color){ 51, 65, 85, 255 } : COLOR_BORDER);
        DrawText("UNDO", 724, 38, 14, (undo_get_stack_size() > 0) ? WHITE : (Color){ 100, 116, 139, 255 });

        if (undo_hover && IsMouseButtonPressed(MOUSE_BUTTON_LEFT)) {
            undo_pop_snapshot(&game);
        }

        Rectangle new_btn = { 805, 26, 110, 38 };
        bool new_hover = CheckCollisionPointRec(mouse, new_btn);
        DrawRectangleRounded(new_btn, 0.2f, 4, new_hover ? (Color){ 99, 102, 241, 255 } : COLOR_INDIGO);
        DrawText("NEW GAME", 820, 38, 14, WHITE);

        if (new_hover && IsMouseButtonPressed(MOUSE_BUTTON_LEFT)) {
            stats_record_game(&g_stats, &game);
            stats_save_to_file(&g_stats, "solitaire_stats.dat");
            klondike_init(&game, 1);
        }

        Rectangle stats_btn = { 928, 26, 70, 38 };
        bool stats_hover = CheckCollisionPointRec(mouse, stats_btn);
        DrawRectangleRounded(stats_btn, 0.2f, 4, stats_hover ? (Color){ 51, 65, 85, 255 } : COLOR_BORDER);
        DrawText("STATS", 940, 38, 14, WHITE);

        if (stats_hover && IsMouseButtonPressed(MOUSE_BUTTON_LEFT)) {
            show_stats_modal = !show_stats_modal;
        }

        // Draw Stock
        Rectangle stock_r = get_stock_rect();
        DrawRectangleRoundedLines(stock_r, CARD_CORNER_RADIUS, 8, 2, COLOR_BORDER);
        if (game.stock.count > 0) {
            draw_card(game.stock.cards[game.stock.count - 1], stock_r, false);
            char left_txt[16];
            snprintf(left_txt, sizeof(left_txt), "%d LEFT", game.stock.count);
            DrawText(left_txt, (int)stock_r.x + 24, (int)stock_r.y + CARD_HEIGHT + 6, 12, (Color){ 148, 163, 184, 255 });
        } else {
            DrawText("RECYCLE", (int)stock_r.x + 22, (int)stock_r.y + CARD_HEIGHT / 2 - 6, 12, COLOR_INDIGO_LIGHT);
        }

        // Draw Waste
        Rectangle waste_r = get_waste_rect();
        DrawRectangleRoundedLines(waste_r, CARD_CORNER_RADIUS, 8, 2, (Color){ 30, 41, 59, 120 });
        if (game.waste.count > 0 && !(drag.is_dragging && drag.src_loc.type == LOCATION_WASTE)) {
            draw_card(game.waste.cards[game.waste.count - 1], waste_r, false);
        }

        // Draw Foundations
        for (int f = 0; f < NUM_FOUNDATIONS; f++) {
            Rectangle f_r = get_foundation_rect(f);
            DrawRectangleRounded(f_r, CARD_CORNER_RADIUS, 8, (Color){ 30, 41, 59, 100 });
            DrawRectangleRoundedLines(f_r, CARD_CORNER_RADIUS, 8, 2, COLOR_BORDER);
            const char* syms[] = { "♥", "♦", "♣", "♠" };
            DrawText(syms[f], (int)f_r.x + CARD_WIDTH / 2 - 8, (int)f_r.y + CARD_HEIGHT / 2 - 12, 28, (Color){ 71, 85, 105, 200 });

            if (game.foundations[f].count > 0) {
                draw_card(game.foundations[f].cards[game.foundations[f].count - 1], f_r, false);
            }
        }

        // Draw Tableau Columns
        for (int col = 0; col < NUM_TABLEAU_COLS; col++) {
            Rectangle col_base = get_tableau_col_rect(col);
            DrawRectangleRoundedLines((Rectangle){ col_base.x, col_base.y, CARD_WIDTH, CARD_HEIGHT }, CARD_CORNER_RADIUS, 8, 1, (Color){ 51, 65, 85, 100 });

            CardPile* p = &game.tableau[col];
            for (int c = 0; c < p->count; c++) {
                if (drag.is_dragging && drag.src_loc.type == LOCATION_TABLEAU && drag.src_loc.pile_index == col && c >= drag.src_loc.card_index) {
                    continue; // Skip rendering dragged cards in tableau
                }
                float card_y = col_base.y + c * (p->cards[c].is_face_up ? 28 : 16);
                Rectangle card_r = { col_base.x, card_y, CARD_WIDTH, CARD_HEIGHT };
                draw_card(p->cards[c], card_r, false);
            }
        }

        // Draw Dragged Cards
        if (drag.is_dragging) {
            for (int k = 0; k < drag.dragged_count; k++) {
                Rectangle drag_r = { drag.drag_pos.x - drag.drag_offset.x, drag.drag_pos.y - drag.drag_offset.y + k * 28, CARD_WIDTH, CARD_HEIGHT };
                draw_card(drag.dragged_cards[k], drag_r, true);
            }
        }

        // Footer Stats Bar
        Rectangle footer_r = { 48, SCREEN_HEIGHT - 80, SCREEN_WIDTH - 96, 60 };
        DrawRectangleRounded(footer_r, 0.3f, 8, COLOR_PANEL);
        DrawRectangleRoundedLines(footer_r, 0.3f, 8, 1, COLOR_BORDER);

        float winrate = (g_stats.games_played > 0) ? ((float)g_stats.games_won / g_stats.games_played * 100.0f) : 0.0f;
        char wr_buf[32], wins_buf[32], streak_buf[32];
        snprintf(wr_buf, sizeof(wr_buf), "%.1f%%", winrate);
        snprintf(wins_buf, sizeof(wins_buf), "%d / %d", g_stats.games_won, g_stats.games_played);
        snprintf(streak_buf, sizeof(streak_buf), "%d", g_stats.current_streak);

        DrawText("WIN RATE", 72, SCREEN_HEIGHT - 72, 10, (Color){ 148, 163, 184, 255 });
        DrawText(wr_buf, 72, SCREEN_HEIGHT - 56, 18, WHITE);

        DrawText("TOTAL WINS", 220, SCREEN_HEIGHT - 72, 10, (Color){ 148, 163, 184, 255 });
        DrawText(wins_buf, 220, SCREEN_HEIGHT - 56, 18, COLOR_INDIGO_LIGHT);

        DrawText("STREAK", 380, SCREEN_HEIGHT - 72, 10, (Color){ 148, 163, 184, 255 });
        DrawText(streak_buf, 380, SCREEN_HEIGHT - 56, 18, (Color){ 52, 211, 153, 255 });

        // Win Banner
        if (game.is_won) {
            DrawRectangle(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, (Color){ 15, 23, 42, 220 });
            DrawText("VICTORY!", SCREEN_WIDTH / 2 - 120, SCREEN_HEIGHT / 2 - 60, 52, (Color){ 251, 191, 36, 255 });
            DrawText("Press NEW GAME to deal again", SCREEN_WIDTH / 2 - 140, SCREEN_HEIGHT / 2 + 10, 20, WHITE);
        }

        EndDrawing();
    }

    stats_save_to_file(&g_stats, "solitaire_stats.dat");
    undo_clear();
    CloseWindow();
}
#endif
