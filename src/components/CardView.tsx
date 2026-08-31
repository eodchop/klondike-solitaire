import React from 'react';
import { Card, CardBackStyle, CardLocation } from '../types';
import { getRankLabel, getSuitColor } from '../utils/deck';
import { SuitIcon } from './SuitIcon';
import { CardPips } from './CardPips';
import { CourtCardArt } from './CourtCardArt';
import { CardBackArt } from './CardBackArt';

interface CardViewProps {
  card: Card;
  location: CardLocation;
  isDraggable?: boolean;
  isHighlighted?: boolean;
  isSelected?: boolean;
  largePrint?: boolean;
  cardBackStyle?: CardBackStyle;
  onCardClick?: (card: Card, location: CardLocation) => void;
  onCardDoubleClick?: (card: Card, location: CardLocation) => void;
  onCardRightClick?: (card: Card, location: CardLocation) => void;
  onDragStartCard?: (e: React.DragEvent, card: Card, location: CardLocation) => void;
  customStyle?: React.CSSProperties;
  className?: string;
}

export const CardView: React.FC<CardViewProps> = ({
  card,
  location,
  isDraggable = true,
  isHighlighted = false,
  isSelected = false,
  largePrint = false,
  cardBackStyle = 'royal_gold',
  onCardClick,
  onCardDoubleClick,
  onCardRightClick,
  onDragStartCard,
  customStyle,
  className = '',
}) => {
  const isRed = getSuitColor(card.suit) === 'red';
  const rankLabel = getRankLabel(card.rank);

  const handleDragStart = (e: React.DragEvent) => {
    if (!card.isFaceUp || !isDraggable) {
      e.preventDefault();
      return;
    }
    if (onDragStartCard) {
      onDragStartCard(e, card, location);
    }
  };

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onCardClick) {
      onCardClick(card, location);
    }
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onCardDoubleClick) {
      onCardDoubleClick(card, location);
    }
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onCardRightClick && card.isFaceUp) {
      onCardRightClick(card, location);
    }
  };

  // Face-down card
  if (!card.isFaceUp) {
    return (
      <div
        id={`card-back-${card.id}`}
        onClick={handleClick}
        onContextMenu={handleContextMenu}
        style={customStyle}
        className={`w-24 sm:w-28 h-36 sm:h-40 rounded-xl shadow-[0_3px_10px_rgba(0,0,0,0.25)] relative cursor-pointer select-none transition-all duration-150 hover:-translate-y-0.5 hover:shadow-[0_6px_16px_rgba(0,0,0,0.35)] ${className}`}
      >
        <CardBackArt style={cardBackStyle} />
      </div>
    );
  }

  // Face-up card
  return (
    <div
      id={`card-${card.id}`}
      draggable={isDraggable}
      onDragStart={handleDragStart}
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
      onContextMenu={handleContextMenu}
      style={customStyle}
      className={`w-24 sm:w-28 h-36 sm:h-40 bg-white text-slate-900 rounded-xl border relative select-none cursor-grab active:cursor-grabbing transition-all duration-150 group overflow-hidden ${
        isSelected
          ? 'ring-4 ring-amber-400 border-amber-500 scale-[1.04] z-30 shadow-[0_0_24px_rgba(245,158,11,0.7)]'
          : isHighlighted
          ? 'ring-4 ring-indigo-500 border-indigo-400 scale-[1.03] z-30 shadow-[0_0_24px_rgba(99,102,241,0.6)] animate-pulse'
          : 'border-slate-300 shadow-[0_2px_8px_rgba(0,0,0,0.16),0_1px_2px_rgba(0,0,0,0.10)] hover:shadow-[0_8px_20px_rgba(0,0,0,0.24)] hover:-translate-y-0.5 hover:border-slate-400'
      } ${className}`}
    >
      {/* Top Left Corner Index */}
      <div className="absolute top-1.5 left-1.5 sm:top-2 sm:left-2 flex flex-col items-center leading-none pointer-events-none z-10 select-none">
        <span
          className={`font-black font-serif select-none ${
            card.rank === 10 ? 'tracking-tighter' : 'tracking-tight'
          } ${
            largePrint ? 'text-base sm:text-xl font-extrabold' : 'text-sm sm:text-base'
          } ${isRed ? 'text-red-600' : 'text-slate-950'}`}
        >
          {rankLabel}
        </span>
        <SuitIcon suit={card.suit} size={largePrint ? 16 : 13} className="mt-0.5" />
      </div>

      {/* Card Center Area: Court Art for J/Q/K, CardPips for Ace & 2-10 */}
      {card.rank >= 11 ? (
        <CourtCardArt rank={card.rank} suit={card.suit} />
      ) : (
        <CardPips rank={card.rank} suit={card.suit} />
      )}

      {/* Bottom Right Corner Index (Inverted) */}
      <div className="absolute bottom-1.5 right-1.5 sm:bottom-2 sm:right-2 flex flex-col items-center leading-none rotate-180 pointer-events-none z-10 select-none">
        <span
          className={`font-black font-serif select-none ${
            card.rank === 10 ? 'tracking-tighter' : 'tracking-tight'
          } ${
            largePrint ? 'text-base sm:text-xl font-extrabold' : 'text-sm sm:text-base'
          } ${isRed ? 'text-red-600' : 'text-slate-950'}`}
        >
          {rankLabel}
        </span>
        <SuitIcon suit={card.suit} size={largePrint ? 16 : 13} className="mt-0.5" />
      </div>

      {/* Subtle Inner Tactile Cardstock Border Keyline */}
      <div className="absolute inset-1 rounded-[10px] pointer-events-none border border-slate-200/50" />
      <div className="absolute inset-0 rounded-xl pointer-events-none ring-1 ring-inset ring-black/5" />
    </div>
  );
};
