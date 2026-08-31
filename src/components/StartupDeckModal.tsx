import React, { useState } from 'react';
import { CardBackStyle } from '../types';
import { CardBackArt, DECK_DEFINITIONS } from './CardBackArt';
import { X, Check, Sparkles, Layers, Play } from 'lucide-react';
import { soundManager } from '../utils/sound';

interface StartupDeckModalProps {
  isOpen: boolean;
  currentStyle: CardBackStyle;
  showOnStartup: boolean;
  onSelectStyle: (style: CardBackStyle) => void;
  onToggleShowOnStartup?: (show: boolean) => void;
  onClose: () => void;
  isInitialStartup?: boolean;
}

export const StartupDeckModal: React.FC<StartupDeckModalProps> = ({
  isOpen,
  currentStyle,
  showOnStartup,
  onSelectStyle,
  onToggleShowOnStartup,
  onClose,
  isInitialStartup = false,
}) => {
  const [selectedStyle, setSelectedStyle] = useState<CardBackStyle>(currentStyle);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  if (!isOpen) return null;

  const categories = ['All', 'Classic', 'Luxury', 'Fantasy & Sci-Fi', 'Art & Heritage'];

  const filteredDecks = selectedCategory === 'All'
    ? DECK_DEFINITIONS
    : DECK_DEFINITIONS.filter(d => d.category === selectedCategory);

  const handlePickDeck = (style: CardBackStyle) => {
    setSelectedStyle(style);
    soundManager.playCardFlip();
  };

  const handleConfirmAndPlay = () => {
    onSelectStyle(selectedStyle);
    soundManager.playCardPlace();
    onClose();
  };

  const activeDeckDef = DECK_DEFINITIONS.find(d => d.id === selectedStyle) || DECK_DEFINITIONS[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-slate-950/85 backdrop-blur-md animate-fadeIn overflow-y-auto">
      <div
        id="startup-deck-modal-card"
        className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col my-auto max-h-[92vh]"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/90 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight flex items-center gap-2">
                <span>Select Your Deck Style</span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-700/50">
                  10 Handcrafted Decks
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                {isInitialStartup ? 'Choose your playing deck theme to begin the game' : 'Customize your card backs anytime'}
              </p>
            </div>
          </div>
          <button
            id="close-startup-deck-modal-btn"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-2 px-6 pt-3 pb-2 border-b border-slate-800/80 bg-slate-900/50 overflow-x-auto">
          {categories.map((cat) => {
            const count = cat === 'All' ? DECK_DEFINITIONS.length : DECK_DEFINITIONS.filter(d => d.category === cat).length;
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'text-slate-400 hover:text-slate-200 bg-slate-800/50 hover:bg-slate-800'
                }`}
              >
                <span>{cat}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isSelected ? 'bg-indigo-800 text-indigo-100' : 'bg-slate-700 text-slate-400'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Deck Grid */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 custom-scrollbar">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-4">
            {filteredDecks.map((deck) => {
              const isSelected = selectedStyle === deck.id;
              return (
                <div
                  key={deck.id}
                  id={`deck-option-${deck.id}`}
                  onClick={() => handlePickDeck(deck.id)}
                  className={`group relative rounded-xl border p-2.5 flex flex-col items-center justify-between cursor-pointer transition-all duration-200 ${
                    isSelected
                      ? 'bg-indigo-950/40 border-indigo-400 ring-2 ring-indigo-500 shadow-xl shadow-indigo-950/50 scale-[1.02]'
                      : 'bg-slate-800/40 border-slate-700/80 hover:border-slate-500 hover:bg-slate-800/80 hover:-translate-y-0.5'
                  }`}
                >
                  {/* Selected Indicator Badge */}
                  {isSelected && (
                    <div className="absolute top-2 right-2 z-20 w-5 h-5 rounded-full bg-indigo-500 text-white flex items-center justify-center shadow-md">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                  )}

                  {/* Card Back Preview */}
                  <div className="w-20 sm:w-24 h-28 sm:h-34 rounded-lg overflow-hidden shadow-md group-hover:shadow-lg transition-shadow my-1">
                    <CardBackArt style={deck.id} />
                  </div>

                  {/* Title & Tag */}
                  <div className="w-full text-center mt-2 space-y-1">
                    <span className={`text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full border ${deck.badgeBg} inline-block`}>
                      {deck.category}
                    </span>
                    <h3 className="text-xs font-bold text-white truncate w-full group-hover:text-indigo-300">
                      {deck.name}
                    </h3>
                    <p className="text-[10px] text-slate-400 line-clamp-2 leading-tight h-7">
                      {deck.subtitle}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Active Deck Spotlight Banner */}
          <div className="mt-5 p-4 rounded-xl bg-slate-800/60 border border-slate-700/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-16 rounded-md overflow-hidden shadow shrink-0">
                <CardBackArt style={activeDeckDef.id} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-white">{activeDeckDef.name}</span>
                  <span className={`text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full border ${activeDeckDef.badgeBg}`}>
                    {activeDeckDef.category}
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
                  {activeDeckDef.description}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-6 py-4 border-t border-slate-800 bg-slate-900/95 sticky bottom-0 z-20">
          <div className="flex items-center gap-2">
            {onToggleShowOnStartup && (
              <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showOnStartup}
                  onChange={(e) => onToggleShowOnStartup(e.target.checked)}
                  className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
                />
                <span>Show deck selector when launching game</span>
              </label>
            )}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold border border-slate-700 transition-colors"
            >
              Cancel
            </button>
            <button
              id="confirm-deck-style-btn"
              onClick={handleConfirmAndPlay}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold shadow-lg shadow-indigo-600/30 flex items-center gap-1.5 transition-all"
            >
              <Play className="w-3.5 h-3.5 fill-white" />
              <span>Play with {activeDeckDef.name.split(' ')[0]} Deck</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
