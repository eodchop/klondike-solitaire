import React, { useState, useEffect } from 'react';
import {
  X,
  Download,
  Terminal,
  Monitor,
  Smartphone,
  Check,
  Copy,
  FolderArchive,
  ArrowRight,
  Sparkles,
  ExternalLink,
  Code2,
  Cpu,
  Laptop
} from 'lucide-react';
import { downloadCSourceZip, C_SOURCE_FILES } from '../utils/installer';

interface InstallModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenCCode: () => void;
}

type TabType = 'pwa' | 'c-engine' | 'nodejs';

export const InstallModal: React.FC<InstallModalProps> = ({
  isOpen,
  onClose,
  onOpenCCode
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('pwa');
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);
  const [isDownloadingZip, setIsDownloadingZip] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  if (!isOpen) return null;

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCmd(id);
    setTimeout(() => setCopiedCmd(null), 2000);
  };

  const handleInstallPWA = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
    } else {
      // Guide user based on browser
      alert('To install: click the Install icon in your browser address bar (Desktop Chrome/Edge) or tap "Share" > "Add to Home Screen" on iOS/Safari.');
    }
  };

  const handleDownloadCZip = async () => {
    setIsDownloadingZip(true);
    try {
      await downloadCSourceZip();
    } finally {
      setIsDownloadingZip(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      <div
        id="install-modal-card"
        className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/90">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-600/20 border border-emerald-500/30 text-emerald-400">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
                <span>Install & Run Solitaire Locally</span>
                <span className="text-[10px] px-2 py-0.5 bg-emerald-950 text-emerald-300 border border-emerald-500/30 rounded font-semibold">
                  Offline Ready
                </span>
              </h2>
              <p className="text-xs text-slate-400">Choose your preferred local installation method</p>
            </div>
          </div>
          <button
            id="close-install-modal-btn"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-slate-800 bg-slate-950/60 px-6 pt-3 gap-2 overflow-x-auto">
          <button
            id="tab-pwa-btn"
            onClick={() => setActiveTab('pwa')}
            className={`pb-3 px-4 text-xs font-bold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'pwa'
                ? 'border-emerald-500 text-emerald-400 bg-slate-800/40 rounded-t'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Monitor className="w-4 h-4" />
            <span>1-Click App (PWA / Desktop / Mobile)</span>
          </button>

          <button
            id="tab-c-engine-btn"
            onClick={() => setActiveTab('c-engine')}
            className={`pb-3 px-4 text-xs font-bold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'c-engine'
                ? 'border-indigo-500 text-indigo-400 bg-slate-800/40 rounded-t'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Cpu className="w-4 h-4" />
            <span>Native C Engine & Raylib GUI</span>
          </button>

          <button
            id="tab-nodejs-btn"
            onClick={() => setActiveTab('nodejs')}
            className={`pb-3 px-4 text-xs font-bold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'nodejs'
                ? 'border-amber-500 text-amber-400 bg-slate-800/40 rounded-t'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Terminal className="w-4 h-4" />
            <span>Node.js / React Source</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6 bg-slate-900/60">
          {/* TAB 1: PWA 1-Click Install */}
          {activeTab === 'pwa' && (
            <div className="space-y-5">
              <div className="bg-gradient-to-br from-emerald-950/50 to-slate-900 border border-emerald-500/30 rounded-xl p-5 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-emerald-400 font-bold text-sm">Instant Desktop & Mobile App</span>
                    <span className="text-[10px] bg-emerald-900/60 text-emerald-300 border border-emerald-600/40 px-2 py-0.5 rounded-full font-semibold">
                      Fastest Option
                    </span>
                  </div>
                  <p className="text-xs text-slate-300">
                    Installs directly to your Windows, macOS, Linux desktop dock or iOS/Android home screen.
                    Runs 100% offline with zero dependencies.
                  </p>
                </div>

                <button
                  id="install-pwa-action-btn"
                  onClick={handleInstallPWA}
                  disabled={isInstalled}
                  className={`px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 shadow-lg transition-all shrink-0 ${
                    isInstalled
                      ? 'bg-slate-800 text-emerald-400 border border-emerald-500/40'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-950/50 hover:scale-105 active:scale-95'
                  }`}
                >
                  {isInstalled ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Installed Locally</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      <span>Install App Now</span>
                    </>
                  )}
                </button>
              </div>

              {/* Instructions by Platform */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-slate-800/40 border border-slate-700/60 rounded-xl p-4 space-y-2">
                  <div className="flex items-center gap-2 text-slate-200 font-semibold text-xs">
                    <Laptop className="w-4 h-4 text-emerald-400" />
                    <span>Chrome / Edge (PC/Mac)</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Click the <strong className="text-slate-200">Install icon (⊕)</strong> on the right side of the address bar, or click <strong className="text-slate-200">Settings ⋮ &gt; Cast, save, and share &gt; Install Solitaire</strong>.
                  </p>
                </div>

                <div className="bg-slate-800/40 border border-slate-700/60 rounded-xl p-4 space-y-2">
                  <div className="flex items-center gap-2 text-slate-200 font-semibold text-xs">
                    <Smartphone className="w-4 h-4 text-emerald-400" />
                    <span>iOS Safari (iPhone/iPad)</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Tap the <strong className="text-slate-200">Share</strong> button at the bottom of Safari, then select <strong className="text-slate-200">Add to Home Screen</strong>.
                  </p>
                </div>

                <div className="bg-slate-800/40 border border-slate-700/60 rounded-xl p-4 space-y-2">
                  <div className="flex items-center gap-2 text-slate-200 font-semibold text-xs">
                    <Smartphone className="w-4 h-4 text-emerald-400" />
                    <span>Android Chrome</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Tap the <strong className="text-slate-200">Menu (⋮)</strong> at top right and tap <strong className="text-slate-200">Install App</strong> or <strong className="text-slate-200">Add to Home screen</strong>.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Native C Engine & Raylib */}
          {activeTab === 'c-engine' && (
            <div className="space-y-5">
              {/* Quick Zip Download */}
              <div className="bg-gradient-to-br from-indigo-950/50 to-slate-900 border border-indigo-500/30 rounded-xl p-5 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <FolderArchive className="w-4 h-4 text-indigo-400" />
                    <span className="text-indigo-300 font-bold text-sm">Download C Source & Build Scripts (.ZIP)</span>
                  </div>
                  <p className="text-xs text-slate-300">
                    Includes complete ANSI C (C11) source: <code className="text-indigo-300">klondike.c</code>, <code className="text-indigo-300">klondike.h</code>, <code className="text-indigo-300">gui_raylib.c</code>, <code className="text-indigo-300">main.c</code>, <code className="text-indigo-300">Makefile</code>, and automated <code className="text-indigo-300">install.sh</code>.
                  </p>
                </div>

                <button
                  id="download-c-zip-btn"
                  onClick={handleDownloadCZip}
                  disabled={isDownloadingZip}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-xs flex items-center gap-2 shadow-lg shadow-indigo-950/50 hover:scale-105 active:scale-95 transition-all shrink-0"
                >
                  <Download className="w-4 h-4" />
                  <span>{isDownloadingZip ? 'Packaging ZIP...' : 'Download C Package (.zip)'}</span>
                </button>
              </div>

              {/* 3 Step Compile Guide */}
              <div className="bg-slate-950 rounded-xl p-5 border border-slate-800 space-y-4 font-mono text-xs">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <div className="flex items-center gap-2 text-slate-200 font-sans font-bold">
                    <Terminal className="w-4 h-4 text-emerald-400" />
                    <span>Quick 1-Minute Local Build</span>
                  </div>
                  <button
                    onClick={() => handleCopy('gcc -Wall -Wextra -O2 -std=c11 -o klondike_cli klondike.c main.c -lm && ./klondike_cli', 'quick-c')}
                    className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-[11px] font-sans flex items-center gap-1 border border-slate-700 transition-all"
                  >
                    {copiedCmd === 'quick-c' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedCmd === 'quick-c' ? 'Copied' : 'Copy 1-Liner'}</span>
                  </button>
                </div>

                <div className="space-y-3 text-slate-300">
                  <div>
                    <div className="text-slate-400 font-sans text-[11px] mb-1">1. Unzip the downloaded package:</div>
                    <div className="bg-slate-900 p-2.5 rounded border border-slate-800 text-emerald-300">
                      unzip klondike-c-engine.zip && cd klondike-c-engine
                    </div>
                  </div>

                  <div>
                    <div className="text-slate-400 font-sans text-[11px] mb-1">2. Run automated installer or Makefile:</div>
                    <div className="bg-slate-900 p-2.5 rounded border border-slate-800 text-emerald-300">
                      chmod +x install.sh && ./install.sh
                    </div>
                  </div>

                  <div>
                    <div className="text-slate-400 font-sans text-[11px] mb-1">3. Or build Desktop Raylib GUI (hardware-accelerated):</div>
                    <div className="bg-slate-900 p-2.5 rounded border border-slate-800 text-indigo-300">
                      make gui && ./klondike_gui
                    </div>
                  </div>
                </div>
              </div>

              {/* View Raw Source Button */}
              <div className="flex justify-end">
                <button
                  onClick={() => {
                    onClose();
                    onOpenCCode();
                  }}
                  className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5 font-semibold transition-colors"
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>Inspect Individual C Source Files &gt;</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: Node.js / React Source */}
          {activeTab === 'nodejs' && (
            <div className="space-y-5">
              <div className="bg-slate-950 rounded-xl p-5 border border-slate-800 space-y-4 font-mono text-xs">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <div className="flex items-center gap-2 text-slate-200 font-sans font-bold">
                    <Terminal className="w-4 h-4 text-amber-400" />
                    <span>Run Web App with Node.js & Vite</span>
                  </div>
                  <button
                    onClick={() => handleCopy('npm install && npm run build && npm run preview', 'quick-npm')}
                    className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-[11px] font-sans flex items-center gap-1 border border-slate-700 transition-all"
                  >
                    {copiedCmd === 'quick-npm' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedCmd === 'quick-npm' ? 'Copied' : 'Copy Commands'}</span>
                  </button>
                </div>

                <div className="space-y-3 text-slate-300">
                  <div>
                    <div className="text-slate-400 font-sans text-[11px] mb-1">1. Export code from AI Studio:</div>
                    <div className="text-slate-300 font-sans text-xs bg-slate-900 p-2.5 rounded border border-slate-800">
                      Click the <strong className="text-white">Settings / Export</strong> menu in AI Studio and select <strong className="text-amber-400">Export to ZIP</strong> or <strong className="text-amber-400">Export to GitHub</strong>.
                    </div>
                  </div>

                  <div>
                    <div className="text-slate-400 font-sans text-[11px] mb-1">2. Install dependencies & launch local dev server:</div>
                    <div className="bg-slate-900 p-2.5 rounded border border-slate-800 text-amber-300">
                      npm install<br />
                      npm run dev
                    </div>
                  </div>

                  <div>
                    <div className="text-slate-400 font-sans text-[11px] mb-1">3. Open in your local browser:</div>
                    <div className="bg-slate-900 p-2.5 rounded border border-slate-800 text-emerald-300">
                      http://localhost:3000
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-800 bg-slate-900/90">
          <p className="text-xs text-slate-400">
            Works completely offline once installed. Saved games, stats, and custom decks are stored securely on your device.
          </p>
          <button
            id="done-install-btn"
            onClick={onClose}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-bold border border-slate-700 transition-all"
          >
            Back to Game
          </button>
        </div>
      </div>
    </div>
  );
};
