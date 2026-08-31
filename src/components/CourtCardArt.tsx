import React from 'react';
import { Rank, Suit } from '../types';
import { SuitIcon } from './SuitIcon';

interface CourtCardArtProps {
  rank: Rank; // 11 (Jack), 12 (Queen), 13 (King)
  suit: Suit;
}

export const CourtCardArt: React.FC<CourtCardArtProps> = ({ rank, suit }) => {
  const isRed = suit === 'hearts' || suit === 'diamonds';

  // Primary suit accents for court attire
  const primaryColor = isRed ? '#dc2626' : '#2563eb';
  const secondaryColor = isRed ? '#991b1b' : '#1e3a8a';
  const tertiaryColor = isRed ? '#3b82f6' : '#dc2626';

  const renderFigureIllustration = () => {
    if (rank === 13) {
      // KING: Regal crown, beard, ermine mantle, royal sword/sceptre, gold chain
      return (
        <svg viewBox="0 0 100 80" className="w-full h-full drop-shadow-sm select-none">
          {/* Decorative halo/arch in background */}
          <path d="M15 80 C15 35 85 35 85 80 Z" fill="#fef3c7" opacity="0.4" />
          
          {/* Royal Ermine Cloak Mantle */}
          <path d="M12 80 L22 45 L32 40 L68 40 L78 45 L88 80 Z" fill="#1e293b" />
          {/* Ermine Collar & Fur Trim */}
          <path d="M22 45 C30 50 42 52 50 52 C58 52 70 50 78 45 L74 62 C65 65 58 66 50 66 C42 66 35 65 26 62 Z" fill="#f8fafc" stroke="#334155" strokeWidth="1" />
          {/* Ermine Spots */}
          <circle cx="34" cy="54" r="1.2" fill="#0f172a" />
          <circle cx="50" cy="58" r="1.2" fill="#0f172a" />
          <circle cx="66" cy="54" r="1.2" fill="#0f172a" />

          {/* Royal Embroidered Doublet Tunic */}
          <path d="M36 62 L32 80 L68 80 L64 62 Z" fill={primaryColor} />
          <path d="M46 62 L44 80 L56 80 L54 62 Z" fill="#f59e0b" />
          {/* Gold filigree crosshatch on chest */}
          <line x1="38" y1="66" x2="62" y2="76" stroke="#fbbf24" strokeWidth="0.8" opacity="0.8" />
          <line x1="62" y1="66" x2="38" y2="76" stroke="#fbbf24" strokeWidth="0.8" opacity="0.8" />

          {/* King Head & Neck */}
          <rect x="42" y="32" width="16" height="14" fill="#fed7aa" rx="2" />
          {/* Head & Face */}
          <ellipse cx="50" cy="28" rx="13" ry="14" fill="#fed7aa" />
          
          {/* Flowing Royal Hair & Majestic Beard */}
          <path d="M36 24 C34 32 34 44 38 48 C42 52 58 52 62 48 C66 44 66 32 64 24 Z" fill="#d97706" />
          <ellipse cx="50" cy="27" rx="10" ry="10" fill="#fed7aa" />
          
          {/* Face Features: Eyes, Nose, Royal Mustache */}
          <circle cx="45" cy="25" r="1.2" fill="#1e293b" />
          <circle cx="55" cy="25" r="1.2" fill="#1e293b" />
          <path d="M50 25 L49 29 L52 29" stroke="#9a3412" strokeWidth="1" fill="none" strokeLinecap="round" />
          {/* Mustache */}
          <path d="M42 32 C46 30 49 33 50 33 C51 33 54 30 58 32 C56 36 52 35 50 35 C48 35 44 36 42 32 Z" fill="#b45309" />
          {/* Beard Point */}
          <polygon points="46,36 54,36 50,43" fill="#b45309" />

          {/* 24K Sovereign Gold Crown */}
          <path d="M35 18 L65 18 L63 8 L56 13 L50 4 L44 13 L37 8 Z" fill="#f59e0b" stroke="#b45309" strokeWidth="1" />
          <rect x="35" y="16" width="30" height="3" fill="#d97706" rx="0.5" />
          {/* Crown Jewels (Ruby & Sapphire) */}
          <circle cx="50" cy="4.5" r="2" fill="#ef4444" stroke="#7f1d1d" strokeWidth="0.5" />
          <circle cx="37" cy="8.5" r="1.5" fill="#3b82f6" stroke="#1e3a8a" strokeWidth="0.5" />
          <circle cx="63" cy="8.5" r="1.5" fill="#3b82f6" stroke="#1e3a8a" strokeWidth="0.5" />
          <circle cx="42" cy="17.5" r="1" fill="#ef4444" />
          <circle cx="50" cy="17.5" r="1" fill="#f8fafc" />
          <circle cx="58" cy="17.5" r="1" fill="#3b82f6" />

          {/* King's Sword of State or Royal Sceptre (Held on right side) */}
          <g transform="translate(68, 30) rotate(-15)">
            <rect x="0" y="0" width="3.5" height="42" fill="#e2e8f0" stroke="#475569" strokeWidth="0.8" />
            <polygon points="0,0 3.5,0 1.75,-5" fill="#e2e8f0" stroke="#475569" strokeWidth="0.8" />
            <rect x="-4" y="24" width="11.5" height="2.5" fill="#f59e0b" stroke="#b45309" strokeWidth="0.5" />
            <rect x="0.5" y="26.5" width="2.5" height="8" fill="#d97706" />
            <circle cx="1.75" cy="36" r="2.5" fill="#f59e0b" stroke="#b45309" strokeWidth="0.5" />
          </g>

          {/* Regal Hand Holding Sword */}
          <ellipse cx="73" cy="56" rx="4" ry="3.5" fill="#fed7aa" stroke="#c2410c" strokeWidth="0.8" />
        </svg>
      );
    }

    if (rank === 12) {
      // QUEEN: Diadem crown, pearl necklace, flowing veil, holding royal flower / sceptre
      return (
        <svg viewBox="0 0 100 80" className="w-full h-full drop-shadow-sm select-none">
          {/* Decorative backdrop arch */}
          <path d="M16 80 C16 36 84 36 84 80 Z" fill="#fdf2f8" opacity="0.5" />

          {/* Royal Flowing Veil / Mantle */}
          <path d="M28 20 C22 36 14 60 14 80 L86 80 C86 60 78 36 72 20 Z" fill="#0f172a" />
          <path d="M30 24 C26 38 20 62 18 80 L82 80 C80 62 74 38 70 24 Z" fill={secondaryColor} opacity="0.9" />

          {/* Queen Gown Bodice */}
          <path d="M32 54 L28 80 L72 80 L68 54 Z" fill={primaryColor} />
          {/* Damask / Lace Corset Inset */}
          <path d="M42 54 L38 80 L62 80 L58 54 Z" fill="#fef3c7" stroke="#f59e0b" strokeWidth="0.8" />
          <line x1="42" y1="60" x2="58" y2="74" stroke="#d97706" strokeWidth="0.6" />
          <line x1="58" y1="60" x2="42" y2="74" stroke="#d97706" strokeWidth="0.6" />

          {/* Queen Graceful Head & Neck */}
          <rect x="43" y="34" width="14" height="14" fill="#fed7aa" rx="2" />
          {/* Royal Pearl Necklace */}
          <path d="M43 45 C47 49 53 49 57 45" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="0.1 3" fill="none" />

          {/* Hair Curls */}
          <path d="M34 26 C32 38 34 46 38 48 C42 46 44 38 44 28 Z" fill="#78350f" />
          <path d="M66 26 C68 38 66 46 62 48 C58 46 56 38 56 28 Z" fill="#78350f" />
          
          {/* Head & Face */}
          <ellipse cx="50" cy="28" rx="11" ry="12" fill="#fed7aa" />
          
          {/* Queen Facial Features: Soft eyes, blushing cheeks, ruby lips */}
          <circle cx="46" cy="26" r="1.1" fill="#1e293b" />
          <circle cx="54" cy="26" r="1.1" fill="#1e293b" />
          <circle cx="44" cy="29" r="2" fill="#f43f5e" opacity="0.3" />
          <circle cx="56" cy="29" r="2" fill="#f43f5e" opacity="0.3" />
          <path d="M50 26 L49.5 29 L51.5 29" stroke="#9a3412" strokeWidth="0.8" fill="none" />
          {/* Ruby Lips */}
          <path d="M47 33 Q50 35 53 33" stroke="#e11d48" strokeWidth="1.2" strokeLinecap="round" fill="none" />

          {/* Royal Queen Tiara / Crown */}
          <path d="M37 17 L63 17 C62 9 58 5 50 4 C42 5 38 9 37 17 Z" fill="#f59e0b" stroke="#b45309" strokeWidth="0.8" />
          <rect x="37" y="15" width="26" height="3" fill="#d97706" rx="0.5" />
          {/* Tiara Jewels */}
          <circle cx="50" cy="7" r="1.8" fill="#ec4899" stroke="#831843" strokeWidth="0.4" />
          <circle cx="43" cy="11" r="1.3" fill="#3b82f6" />
          <circle cx="57" cy="11" r="1.3" fill="#3b82f6" />

          {/* Queen's Tudor Rose or Sceptre in Hand */}
          <g transform="translate(24, 48)">
            {/* Flower Stem */}
            <path d="M10 28 C9 20 6 12 4 4" stroke="#16a34a" strokeWidth="1.5" fill="none" strokeLinecap="round" />
            <ellipse cx="6" cy="16" rx="3" ry="1.5" fill="#22c55e" transform="rotate(-30 6 16)" />
            {/* Tudor Rose Bloom */}
            <circle cx="4" cy="4" r="5" fill="#f43f5e" stroke="#9f1239" strokeWidth="0.8" />
            <circle cx="4" cy="4" r="2.2" fill="#facc15" />
          </g>

          {/* Elegant Hand */}
          <ellipse cx="32" cy="66" rx="3.5" ry="3" fill="#fed7aa" stroke="#c2410c" strokeWidth="0.6" />
        </svg>
      );
    }

    // JACK (Rank 11): Feathered beret cap, young knight profile, high collar, halberd polearm
    return (
      <svg viewBox="0 0 100 80" className="w-full h-full drop-shadow-sm select-none">
        {/* Background Arch */}
        <path d="M16 80 C16 38 84 38 84 80 Z" fill="#eff6ff" opacity="0.5" />

        {/* Knight Armor Mantle / Heraldic Tabard */}
        <path d="M16 80 L24 48 L34 42 L66 42 L76 48 L84 80 Z" fill="#1e293b" />
        
        {/* Striped / Quartered Heraldic Tunic */}
        <path d="M34 52 L28 80 L72 80 L66 52 Z" fill={primaryColor} />
        {/* Heraldic Diagonal Chevrons */}
        <path d="M34 52 L50 72 L66 52 L50 56 Z" fill="#f59e0b" />
        <path d="M32 68 L50 84 L68 68 L50 72 Z" fill="#fbbf24" />

        {/* High Renaissance Stiff Collar / Gorget */}
        <path d="M36 44 C42 49 58 49 64 44 L60 54 C54 57 46 57 40 54 Z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="0.8" />

        {/* Young Jack Head & Neck */}
        <rect x="43" y="32" width="14" height="14" fill="#fed7aa" rx="2" />
        
        {/* Curled Renaissance Locks */}
        <path d="M36 24 C32 34 32 46 36 50 C40 46 42 36 42 26 Z" fill="#b45309" />
        <path d="M64 24 C68 34 68 46 64 50 C60 46 58 36 58 26 Z" fill="#b45309" />
        
        {/* Head & Face */}
        <ellipse cx="50" cy="27" rx="11" ry="12" fill="#fed7aa" />
        
        {/* Facial Features: Alert eyes, determined mouth */}
        <circle cx="46" cy="25" r="1.2" fill="#1e293b" />
        <circle cx="54" cy="25" r="1.2" fill="#1e293b" />
        <path d="M50 25 L49 28 L51.5 28" stroke="#9a3412" strokeWidth="0.9" fill="none" />
        <path d="M47 32 L53 32" stroke="#991b1b" strokeWidth="1.2" strokeLinecap="round" />

        {/* Jaunty Renaissance Beret / Cap */}
        <path d="M33 20 C32 12 40 8 50 8 C62 8 70 12 67 20 Z" fill={tertiaryColor} stroke="#0f172a" strokeWidth="0.8" />
        <rect x="34" y="18" width="32" height="3" fill="#f59e0b" rx="1" />
        {/* Feather Quill Plume */}
        <path d="M34 18 C28 8 26 2 22 0 C24 6 28 14 36 18 Z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="0.5" />
        <path d="M35 18 C30 10 28 5 24 2" stroke="#ef4444" strokeWidth="0.8" fill="none" />

        {/* Halberd / Battle Staff Spearhead (Held on right side) */}
        <g transform="translate(74, 15)">
          <rect x="0" y="0" width="3" height="60" fill="#78350f" />
          {/* Halberd Axe Blade & Spike */}
          <polygon points="1.5,-8 -4,6 7,6" fill="#cbd5e1" stroke="#475569" strokeWidth="0.8" />
          <path d="M4 6 C10 6 12 14 8 18 L3 12 Z" fill="#94a3b8" stroke="#475569" strokeWidth="0.6" />
        </g>

        {/* Arm / Gauntlet */}
        <ellipse cx="72" cy="56" rx="4" ry="3.5" fill="#fed7aa" stroke="#c2410c" strokeWidth="0.8" />
      </svg>
    );
  };

  const getRankLetter = () => {
    switch (rank) {
      case 11: return 'J';
      case 12: return 'Q';
      case 13: return 'K';
      default: return '';
    }
  };

  const getRankTitle = () => {
    switch (rank) {
      case 11: return 'JACK';
      case 12: return 'QUEEN';
      case 13: return 'KING';
      default: return '';
    }
  };

  return (
    <div className="absolute inset-x-3.5 inset-y-2.5 sm:inset-x-4 sm:inset-y-3 rounded-lg border border-amber-600/50 bg-[#fffdfa] shadow-inner flex flex-col justify-between overflow-hidden pointer-events-none">
      {/* Outer Ornate Guilloché Border Line */}
      <div className="absolute inset-0.5 rounded border border-amber-500/30 pointer-events-none" />
      
      {/* Corner Filigree Flourishes */}
      <div className="absolute top-1 left-1 w-1.5 h-1.5 rotate-45 bg-amber-500/40" />
      <div className="absolute top-1 right-1 w-1.5 h-1.5 rotate-45 bg-amber-500/40" />
      <div className="absolute bottom-1 left-1 w-1.5 h-1.5 rotate-45 bg-amber-500/40" />
      <div className="absolute bottom-1 right-1 w-1.5 h-1.5 rotate-45 bg-amber-500/40" />

      {/* Top Half Court Illustration */}
      <div className="flex-1 relative flex flex-col items-center justify-center p-0.5 overflow-hidden">
        {/* Subtle Radial Warm Glow */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,#fef3c7_0%,transparent_75%)] opacity-60" />

        <div className="relative z-10 w-full h-full flex items-center justify-center">
          {renderFigureIllustration()}
        </div>

        {/* Floating Mini Rank + Suit Watermark */}
        <div className="absolute top-1 right-1.5 z-20 flex items-center gap-0.5 opacity-90">
          <span className={`text-[10px] font-serif font-black ${isRed ? 'text-red-700' : 'text-slate-950'}`}>
            {getRankLetter()}
          </span>
          <SuitIcon suit={suit} size={10} />
        </div>
      </div>

      {/* Symmetrical Center Ornamental Divider Ribbon with Royal Medallion */}
      <div className="relative h-2 w-full bg-gradient-to-r from-amber-600 via-amber-400 to-amber-600 flex items-center justify-center shadow-xs border-y border-amber-700/40 z-20">
        <div className="px-2 py-0.2 bg-slate-900 border border-amber-400 rounded-full flex items-center gap-1 shadow-sm">
          <span className="text-[6px] font-mono font-black tracking-wider text-amber-300 uppercase leading-none">
            {getRankTitle()}
          </span>
        </div>
      </div>

      {/* Inverted Bottom Half (Reversible Playing Card Symmetrical Portrait) */}
      <div className="flex-1 relative flex flex-col items-center justify-center p-0.5 rotate-180 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,#fef3c7_0%,transparent_75%)] opacity-60" />

        <div className="relative z-10 w-full h-full flex items-center justify-center">
          {renderFigureIllustration()}
        </div>

        <div className="absolute top-1 right-1.5 z-20 flex items-center gap-0.5 opacity-90">
          <span className={`text-[10px] font-serif font-black ${isRed ? 'text-red-700' : 'text-slate-950'}`}>
            {getRankLetter()}
          </span>
          <SuitIcon suit={suit} size={10} />
        </div>
      </div>
    </div>
  );
};
