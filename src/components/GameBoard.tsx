import React from 'react';
import { Card, CardBackStyle, CardLocation, GameState, HintAction, Suit } from '../types';
import { CardView } from './CardView';
import { CardBackArt } from './CardBackArt';
import { SuitIcon } from './SuitIcon';
import { RotateCw, Sparkles, Ban } from 'lucide-react';

interface GameBoardProps {
  gameState: GameState;
  cardBackStyle: CardBackStyle;
  largePrint?: boolean;
  hint: HintAction | null;
  onStockClick: () => void;
  onCardClick: (card: Card, location: CardLocation) => void;
  onCardDoubleClick: (card: Card, location: CardLocation) => void;
  onCardRightClick?: (card: Card, location: CardLocation) => void;
  onTableauColumnClick?: (colIndex: number) => void;
  onFoundationClick?: (fIndex: number) => void;
  onDragStartCard: (e: React.DragEvent, card: Card, location: CardLocation) => void;
  onDropOnTableau: (colIndex: number) => void;
  onDropOnFoundation: (foundationIndex: number) => void;
}

const FOUNDATION_SUITS: Suit[] = ['hearts', 'diamonds', 'clubs', 'spades'];

export const GameBoard: React.FC<GameBoardProps> = ({
  gameState,
  cardBackStyle,
  largePrint = false,
  hint,
  onStockClick,
  onCardClick,
  onCardDoubleClick,
  onCardRightClick,
  onTableauColumnClick,
  onFoundationClick,
  onDragStartCard,
  onDropOnTableau,
  onDropOnFoundation,
}) => {
  const { stock, waste, foundations, tableau, selectedCard, scoringMode, passesRemaining } = gameState;

  const isLocationHighlighted = (loc: CardLocation) => {
    if (!hint) return false;
    if (hint.source.type === loc.type) {
      if (loc.type === 'tableau' && hint.source.pileIndex === loc.pileIndex) return true;
      if (loc.type === 'waste') return true;
      if (loc.type === 'foundation' && hint.source.pileIndex === loc.pileIndex) return true;
      if (loc.type === 'stock') return true;
    }
    if (hint.destination.type === loc.type) {
      if (loc.type === 'tableau' && hint.destination.pileIndex === loc.pileIndex) return true;
      if (loc.type === 'foundation' && hint.destination.pileIndex === loc.pileIndex) return true;
    }
    return false;
  };

  const isCardSelected = (card: Card, loc: CardLocation) => {
    if (!selectedCard) return false;
    return selectedCard.card.id === card.id && selectedCard.location.type === loc.type && selectedCard.location.pileIndex === loc.pileIndex;
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const canRecycleStock = stock.length > 0 || (waste.length > 0 && passesRemaining > 0);

  return (
    <main className="flex-1 flex flex-col justify-start w-full min-h-[500px]">
      {/* Top Row: Stock, Waste, and 4 Foundations */}
      <div className="grid grid-cols-7 gap-2 sm:gap-4 md:gap-6 items-start mb-6 sm:mb-8">
        {/* Col 0: Stock Pile */}
        <div className="col-span-1 flex justify-center">
          <div
            id="stock-pile"
            onClick={canRecycleStock ? onStockClick : undefined}
            className={`w-24 sm:w-28 h-36 sm:h-40 rounded-xl border-2 border-dashed flex flex-col items-center justify-center relative select-none transition-all duration-200 ${
              !canRecycleStock
                ? 'border-slate-800 bg-slate-950/60 opacity-60 cursor-not-allowed'
                : isLocationHighlighted({ type: 'stock' })
                ? 'border-indigo-400 bg-indigo-950/40 ring-4 ring-indigo-500/30 cursor-pointer'
                : 'border-slate-700/80 hover:border-slate-500 bg-slate-900/40 hover:bg-slate-800/60 cursor-pointer'
            }`}
          >
            {stock.length > 0 ? (
              <>
                <div className="absolute inset-0">
                  <CardBackArt style={cardBackStyle} />
                </div>
                <div className="absolute bottom-2 flex flex-col items-center gap-0.5 z-20">
                  <span className="px-2 py-0.5 bg-slate-950/90 backdrop-blur rounded text-[10px] font-mono font-bold text-slate-200 border border-slate-700 shadow-md">
                    {stock.length} LEFT
                  </span>
                  {scoringMode === 'vegas' && passesRemaining < 99 && (
                    <span className="px-1.5 py-0.2 bg-amber-950/90 text-amber-300 rounded text-[8px] font-bold uppercase tracking-wider border border-amber-800/60 shadow">
                      {passesRemaining} PASS{passesRemaining !== 1 ? 'ES' : ''}
                    </span>
                  )}
                </div>
              </>
            ) : canRecycleStock ? (
              <div className="flex flex-col items-center gap-1.5 text-slate-400 hover:text-slate-200">
                <RotateCw className="w-6 h-6 animate-pulse text-indigo-400" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300">Recycle</span>
                {scoringMode === 'vegas' && passesRemaining < 99 && (
                  <span className="text-[9px] text-amber-400 font-mono">
                    {passesRemaining} left
                  </span>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center gap-1 text-slate-600">
                <Ban className="w-5 h-5 text-slate-600" />
                <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500">No Passes</span>
              </div>
            )}
          </div>
        </div>

        {/* Col 1: Waste Pile */}
        <div className="col-span-1 flex justify-center">
          <div
            id="waste-pile"
            className="w-24 sm:w-28 h-36 sm:h-40 rounded-xl border-2 border-dashed border-slate-800 flex items-center justify-center relative bg-slate-900/30"
          >
            {waste.length > 0 ? (
              <div className="relative w-full h-full flex items-center justify-center">
                {waste.slice(-3).map((card, idx, arr) => {
                  const isTop = idx === arr.length - 1;
                  const offset = (idx - (arr.length - 1)) * 16;
                  const loc: CardLocation = { type: 'waste', cardIndex: waste.length - (arr.length - idx) };
                  return (
                    <div
                      key={card.id}
                      className="absolute"
                      style={{
                        transform: `translateX(${offset}px)`,
                        zIndex: idx,
                      }}
                    >
                      <CardView
                        card={card}
                        location={loc}
                        isDraggable={isTop}
                        isHighlighted={isTop && isLocationHighlighted({ type: 'waste' })}
                        isSelected={isTop && isCardSelected(card, loc)}
                        largePrint={largePrint}
                        cardBackStyle={cardBackStyle}
                        onCardClick={isTop ? onCardClick : undefined}
                        onCardDoubleClick={isTop ? onCardDoubleClick : undefined}
                        onCardRightClick={isTop ? onCardRightClick : undefined}
                        onDragStartCard={isTop ? onDragStartCard : undefined}
                      />
                    </div>
                  );
                })}
              </div>
            ) : (
              <span className="text-slate-600 text-xs font-mono select-none">Empty</span>
            )}
          </div>
        </div>

        {/* Col 2: Spacer */}
        <div className="col-span-1 hidden md:block"></div>

        {/* Col 3-6: 4 Foundations */}
        <div className="col-span-5 md:col-span-4 flex justify-end gap-2 sm:gap-4 md:gap-6">
          {foundations.map((pile, fIdx) => {
            const topCard = pile.length > 0 ? pile[pile.length - 1] : null;
            const loc: CardLocation = { type: 'foundation', pileIndex: fIdx };
            const isHighlight = isLocationHighlighted(loc);
            const foundationSuit = FOUNDATION_SUITS[fIdx];
            return (
              <div
                key={`foundation-${fIdx}`}
                id={`foundation-pile-${fIdx}`}
                onDragOver={handleDragOver}
                onDrop={() => onDropOnFoundation(fIdx)}
                onClick={() => onFoundationClick && onFoundationClick(fIdx)}
                className={`w-24 sm:w-28 h-36 sm:h-40 rounded-xl border-2 border-dashed flex items-center justify-center relative cursor-pointer transition-all duration-200 ${
                  isHighlight
                    ? 'border-indigo-400 bg-indigo-950/40 ring-4 ring-indigo-500/30'
                    : 'border-slate-700/80 hover:border-slate-500 bg-slate-900/40'
                }`}
              >
                {topCard ? (
                  <CardView
                    card={topCard}
                    location={loc}
                    isDraggable={true}
                    isHighlighted={isHighlight}
                    isSelected={isCardSelected(topCard, loc)}
                    largePrint={largePrint}
                    cardBackStyle={cardBackStyle}
                    onCardClick={onCardClick}
                    onCardDoubleClick={onCardDoubleClick}
                    onCardRightClick={onCardRightClick}
                    onDragStartCard={onDragStartCard}
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center select-none pointer-events-none opacity-30">
                    <SuitIcon suit={foundationSuit} size={largePrint ? 36 : 30} className="text-slate-400" />
                    <span className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-widest">
                      Ace
                    </span>
                  </div>
                )}
                {pile.length === 13 && (
                  <div className="absolute top-1.5 right-1.5 text-amber-400 z-30 animate-pulse">
                    <Sparkles className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Tableau (7 Columns) */}
      <div className="grid grid-cols-7 gap-2 sm:gap-4 md:gap-6 flex-1 min-h-[420px]">
        {tableau.map((col, colIdx) => {
          const isHighlight = isLocationHighlighted({ type: 'tableau', pileIndex: colIdx });
          return (
            <div
              key={`tableau-col-${colIdx}`}
              id={`tableau-column-${colIdx}`}
              onDragOver={handleDragOver}
              onDrop={() => onDropOnTableau(colIdx)}
              onClick={() => onTableauColumnClick && onTableauColumnClick(colIdx)}
              className={`min-h-[420px] rounded-xl flex flex-col items-center relative cursor-pointer transition-colors ${
                col.length === 0
                  ? isHighlight
                    ? 'border-2 border-dashed border-indigo-400 bg-indigo-950/30 ring-4 ring-indigo-500/30'
                    : 'border-2 border-dashed border-slate-700/60 bg-slate-900/20 hover:border-slate-500'
                  : ''
              }`}
            >
              {col.length === 0 ? (
                <div className="w-24 sm:w-28 h-36 sm:h-40 flex flex-col items-center justify-center text-slate-500 select-none pointer-events-none opacity-30">
                  <span className="text-2xl font-serif font-black">K</span>
                  <span className="text-[9px] uppercase tracking-widest font-semibold mt-0.5">King</span>
                </div>
              ) : (
                <div className="relative w-24 sm:w-28 flex flex-col">
                  {col.map((card, cardIdx) => {
                    // Spacing: face-down cards overlap tighter (20px), face-up cards have 34px reveal
                    const topOffset = col
                      .slice(0, cardIdx)
                      .reduce((acc, c) => acc + (c.isFaceUp ? 34 : 20), 0);
                    const loc: CardLocation = {
                      type: 'tableau',
                      pileIndex: colIdx,
                      cardIndex: cardIdx,
                    };
                    const isHighlighted = isLocationHighlighted(loc);

                    return (
                      <div
                        key={card.id}
                        className="absolute w-full"
                        style={{
                          top: `${topOffset}px`,
                          zIndex: cardIdx + 1,
                        }}
                      >
                        <CardView
                          card={card}
                          location={loc}
                          isDraggable={card.isFaceUp}
                          isHighlighted={isHighlighted}
                          isSelected={isCardSelected(card, loc)}
                          largePrint={largePrint}
                          cardBackStyle={cardBackStyle}
                          onCardClick={onCardClick}
                          onCardDoubleClick={card.isFaceUp ? onCardDoubleClick : undefined}
                          onCardRightClick={card.isFaceUp ? onCardRightClick : undefined}
                          onDragStartCard={onDragStartCard}
                        />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </main>
  );
};
