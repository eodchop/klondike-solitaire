import React from 'react';
import { Trophy, Clock, Award, RotateCcw, Play, CheckCircle2 } from 'lucide-react';

interface VictoryModalProps {
  isOpen: boolean;
  score: number;
  moves: number;
  timeSeconds: number;
  isNewBestScore: boolean;
  isNewBestTime: boolean;
  onPlayAgain: () => void;
  onClose: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  isOpen,
  score,
  moves,
  timeSeconds,
  isNewBestScore,
  isNewBestTime,
  onPlayAgain,
  onClose,
}) => {
  if (!isOpen) return null;

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${rem.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      <div
        id="victory-modal-card"
        className="bg-slate-900 border border-indigo-500/50 rounded-2xl w-full max-w-md shadow-2xl shadow-indigo-500/20 overflow-hidden flex flex-col text-center p-6 sm:p-8 relative"
      >
        {/* Animated Trophy Icon */}
        <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-tr from-amber-500 to-yellow-300 p-0.5 shadow-lg shadow-amber-500/30 flex items-center justify-center mb-4 animate-bounce">
          <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center">
            <Trophy className="w-10 h-10 text-amber-400" />
          </div>
        </div>

        <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">VICTORY!</h2>
        <p className="text-sm text-slate-300 mt-1">You completed Klondike Solitaire!</p>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-3 my-6 bg-slate-800/80 p-4 rounded-xl border border-slate-700/60">
          <div className="flex flex-col items-center">
            <span className="text-[10px] uppercase font-bold text-slate-400">Score</span>
            <span className="text-xl font-mono font-bold text-amber-300">{score.toLocaleString()}</span>
            {isNewBestScore && (
              <span className="text-[9px] text-amber-400 font-bold bg-amber-950 px-1 rounded mt-1">NEW BEST!</span>
            )}
          </div>
          <div className="flex flex-col items-center border-x border-slate-700">
            <span className="text-[10px] uppercase font-bold text-slate-400">Time</span>
            <span className="text-xl font-mono font-bold text-indigo-200">{formatTime(timeSeconds)}</span>
            {isNewBestTime && (
              <span className="text-[9px] text-indigo-400 font-bold bg-indigo-950 px-1 rounded mt-1">RECORD!</span>
            )}
          </div>
          <div className="flex flex-col items-center">
            <span className="text-[10px] uppercase font-bold text-slate-400">Moves</span>
            <span className="text-xl font-mono font-bold text-white">{moves}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          <button
            id="victory-close-btn"
            onClick={onClose}
            className="flex-1 py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold border border-slate-700 transition-all"
          >
            Review Board
          </button>
          <button
            id="victory-play-again-btn"
            onClick={onPlayAgain}
            className="flex-1 py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-1.5 transition-all"
          >
            <Play className="w-3.5 h-3.5 fill-white" />
            Play Again
          </button>
        </div>
      </div>
    </div>
  );
};
