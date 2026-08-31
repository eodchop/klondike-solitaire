import React from 'react';
import { CardBackStyle, FeltTheme, SoundPack, ThemeSettings } from '../types';
import { CardBackArt, DECK_DEFINITIONS } from './CardBackArt';
import { X, Volume2, VolumeX, Eye, Type, Award, DollarSign, Layers, Download } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  settings: ThemeSettings;
  onClose: () => void;
  onUpdateSettings: (newSettings: Partial<ThemeSettings>) => void;
  onOpenDeckGallery?: () => void;
  onOpenInstall?: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  settings,
  onClose,
  onUpdateSettings,
  onOpenDeckGallery,
  onOpenInstall,
}) => {
  if (!isOpen) return null;

  const feltThemes: { id: FeltTheme; label: string; colorClass: string; desc: string }[] = [
    { id: 'emerald', label: 'Casino Emerald', colorClass: 'bg-[#064e3b]', desc: 'Classic Felt' },
    { id: 'obsidian', label: 'Obsidian Slate', colorClass: 'bg-[#0f172a]', desc: 'Modern Dark' },
    { id: 'navy', label: 'Midnight Navy', colorClass: 'bg-[#0c1e3d]', desc: 'Deep Blue' },
    { id: 'crimson', label: 'Royal Crimson', colorClass: 'bg-[#4c0519]', desc: 'Velvet Red' },
    { id: 'mahogany', label: 'Rich Mahogany', colorClass: 'bg-[#27150c]', desc: 'Warm Timber' },
  ];

  const soundPacks: { id: SoundPack; label: string; desc: string }[] = [
    { id: 'casino', label: 'Casino Velvet', desc: 'Realistic paper card flicks & felt thuds' },
    { id: 'arcade', label: '8-Bit Arcade', desc: 'Retro synth bleeps & playful chimes' },
    { id: 'minimalist', label: 'Minimalist Click', desc: 'Subtle clean acoustic clicks' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn overflow-y-auto">
      <div
        id="settings-modal-card"
        className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden flex flex-col my-8 max-h-[90vh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/90 sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-bold text-white tracking-tight">Game Settings & Preferences</h2>
          </div>
          <button
            id="close-settings-btn"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 space-y-6 overflow-y-auto custom-scrollbar">
          {/* Card Back Style - All 10 Decks */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
                Card Back Deck Style ({DECK_DEFINITIONS.length} Options)
              </label>
              {onOpenDeckGallery && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenDeckGallery();
                  }}
                  className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Full Deck Gallery</span>
                </button>
              )}
            </div>
            
            <div className="grid grid-cols-5 gap-2">
              {DECK_DEFINITIONS.map((deck) => (
                <button
                  key={deck.id}
                  type="button"
                  onClick={() => onUpdateSettings({ cardBack: deck.id })}
                  className={`flex flex-col items-center gap-1 p-1.5 rounded-xl border transition-all ${
                    settings.cardBack === deck.id
                      ? 'border-indigo-500 ring-2 ring-indigo-500/40 bg-indigo-950/40 shadow-md'
                      : 'border-slate-700 hover:border-slate-500 bg-slate-800/40'
                  }`}
                  title={`${deck.name} - ${deck.subtitle}`}
                >
                  <div className="w-10 sm:w-12 h-14 sm:h-16 rounded-md overflow-hidden shadow">
                    <CardBackArt style={deck.id} />
                  </div>
                  <span className="text-[9px] font-semibold text-slate-300 truncate w-full text-center">
                    {deck.name.split(' ')[0]}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Table Felt Theme */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
              Table Felt Color
            </label>
            <div className="grid grid-cols-5 gap-2">
              {feltThemes.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => onUpdateSettings({ felt: f.id })}
                  className={`flex flex-col items-center gap-1.5 p-2 rounded-xl border transition-all ${
                    settings.felt === f.id
                      ? 'border-indigo-500 ring-2 ring-indigo-500/40 bg-indigo-950/40 shadow-md'
                      : 'border-slate-700 hover:border-slate-500 bg-slate-800/40'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-full ${f.colorClass} border border-white/20 shadow-inner flex items-center justify-center`}>
                    {settings.felt === f.id && <div className="w-2 h-2 rounded-full bg-white shadow" />}
                  </div>
                  <span className="text-[10px] font-semibold text-slate-300 truncate w-full text-center">
                    {f.label.split(' ')[1] || f.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Scoring Mode */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Scoring System
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onUpdateSettings({ scoringMode: 'standard' })}
                className={`py-3 px-4 rounded-xl text-xs font-bold border transition-all flex flex-col items-start gap-1 text-left ${
                  settings.scoringMode === 'standard'
                    ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300 ring-2 ring-indigo-500/30'
                    : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:bg-slate-800'
                }`}
              >
                <span className="text-white font-bold">Standard Klondike</span>
                <span className="text-[10px] text-slate-400 font-normal leading-relaxed">
                  +10 pts for tableau reveal, +10 pts to foundation, -2 pts per 10s.
                </span>
              </button>

              <button
                type="button"
                onClick={() => onUpdateSettings({ scoringMode: 'vegas' })}
                className={`py-3 px-4 rounded-xl text-xs font-bold border transition-all flex flex-col items-start gap-1 text-left ${
                  settings.scoringMode === 'vegas'
                    ? 'bg-amber-600/20 border-amber-500 text-amber-300 ring-2 ring-amber-500/30'
                    : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center gap-1">
                  <DollarSign className="w-3 h-3 text-amber-400" />
                  <span className="text-white font-bold">Vegas Cumulative</span>
                </div>
                <span className="text-[10px] text-slate-400 font-normal leading-relaxed">
                  $52 initial wager, +$5 for every card moved to foundation.
                </span>
              </button>
            </div>
          </div>

          {/* Draw Mode */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Draw Count
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onUpdateSettings({ drawCount: 1 })}
                className={`py-2.5 px-4 rounded-xl text-xs font-bold border transition-all flex flex-col items-center gap-0.5 ${
                  settings.drawCount === 1
                    ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300 ring-2 ring-indigo-500/30'
                    : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:bg-slate-800'
                }`}
              >
                <span>Draw 1 Card</span>
                <span className="text-[10px] text-slate-500 font-normal">Casual / Relaxed</span>
              </button>

              <button
                type="button"
                onClick={() => onUpdateSettings({ drawCount: 3 })}
                className={`py-2.5 px-4 rounded-xl text-xs font-bold border transition-all flex flex-col items-center gap-0.5 ${
                  settings.drawCount === 3
                    ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300 ring-2 ring-indigo-500/30'
                    : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:bg-slate-800'
                }`}
              >
                <span>Draw 3 Cards</span>
                <span className="text-[10px] text-slate-500 font-normal">Tournament Vegas Style</span>
              </button>
            </div>
          </div>

          {/* Sound Pack Selection */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Sound Effects Pack
            </label>
            <div className="grid grid-cols-3 gap-2">
              {soundPacks.map((pack) => (
                <button
                  key={pack.id}
                  type="button"
                  onClick={() => onUpdateSettings({ soundPack: pack.id })}
                  className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition-all flex flex-col items-center text-center gap-0.5 ${
                    settings.soundPack === pack.id
                      ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300 ring-2 ring-indigo-500/30'
                      : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:bg-slate-800'
                  }`}
                >
                  <span>{pack.label}</span>
                  <span className="text-[9px] text-slate-500 font-normal truncate w-full">{pack.desc.split('&')[0]}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Toggles */}
          <div className="space-y-3 pt-2 border-t border-slate-800">
            <div className="flex items-center justify-between py-1">
              <div className="flex items-center gap-2.5">
                {settings.soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-indigo-400" />
                ) : (
                  <VolumeX className="w-4 h-4 text-slate-500" />
                )}
                <div>
                  <p className="text-sm font-semibold text-slate-200">Audio Sound Effects</p>
                  <p className="text-xs text-slate-500">Card flips, chimes, and suit completion fanfares</p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.soundEnabled}
                onChange={(e) => onUpdateSettings({ soundEnabled: e.target.checked })}
                className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between py-1">
              <div className="flex items-center gap-2.5">
                <Type className="w-4 h-4 text-indigo-400" />
                <div>
                  <p className="text-sm font-semibold text-slate-200">Large Print & High Contrast</p>
                  <p className="text-xs text-slate-500">Larger card rank letters & suit icons for high visibility</p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.largePrint}
                onChange={(e) => onUpdateSettings({ largePrint: e.target.checked })}
                className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between py-1">
              <div className="flex items-center gap-2.5">
                <Award className="w-4 h-4 text-emerald-400" />
                <div>
                  <p className="text-sm font-semibold text-slate-200">Deal Winnable Games Only</p>
                  <p className="text-xs text-slate-500">Always generate mathematically solvable deal seeds</p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.winnableDealsOnly}
                onChange={(e) => onUpdateSettings({ winnableDealsOnly: e.target.checked })}
                className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between py-1">
              <div className="flex items-center gap-2.5">
                <Eye className="w-4 h-4 text-indigo-400" />
                <div>
                  <p className="text-sm font-semibold text-slate-200">Auto-reveal Uncovered Cards</p>
                  <p className="text-xs text-slate-500">Automatically turn cards face-up when exposed</p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.autoRevealCards}
                onChange={(e) => onUpdateSettings({ autoRevealCards: e.target.checked })}
                className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between py-1">
              <div className="flex items-center gap-2.5">
                <Layers className="w-4 h-4 text-indigo-400" />
                <div>
                  <p className="text-sm font-semibold text-slate-200">Show Deck Selector on Game Startup</p>
                  <p className="text-xs text-slate-500">Prompt with 10 deck designs when launching game</p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.showStartupDeckPicker !== false}
                onChange={(e) => onUpdateSettings({ showStartupDeckPicker: e.target.checked })}
                className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
              />
            </div>
          </div>

          {/* Local Download & Installation Section */}
          {onOpenInstall && (
            <div className="bg-emerald-950/30 border border-emerald-500/30 rounded-xl p-4 flex items-center justify-between gap-3">
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                  <Download className="w-3.5 h-3.5" />
                  <span>Download & Install Solitaire Locally</span>
                </p>
                <p className="text-[11px] text-slate-400">
                  Install desktop PWA, download native ANSI C engine package, or export Node.js project.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenInstall();
                }}
                className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold shrink-0 shadow transition-all"
              >
                Install Options
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end px-6 py-4 border-t border-slate-800 bg-slate-900/90 sticky bottom-0 z-10">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold shadow-md transition-all"
          >
            Save & Close
          </button>
        </div>
      </div>
    </div>
  );
};
