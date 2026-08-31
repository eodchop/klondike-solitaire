import React, { useEffect, useRef } from 'react';
import { Card, CardBackStyle, Suit } from '../types';
import { getRankLabel, getSuitColor, getSuitSymbol } from '../utils/deck';
import { X, Sparkles } from 'lucide-react';

interface VictoryCardCascadeProps {
  onClose: () => void;
  cardBackStyle?: CardBackStyle;
}

interface ParticleCard {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  suit: Suit;
  rank: number;
  color: string;
  rankLabel: string;
  suitSymbol: string;
  isResting: boolean;
}

export const VictoryCardCascade: React.FC<VictoryCardCascadeProps> = ({ onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameIdRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas dimensions
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    // Build the 52 cards ordered from King down to Ace across 4 suits
    const suits: Suit[] = ['spades', 'hearts', 'clubs', 'diamonds'];
    const cardsToLaunch: Array<{ suit: Suit; rank: number }> = [];

    for (let r = 13; r >= 1; r--) {
      for (const s of suits) {
        cardsToLaunch.push({ suit: s, rank: r });
      }
    }

    const cardWidth = Math.min(100, Math.max(70, Math.floor(width / 12)));
    const cardHeight = Math.floor(cardWidth * 1.4);

    // Approximate foundation positions (top right quadrant)
    const foundationXs = [
      width * 0.55,
      width * 0.65,
      width * 0.75,
      width * 0.85,
    ];
    const startY = 80;

    const activeCards: ParticleCard[] = [];
    let launchIndex = 0;
    let frameCount = 0;

    // Helper to draw a single card
    function drawCardOnCanvas(c: ParticleCard) {
      if (!ctx) return;
      ctx.save();
      ctx.translate(c.x, c.y);

      // Card Body
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.5;

      // Rounded rectangle
      const radius = 8;
      ctx.beginPath();
      ctx.moveTo(radius, 0);
      ctx.lineTo(c.width - radius, 0);
      ctx.quadraticCurveTo(c.width, 0, c.width, radius);
      ctx.lineTo(c.width, c.height - radius);
      ctx.quadraticCurveTo(c.width, c.height, c.width - radius, c.height);
      ctx.lineTo(radius, c.height);
      ctx.quadraticCurveTo(0, c.height, 0, c.height - radius);
      ctx.lineTo(0, radius);
      ctx.quadraticCurveTo(0, 0, radius, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Text & Suit Index (Top Left)
      ctx.fillStyle = c.color;
      ctx.font = `bold ${Math.max(12, Math.floor(c.width * 0.18))}px sans-serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(c.rankLabel, 6, 6);

      ctx.font = `${Math.max(12, Math.floor(c.width * 0.18))}px serif`;
      ctx.fillText(c.suitSymbol, 6, 22);

      // Center Big Pip or Court letter
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (c.rank >= 11) {
        ctx.font = `bold ${Math.floor(c.width * 0.32)}px serif`;
        ctx.fillText(c.rankLabel, c.width / 2, c.height / 2);
      } else {
        ctx.font = `${Math.floor(c.width * 0.36)}px serif`;
        ctx.fillText(c.suitSymbol, c.width / 2, c.height / 2);
      }

      // Bottom Right Index
      ctx.font = `bold ${Math.max(12, Math.floor(c.width * 0.18))}px sans-serif`;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      ctx.fillText(c.rankLabel, c.width - 6, c.height - 6);

      ctx.restore();
    }

    function animate() {
      if (!ctx || !canvas) return;

      // Spawn next card periodically (e.g. every 14 frames)
      if (frameCount % 14 === 0 && launchIndex < cardsToLaunch.length) {
        const item = cardsToLaunch[launchIndex];
        const suitIdx = suits.indexOf(item.suit);
        const startX = foundationXs[suitIdx % foundationXs.length];

        const isRed = getSuitColor(item.suit) === 'red';
        const angle = -Math.PI / 2 + (Math.random() * 0.8 - 0.4);
        const speed = 7 + Math.random() * 6;

        activeCards.push({
          x: startX,
          y: startY,
          vx: Math.cos(angle) * speed + (Math.random() * 6 - 3),
          vy: Math.sin(angle) * speed - 4,
          width: cardWidth,
          height: cardHeight,
          suit: item.suit,
          rank: item.rank,
          color: isRed ? '#dc2626' : '#0f172a',
          rankLabel: getRankLabel(item.rank as unknown as import('../types').Rank),
          suitSymbol: getSuitSymbol(item.suit),
          isResting: false,
        });

        launchIndex++;
      }

      // Update & stamp active cards
      for (let i = 0; i < activeCards.length; i++) {
        const c = activeCards[i];
        if (c.isResting) continue;

        // Apply physics
        c.x += c.vx;
        c.y += c.vy;
        c.vy += 0.42; // Gravity

        // Bounce on floor
        if (c.y + c.height >= height) {
          c.y = height - c.height;
          c.vy = -c.vy * 0.82; // Bounce damping
          // Slight ground friction
          c.vx *= 0.98;

          if (Math.abs(c.vy) < 1 && Math.abs(c.vx) < 0.5) {
            c.isResting = true;
          }
        }

        // Bounce on walls
        if (c.x <= 0) {
          c.x = 0;
          c.vx = -c.vx * 0.85;
        } else if (c.x + c.width >= width) {
          c.x = width - c.width;
          c.vx = -c.vx * 0.85;
        }

        // Draw card stamp on canvas (leaving classic victory trails)
        drawCardOnCanvas(c);
      }

      frameCount++;
      animFrameIdRef.current = requestAnimationFrame(animate);
    }

    animFrameIdRef.current = requestAnimationFrame(animate);

    const handleResize = () => {
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    return () => {
      if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div
      id="victory-card-cascade-overlay"
      onClick={onClose}
      className="fixed inset-0 z-50 cursor-pointer overflow-hidden select-none bg-black/40 backdrop-blur-[1px] flex flex-col justify-between p-6"
    >
      <canvas ref={canvasRef} className="absolute inset-0 block w-full h-full pointer-events-none" />

      {/* Top Banner overlay */}
      <div className="relative z-10 flex items-center justify-between pointer-events-auto">
        <div className="flex items-center gap-3 px-5 py-2.5 bg-slate-900/90 border border-amber-500/40 rounded-full shadow-2xl backdrop-blur-md animate-bounce">
          <Sparkles className="w-5 h-5 text-amber-400" />
          <span className="text-sm font-black tracking-wider uppercase text-amber-300">
            Victory! Click anywhere to dismiss
          </span>
        </div>

        <button
          onClick={onClose}
          className="p-3 bg-slate-900/90 text-slate-300 hover:text-white rounded-full border border-slate-700 hover:bg-slate-800 shadow-xl transition-all"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="relative z-10 text-center pointer-events-none">
        <span className="text-xs text-slate-400/80 uppercase font-mono tracking-widest bg-slate-950/60 px-4 py-1.5 rounded-full border border-slate-800">
          Classic Solitaire Victory Cascade
        </span>
      </div>
    </div>
  );
};
