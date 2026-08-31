import React from 'react';
import { Suit } from '../types';

interface SuitIconProps {
  suit: Suit;
  className?: string;
  size?: number | string;
}

export const SuitIcon: React.FC<SuitIconProps> = ({ suit, className = '', size = 16 }) => {
  const isRed = suit === 'hearts' || suit === 'diamonds';
  const colorClass = isRed ? 'text-red-600' : 'text-slate-900';

  const props = {
    width: size,
    height: size,
    viewBox: '0 0 100 100',
    fill: 'currentColor',
    className: `inline-block shrink-0 ${colorClass} ${className}`,
    'aria-hidden': true,
  };

  switch (suit) {
    case 'hearts':
      return (
        <svg {...props}>
          {/* Classic Playing Card Heart */}
          <path d="M50 89 C46 84 10 54 10 32 C10 17 21 7 35 7 C43 7 47.5 11 50 16 C52.5 11 57 7 65 7 C79 7 90 17 90 32 C90 54 54 84 50 89 Z" />
        </svg>
      );

    case 'diamonds':
      return (
        <svg {...props}>
          {/* Classic Playing Card Diamond with subtle optical curve tension */}
          <path d="M50 6 C51 28 72 49 94 50 C72 51 51 72 50 94 C49 72 28 51 6 50 C28 49 49 28 50 6 Z" />
        </svg>
      );

    case 'clubs':
      return (
        <svg {...props}>
          {/* Classic Playing Card Trefoil Club */}
          <g>
            {/* Top Lobe */}
            <circle cx="50" cy="30" r="19" />
            {/* Left Lobe */}
            <circle cx="30" cy="54" r="19" />
            {/* Right Lobe */}
            <circle cx="70" cy="54" r="19" />
            {/* Central Joining Core */}
            <path d="M38 48 C44 44 56 44 62 48 C66 54 62 62 50 62 C38 62 34 54 38 48 Z" />
            {/* Flared Pedestal Base */}
            <path d="M46 54 C46 68 40 86 34 94 L66 94 C60 86 54 68 54 54 Z" />
          </g>
        </svg>
      );

    case 'spades':
    default:
      return (
        <svg {...props}>
          {/* Classic Bicycle-style Spade */}
          <path d="M50 7 C46 22 14 52 14 68 C14 79 23 87 34 87 C43 87 47.5 81 50 74 C49 82 43 90 34 94 L66 94 C57 90 51 82 50 74 C52.5 81 57 87 66 87 C77 87 86 79 86 68 C86 52 54 22 50 7 Z" />
        </svg>
      );
  }
};

