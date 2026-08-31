import React from 'react';
import { CardBackStyle, DeckDefinition } from '../types';

export const DECK_DEFINITIONS: DeckDefinition[] = [
  {
    id: 'royal_gold',
    name: 'Royal Indigo & Gold',
    subtitle: 'Regal Filigree & 24K Medallion',
    description: 'Deep royal indigo with intricate guilloché radial pattern, double gold foil keylines, and an ornate central medallion.',
    category: 'Luxury',
    accentColor: '#f59e0b',
    badgeBg: 'bg-amber-950/80 text-amber-300 border-amber-500/40',
  },
  {
    id: 'classic_blue',
    name: 'Bicycle Rider Sapphire',
    subtitle: 'Vintage Casino Diamond Lattice',
    description: 'Authentic casino-grade sapphire blue with traditional micro-diamond crosshatch and dual-wheel crest.',
    category: 'Classic',
    accentColor: '#3b82f6',
    badgeBg: 'bg-blue-950/80 text-blue-300 border-blue-500/40',
  },
  {
    id: 'classic_red',
    name: 'Bicycle Heritage Crimson',
    subtitle: 'Timeless Red Crosshatch & Rosettes',
    description: 'Iconic playing card crimson with delicate floral rosette roundels and crisp white border lines.',
    category: 'Classic',
    accentColor: '#ef4444',
    badgeBg: 'bg-rose-950/80 text-rose-300 border-rose-500/40',
  },
  {
    id: 'forest_gem',
    name: 'Celtic Emerald Sovereign',
    subtitle: 'Deep Forest & Sovereign Gem',
    description: 'Lush evergreen background with Celtic knotwork lattice, diamond gem centerpiece, and gold frame.',
    category: 'Luxury',
    accentColor: '#10b981',
    badgeBg: 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40',
  },
  {
    id: 'dark_crest',
    name: 'Obsidian Carbon & Platinum',
    subtitle: 'Stealth Weave & Polished Silver',
    description: 'Matte dark carbon fiber weave with brushed titanium keylines and an executive obsidian monogram crest.',
    category: 'Luxury',
    accentColor: '#94a3b8',
    badgeBg: 'bg-slate-900 text-slate-300 border-slate-600/40',
  },
  {
    id: 'cyber_neon',
    name: 'Cyberpunk Synthwave',
    subtitle: 'Retro Laser Grid & Holo Circuit',
    description: 'Vibrant 80s outrun dark magenta and violet with glowing neon vector lines and holographic cyan diamond glyphs.',
    category: 'Fantasy & Sci-Fi',
    accentColor: '#ec4899',
    badgeBg: 'bg-fuchsia-950/80 text-fuchsia-300 border-fuchsia-500/40',
  },
  {
    id: 'vintage_botanical',
    name: 'Victorian Botanical Rose',
    subtitle: 'Hand-drawn Vines & Copper Filigree',
    description: 'Warm antique parchment ivory and burgundy rose with intricate botanical vine filigree and vintage floral seals.',
    category: 'Art & Heritage',
    accentColor: '#f43f5e',
    badgeBg: 'bg-pink-950/80 text-pink-300 border-pink-500/40',
  },
  {
    id: 'cosmic_galaxy',
    name: 'Celestial Astral Nebula',
    subtitle: 'Midnight Stardust & Zodiac Star',
    description: 'Deep cosmic space with swirling interstellar stardust particles, constellation lines, and gold astral compass star.',
    category: 'Fantasy & Sci-Fi',
    accentColor: '#8b5cf6',
    badgeBg: 'bg-purple-950/80 text-purple-300 border-purple-500/40',
  },
  {
    id: 'dragon_gold',
    name: 'Imperial Dynasty Dragon',
    subtitle: 'Cinnabar Lacquer & Golden Scales',
    description: 'Rich oriental cinnabar crimson with interlocking golden dragon scales and an imperial sovereign seal.',
    category: 'Art & Heritage',
    accentColor: '#eab308',
    badgeBg: 'bg-red-950/80 text-amber-300 border-amber-500/40',
  },
  {
    id: 'nordic_frost',
    name: 'Glacial Runic Frost',
    subtitle: 'Arctic Ice Crystal & Silver Knot',
    description: 'Glacial arctic cyan and frosty deep ocean blue with geometric ice snowflake geometry and frosted silver runes.',
    category: 'Fantasy & Sci-Fi',
    accentColor: '#06b6d4',
    badgeBg: 'bg-cyan-950/80 text-cyan-300 border-cyan-500/40',
  },
];

