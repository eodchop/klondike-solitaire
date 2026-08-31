import React from 'react';
import { Rank, Suit } from '../types';
import { SuitIcon } from './SuitIcon';

interface CardPipsProps {
  rank: Rank;
  suit: Suit;
}

export const CardPips: React.FC<CardPipsProps> = ({ rank, suit }) => {
  const isRed = suit === 'hearts' || suit === 'diamonds';

  if (rank === 1) {
    // Ace
    if (suit === 'spades') {
      return (
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none p-2 sm:p-3">
          {/* Masterpiece Engraved Ace of Spades */}
          <div className="relative flex flex-col items-center justify-center">
            {/* Outer Acanthus Leaf Filigree & Radiant Starburst SVG */}
            <div className="relative w-16 h-20 sm:w-20 sm:h-24 flex items-center justify-center">
              {/* Radial Sunburst rays */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,0,0,0.06)_0%,transparent_70%)] pointer-events-none" />

              {/* Ornate Engraved Ace of Spades Vector Graphic */}
              <svg viewBox="0 0 100 120" className="w-full h-full text-slate-950 drop-shadow-md" fill="currentColor">
                {/* Background Filigree Acanthus Vines */}
                <g fill="none" stroke="#475569" strokeWidth="1.2" opacity="0.6">
                  {/* Left scroll vine */}
                  <path d="M50 70 C30 75 18 60 22 45 C25 32 38 35 38 45 C38 52 30 55 25 50" />
                  {/* Right scroll vine */}
                  <path d="M50 70 C70 75 82 60 78 45 C75 32 62 35 62 45 C62 52 70 55 75 50" />
                  {/* Top flourish */}
                  <path d="M50 15 C42 6 32 10 36 20" />
                  <path d="M50 15 C58 6 68 10 64 20" />
                </g>

                {/* Primary Masterpiece Spade Body */}
                <path d="M50 12 C45 30 14 62 14 80 C14 92 24 100 36 100 C45 100 49 94 50 86 C50 94 44 104 36 108 L64 108 C56 104 50 94 50 86 C51 94 55 100 64 100 C76 100 86 92 86 80 C86 62 55 30 50 12 Z" />

                {/* Internal Fine Line Engravings inside the Spade */}
                <g fill="none" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round">
                  {/* Center vertical spinal groove */}
                  <line x1="50" y1="28" x2="50" y2="78" strokeWidth="1.5" />
                  
                  {/* Left inner hatching */}
                  <path d="M46 38 C36 50 26 64 26 78 C26 84 30 88 36 88 C42 88 45 84 46 78" />
                  {/* Right inner hatching */}
                  <path d="M54 38 C64 50 74 64 74 78 C74 84 70 88 64 88 C58 88 55 84 54 78" />

                  {/* Central Engraved Diamond Rosette */}
                  <polygon points="50,48 56,56 50,64 44,56" fill="#ffffff" stroke="none" />
                </g>
              </svg>
            </div>

            {/* Vintage Engraver's Ribbon */}
            <div className="mt-1 flex items-center gap-1.5 opacity-80">
              <span className="h-px w-3.5 bg-slate-400" />
              <span className="text-[7.5px] font-serif font-black tracking-widest text-slate-800 uppercase">
                ACE OF SPADES
              </span>
              <span className="h-px w-3.5 bg-slate-400" />
            </div>
          </div>
        </div>
      );
    }

    // Other Aces (Hearts, Diamonds, Clubs)
    return (
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none p-3">
        <div className="relative flex flex-col items-center justify-center">
          {/* Subtle Royal Aura Glow */}
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center relative">
            <div className={`absolute inset-0 rounded-full opacity-15 ${isRed ? 'bg-red-500' : 'bg-slate-900'} blur-md`} />
            <SuitIcon suit={suit} size={54} className="drop-shadow-md scale-105" />
          </div>
          
          <div className="mt-0.5 flex items-center gap-1 opacity-60">
            <span className="h-px w-3 bg-slate-300" />
            <span className={`text-[7px] font-serif font-black tracking-widest uppercase ${isRed ? 'text-red-700' : 'text-slate-600'}`}>
              ACE
            </span>
            <span className="h-px w-3 bg-slate-300" />
          </div>
        </div>
      </div>
    );
  }

  // Pip coordinates layout for ranks 2 to 10
  const getPipPositions = (r: Rank): Array<{ top: string; left: string; rotate?: boolean }> => {
    switch (r) {
      case 2:
        return [
          { top: '22%', left: '50%' },
          { top: '78%', left: '50%', rotate: true },
        ];
      case 3:
        return [
          { top: '20%', left: '50%' },
          { top: '50%', left: '50%' },
          { top: '80%', left: '50%', rotate: true },
        ];
      case 4:
        return [
          { top: '22%', left: '30%' },
          { top: '22%', left: '70%' },
          { top: '78%', left: '30%', rotate: true },
          { top: '78%', left: '70%', rotate: true },
        ];
      case 5:
        return [
          { top: '22%', left: '30%' },
          { top: '22%', left: '70%' },
          { top: '50%', left: '50%' },
          { top: '78%', left: '30%', rotate: true },
          { top: '78%', left: '70%', rotate: true },
        ];
      case 6:
        return [
          { top: '22%', left: '30%' },
          { top: '22%', left: '70%' },
          { top: '50%', left: '30%' },
          { top: '50%', left: '70%' },
          { top: '78%', left: '30%', rotate: true },
          { top: '78%', left: '70%', rotate: true },
        ];
      case 7:
        return [
          { top: '20%', left: '30%' },
          { top: '20%', left: '70%' },
          { top: '35%', left: '50%' },
          { top: '50%', left: '30%' },
          { top: '50%', left: '70%' },
          { top: '80%', left: '30%', rotate: true },
          { top: '80%', left: '70%', rotate: true },
        ];
      case 8:
        return [
          { top: '20%', left: '30%' },
          { top: '20%', left: '70%' },
          { top: '35%', left: '50%' },
          { top: '50%', left: '30%' },
          { top: '50%', left: '70%' },
          { top: '65%', left: '50%', rotate: true },
          { top: '80%', left: '30%', rotate: true },
          { top: '80%', left: '70%', rotate: true },
        ];
      case 9:
        return [
          { top: '18%', left: '30%' },
          { top: '18%', left: '70%' },
          { top: '38%', left: '30%' },
          { top: '38%', left: '70%' },
          { top: '50%', left: '50%' },
          { top: '62%', left: '30%', rotate: true },
          { top: '62%', left: '70%', rotate: true },
          { top: '82%', left: '30%', rotate: true },
          { top: '82%', left: '70%', rotate: true },
        ];
      case 10:
        return [
          { top: '18%', left: '30%' },
          { top: '18%', left: '70%' },
          { top: '32%', left: '50%' },
          { top: '42%', left: '30%' },
          { top: '42%', left: '70%' },
          { top: '58%', left: '30%', rotate: true },
          { top: '58%', left: '70%', rotate: true },
          { top: '68%', left: '50%', rotate: true },
          { top: '82%', left: '30%', rotate: true },
          { top: '82%', left: '70%', rotate: true },
        ];
      default:
        return [];
    }
  };

  const positions = getPipPositions(rank);
  const pipSize = rank >= 7 ? 16 : 18;

  return (
    <div className="absolute inset-x-2 inset-y-2 pointer-events-none">
      {positions.map((pos, idx) => (
        <div
          key={idx}
          className="absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
          style={{
            top: pos.top,
            left: pos.left,
            transform: `translate(-50%, -50%) ${pos.rotate ? 'rotate(180deg)' : ''}`,
          }}
        >
          <SuitIcon suit={suit} size={pipSize} className="drop-shadow-xs" />
        </div>
      ))}
    </div>
  );
};