interface CardBackArtProps {
  style?: CardBackStyle;
}

export const CardBackArt: React.FC<CardBackArtProps> = ({ style = 'royal_gold' }) => {
  switch (style) {
    case 'royal_gold':
      return (
        <div className="w-full h-full p-1 sm:p-1.5 bg-white rounded-xl shadow-inner select-none">
          <div className="w-full h-full rounded-lg bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-950 p-1.5 flex items-center justify-center relative overflow-hidden border border-indigo-900/60 shadow-inner">
            {/* Fine Guilloché Background Texture */}
            <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#fbbf24_1px,transparent_1px)] [background-size:6px_6px]" />
            
            {/* Outer Gold Keyline */}
            <div className="absolute inset-1.5 rounded-md border border-amber-400/40 pointer-events-none" />
            
            {/* Inner Gold Keyline with Corner Diamonds */}
            <div className="absolute inset-2.5 rounded-sm border border-amber-400/25 pointer-events-none flex items-center justify-center">
              <div className="absolute -top-1 -left-1 w-2 h-2 rotate-45 bg-amber-400/60" />
              <div className="absolute -top-1 -right-1 w-2 h-2 rotate-45 bg-amber-400/60" />
              <div className="absolute -bottom-1 -left-1 w-2 h-2 rotate-45 bg-amber-400/60" />
              <div className="absolute -bottom-1 -right-1 w-2 h-2 rotate-45 bg-amber-400/60" />
            </div>

            {/* Central Ornate Gold Foil Medallion */}
            <div className="relative z-10 w-12 h-16 sm:w-14 sm:h-20 border-2 border-amber-400/50 rounded-full flex items-center justify-center bg-indigo-950/80 shadow-lg">
              <div className="w-8 h-12 sm:w-10 sm:h-14 border border-amber-300/40 rounded-full flex items-center justify-center">
                <div className="w-5 h-5 sm:w-6 sm:h-6 rotate-45 border border-amber-400 flex items-center justify-center bg-amber-500/20 shadow-sm">
                  <div className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-amber-300 shadow-sm" />
                </div>
              </div>
            </div>
          </div>
        </div>
      );

    case 'classic_blue':
      return (
        <div className="w-full h-full p-1 sm:p-1.5 bg-white rounded-xl shadow-inner select-none">
          <div className="w-full h-full rounded-lg bg-gradient-to-br from-blue-700 via-blue-800 to-indigo-900 p-1.5 flex items-center justify-center relative overflow-hidden border border-blue-900">
            {/* Diamond Lattice Pattern */}
            <div className="absolute inset-0 opacity-20 bg-[linear-gradient(45deg,#ffffff_25%,transparent_25%),linear-gradient(-45deg,#ffffff_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#ffffff_75%),linear-gradient(-45deg,transparent_75%,#ffffff_75%)] [background-size:10px_10px]" />
            
            {/* Inner White Keylines */}
            <div className="absolute inset-1.5 rounded-md border-2 border-white/40 pointer-events-none" />
            <div className="absolute inset-2.5 rounded-sm border border-white/20 pointer-events-none" />

            {/* Classic Dual Wheel Medallion */}
            <div className="relative z-10 flex flex-col items-center gap-1">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full border-2 border-white/60 flex items-center justify-center bg-blue-900/60 shadow">
                <div className="w-4 h-4 rounded-full border border-white/80 rotate-45 flex items-center justify-center">
                  <div className="w-1.5 h-1.5 bg-white rounded-full" />
                </div>
              </div>
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full border-2 border-white/60 flex items-center justify-center bg-blue-900/60 shadow">
                <div className="w-4 h-4 rounded-full border border-white/80 rotate-45 flex items-center justify-center">
                  <div className="w-1.5 h-1.5 bg-white rounded-full" />
                </div>
              </div>
            </div>
          </div>
        </div>
      );

    case 'classic_red':
      return (
        <div className="w-full h-full p-1 sm:p-1.5 bg-white rounded-xl shadow-inner select-none">
          <div className="w-full h-full rounded-lg bg-gradient-to-br from-rose-600 via-rose-700 to-red-900 p-1.5 flex items-center justify-center relative overflow-hidden border border-red-950">
            {/* Diamond Lattice Pattern */}
            <div className="absolute inset-0 opacity-20 bg-[linear-gradient(45deg,#ffffff_25%,transparent_25%),linear-gradient(-45deg,#ffffff_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#ffffff_75%),linear-gradient(-45deg,transparent_75%,#ffffff_75%)] [background-size:10px_10px]" />
            
            {/* Inner White Keyline */}
            <div className="absolute inset-1.5 rounded-md border-2 border-white/40 pointer-events-none" />
            <div className="absolute inset-2.5 rounded-sm border border-white/20 pointer-events-none" />

            {/* Classic Dual Wheel Medallion */}
            <div className="relative z-10 flex flex-col items-center gap-1">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full border-2 border-white/60 flex items-center justify-center bg-red-950/60 shadow">
                <div className="w-4 h-4 rounded-full border border-white/80 rotate-45 flex items-center justify-center">
                  <div className="w-1.5 h-1.5 bg-white rounded-full" />
                </div>
              </div>
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full border-2 border-white/60 flex items-center justify-center bg-red-950/60 shadow">
                <div className="w-4 h-4 rounded-full border border-white/80 rotate-45 flex items-center justify-center">
                  <div className="w-1.5 h-1.5 bg-white rounded-full" />
                </div>
              </div>
            </div>
          </div>
        </div>
      );

    case 'forest_gem':
      return (
        <div className="w-full h-full p-1 sm:p-1.5 bg-white rounded-xl shadow-inner select-none">
          <div className="w-full h-full rounded-lg bg-gradient-to-br from-emerald-800 via-teal-950 to-emerald-950 p-1.5 flex items-center justify-center relative overflow-hidden border border-emerald-950">
            {/* Celtic Lattice Texture */}
            <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#34d399_1px,transparent_1px)] [background-size:8px_8px]" />
            
            <div className="absolute inset-1.5 rounded-md border border-emerald-400/40 pointer-events-none" />
            <div className="absolute inset-2.5 rounded-sm border border-emerald-400/20 pointer-events-none" />

            {/* Sovereign Emerald Crest */}
            <div className="relative z-10 w-12 h-16 sm:w-14 sm:h-20 border-2 border-emerald-400/50 rounded-2xl flex items-center justify-center bg-emerald-950/90 rotate-45 shadow-lg">
              <div className="w-6 h-10 border border-emerald-300/40 rounded-lg flex items-center justify-center -rotate-45">
                <div className="w-3 h-3 rounded-full bg-emerald-400 shadow-md" />
              </div>
            </div>
          </div>
        </div>
      );

    case 'dark_crest':
      return (
        <div className="w-full h-full p-1 sm:p-1.5 bg-slate-900 rounded-xl shadow-inner border border-slate-700 select-none">
          <div className="w-full h-full rounded-lg bg-gradient-to-br from-slate-950 via-black to-slate-900 p-1.5 flex items-center justify-center relative overflow-hidden border border-slate-800">
            {/* Carbon Weave */}
            <div className="absolute inset-0 opacity-25 bg-[linear-gradient(45deg,#64748b_25%,transparent_25%),linear-gradient(-45deg,#64748b_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#64748b_75%),linear-gradient(-45deg,transparent_75%,#64748b_75%)] [background-size:8px_8px]" />
            
            <div className="absolute inset-1.5 rounded-md border border-slate-500/40 pointer-events-none" />
            <div className="absolute inset-2.5 rounded-sm border border-slate-500/20 pointer-events-none" />

            {/* Obsidian Monogram Crest */}
            <div className="relative z-10 w-12 h-16 sm:w-14 sm:h-20 border-2 border-slate-400/60 rounded-xl flex items-center justify-center bg-black/80 shadow-2xl">
              <div className="w-7 h-10 border border-slate-400/30 rounded-lg flex items-center justify-center">
                <div className="w-3 h-3 rotate-45 bg-slate-200" />
              </div>
            </div>
          </div>
        </div>
      );

    case 'cyber_neon':
      return (
        <div className="w-full h-full p-1 sm:p-1.5 bg-slate-950 rounded-xl shadow-inner border border-fuchsia-900/60 select-none">
          <div className="w-full h-full rounded-lg bg-gradient-to-b from-[#18042b] via-[#090014] to-[#120024] p-1.5 flex items-center justify-center relative overflow-hidden border border-fuchsia-500/40 shadow-inner">
            {/* Neon Perspective Wireframe Grid */}
            <div className="absolute inset-0 opacity-30 bg-[linear-gradient(to_right,#ec4899_1px,transparent_1px),linear-gradient(to_bottom,#ec4899_1px,transparent_1px)] [background-size:12px_12px]" />
            
            {/* Neon Border Glow */}
            <div className="absolute inset-1 rounded-md border border-cyan-400/60 shadow-[0_0_8px_rgba(6,182,212,0.4)] pointer-events-none" />
            <div className="absolute inset-2 rounded-sm border border-fuchsia-500/40 pointer-events-none" />

            {/* Holographic Cyber Glyph */}
            <div className="relative z-10 flex flex-col items-center gap-2">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rotate-45 border-2 border-cyan-400 bg-fuchsia-950/80 rounded-md flex items-center justify-center shadow-[0_0_12px_rgba(6,182,212,0.6)]">
                <div className="w-5 h-5 border border-fuchsia-400 rounded-sm flex items-center justify-center bg-cyan-950/60">
                  <div className="w-2 h-2 rounded-full bg-cyan-300 shadow-[0_0_6px_#67e8f9]" />
                </div>
              </div>
              <div className="w-6 h-0.5 bg-cyan-400/80 shadow-[0_0_4px_#22d3ee]" />
            </div>
          </div>
        </div>
      );

    case 'vintage_botanical':
      return (
        <div className="w-full h-full p-1 sm:p-1.5 bg-[#fefce8] rounded-xl shadow-inner border border-amber-200 select-none">
          <div className="w-full h-full rounded-lg bg-gradient-to-br from-[#fff1f2] via-[#ffe4e6] to-[#fecdd3] p-1.5 flex items-center justify-center relative overflow-hidden border border-rose-300 shadow-inner">
            {/* Vintage Rose Wallpaper Texture */}
            <div className="absolute inset-0 opacity-25 bg-[radial-gradient(#e11d48_1px,transparent_1px)] [background-size:8px_8px]" />
            
            {/* Victorian Keyline & Flourishes */}
            <div className="absolute inset-1.5 rounded-md border-2 border-rose-800/40 pointer-events-none" />
            <div className="absolute inset-2.5 rounded-sm border border-rose-900/20 pointer-events-none flex items-center justify-center">
              <div className="absolute -top-1 -left-1 w-2 h-2 rounded-full bg-rose-700/60" />
              <div className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-rose-700/60" />
              <div className="absolute -bottom-1 -left-1 w-2 h-2 rounded-full bg-rose-700/60" />
              <div className="absolute -bottom-1 -right-1 w-2 h-2 rounded-full bg-rose-700/60" />
            </div>

            {/* Botanical Rose Emblem */}
            <div className="relative z-10 w-12 h-16 sm:w-14 sm:h-20 border-2 border-rose-700/60 rounded-full flex flex-col items-center justify-center bg-white/70 shadow-md">
              <div className="w-8 h-8 rounded-full border border-rose-600/50 flex items-center justify-center bg-rose-100">
                <svg className="w-5 h-5 text-rose-700" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C8 2 6 5 6 8c0 3 2 5 6 9 4-4 6-6 6-9 0-3-2-6-6-6zm0 10a3 3 0 110-6 3 3 0 010 6z" />
                </svg>
              </div>
              <span className="text-[8px] font-serif font-bold tracking-widest text-rose-900 uppercase mt-0.5">ROSE</span>
            </div>
          </div>
        </div>
      );

    case 'cosmic_galaxy':
      return (
        <div className="w-full h-full p-1 sm:p-1.5 bg-slate-950 rounded-xl shadow-inner border border-purple-900 select-none">
          <div className="w-full h-full rounded-lg bg-gradient-to-b from-[#0a051b] via-[#150a33] to-[#04020d] p-1.5 flex items-center justify-center relative overflow-hidden border border-purple-500/40 shadow-inner">
            {/* Interstellar Stardust Particle Field */}
            <div className="absolute inset-0 opacity-40 bg-[radial-gradient(#c084fc_1px,transparent_1px),radial-gradient(#facc15_1px,transparent_1px)] [background-size:12px_12px,18px_18px] [background-position:0_0,6px_6px]" />
            
            {/* Celestial Gold Rim */}
            <div className="absolute inset-1.5 rounded-md border border-amber-300/40 pointer-events-none" />
            <div className="absolute inset-2.5 rounded-sm border border-purple-400/25 pointer-events-none" />

            {/* Astral Compass Star */}
            <div className="relative z-10 flex flex-col items-center justify-center">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full border border-amber-300/50 flex items-center justify-center bg-purple-950/80 shadow-[0_0_15px_rgba(192,132,252,0.4)]">
                {/* 8-point gold star */}
                <div className="relative w-8 h-8 flex items-center justify-center">
                  <div className="absolute w-7 h-1.5 bg-gradient-to-r from-transparent via-amber-300 to-transparent" />
                  <div className="absolute w-1.5 h-7 bg-gradient-to-b from-transparent via-amber-300 to-transparent" />
                  <div className="absolute w-5 h-1 bg-amber-400 rotate-45 opacity-70" />
                  <div className="absolute w-1 h-5 bg-amber-400 rotate-45 opacity-70" />
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-200 shadow-[0_0_6px_#fef08a]" />
                </div>
              </div>
            </div>
          </div>
        </div>
      );

    case 'dragon_gold':
      return (
        <div className="w-full h-full p-1 sm:p-1.5 bg-amber-100 rounded-xl shadow-inner border border-amber-400/80 select-none">
          <div className="w-full h-full rounded-lg bg-gradient-to-br from-[#7f1d1d] via-[#991b1b] to-[#450a0a] p-1.5 flex items-center justify-center relative overflow-hidden border border-amber-500/50 shadow-inner">
            {/* Dragon Scales Geometry Pattern */}
            <div className="absolute inset-0 opacity-25 bg-[radial-gradient(circle_at_50%_0,#fef08a_2px,transparent_3px)] [background-size:10px_10px]" />
            
            {/* Imperial Gold Borders */}
            <div className="absolute inset-1.5 rounded-md border-2 border-amber-400/60 pointer-events-none" />
            <div className="absolute inset-2.5 rounded-sm border border-amber-300/30 pointer-events-none" />

            {/* Imperial Dynasty Medallion */}
            <div className="relative z-10 w-12 h-16 sm:w-14 sm:h-20 border-2 border-amber-400 rounded-full flex flex-col items-center justify-center bg-red-950/90 shadow-xl">
              <div className="w-8 h-8 rounded-full border border-amber-300 flex items-center justify-center bg-amber-500/20">
                <div className="w-4 h-4 rotate-45 border-2 border-amber-300 bg-red-900 flex items-center justify-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-amber-300" />
                </div>
              </div>
              <div className="w-6 h-0.5 bg-amber-400 mt-1" />
            </div>
          </div>
        </div>
      );

    case 'nordic_frost':
      return (
        <div className="w-full h-full p-1 sm:p-1.5 bg-slate-900 rounded-xl shadow-inner border border-cyan-700/60 select-none">
          <div className="w-full h-full rounded-lg bg-gradient-to-b from-[#082f49] via-[#0c4a6e] to-[#041a29] p-1.5 flex items-center justify-center relative overflow-hidden border border-cyan-400/50 shadow-inner">
            {/* Ice Crystal Frost Texture */}
            <div className="absolute inset-0 opacity-30 bg-[linear-gradient(60deg,#e0f2fe_1px,transparent_1px),linear-gradient(-60deg,#e0f2fe_1px,transparent_1px)] [background-size:10px_10px]" />
            
            {/* Frosted Silver Rim */}
            <div className="absolute inset-1.5 rounded-md border border-cyan-300/50 pointer-events-none shadow-[0_0_6px_rgba(103,232,249,0.3)]" />
            <div className="absolute inset-2.5 rounded-sm border border-cyan-400/25 pointer-events-none" />

            {/* Nordic Ice Snowflake Rune */}
            <div className="relative z-10 w-12 h-16 sm:w-14 sm:h-20 border-2 border-cyan-300/60 rounded-xl flex items-center justify-center bg-[#06263d]/90 shadow-lg">
              <div className="relative w-8 h-8 flex items-center justify-center">
                {/* 6-point snowflake geometry */}
                <div className="absolute w-7 h-0.5 bg-cyan-200" />
                <div className="absolute w-7 h-0.5 bg-cyan-200 rotate-60" />
                <div className="absolute w-7 h-0.5 bg-cyan-200 -rotate-60" />
                <div className="w-3 h-3 rounded-full border border-cyan-300 bg-cyan-950 flex items-center justify-center">
                  <div className="w-1 h-1 rounded-full bg-cyan-100 shadow-[0_0_4px_#cffafe]" />
                </div>
              </div>
            </div>
          </div>
        </div>
      );

    default:
      return null;
  }
};
