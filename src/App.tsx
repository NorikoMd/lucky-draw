/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Sparkles, HelpCircle, Compass, ExternalLink } from 'lucide-react';
import { SectorItem, WheelConfig, HistoryRecord, ColorPaletteName } from './types';
import LuckyWheel from './components/LuckyWheel';
import WheelSettings from './components/WheelSettings';
import WinnerModal from './components/WinnerModal';
import HistoryLogs from './components/HistoryLogs';

// Elegant default palette values
const COLOR_PALETTES: Record<ColorPaletteName, string[]> = {
  neon: [
    '#3b82f6', // blue
    '#f43f5e', // rose
    '#a855f7', // purple
    '#10b981', // green
    '#f97316', // orange
    '#ec4899', // pink
    '#06b6d4', // cyan
    '#eab308', // amber
  ],
  pastel: [
    '#fecdd3', // soft pink
    '#fed7aa', // soft peach
    '#fef08a', // soft lemon
    '#bbf7d0', // soft mint
    '#bfdbfe', // soft sky blue
    '#ddd6fe', // soft lavender
    '#f5d0fe', // soft violet
  ],
  sunset: [
    '#f43f5e', // deep ruby
    '#f97316', // bright orange
    '#f59e0b', // warm amber
    '#ec4899', // deep hot pink
    '#c026d3', // gold-magenta
    '#ea580c', // rust sun
  ],
  ocean: [
    '#0369a1', // sea deep blue
    '#0284c7', // light wave
    '#0ea5e9', // sky cyan
    '#06b6d4', // electric cyan
    '#0d9488', // calm teal
    '#14b8a6', // turquoise mint
  ],
  carnival: [
    '#dc2626', // imperial red
    '#ca8a04', // golden shine
    '#0d9488', // classic teal
    '#1e40af', // royal blue
    '#16a34a', // forest green
    '#9333ea', // circus violet
  ],
};

const DEFAULT_ITEMS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];

export default function App() {
  const [items, setItems] = useState<SectorItem[]>([]);
  const [config, setConfig] = useState<WheelConfig>({
    spinDuration: 5,
    soundEnabled: true,
    palette: 'neon',
    friction: 0.985,
  });
  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const [winnerItem, setWinnerItem] = useState<SectorItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSpinning, setIsSpinning] = useState(false);

  // Initialize with standard numbers 1-10 on initial mount
  useEffect(() => {
    const paletteColors = COLOR_PALETTES[config.palette];
    const initialSectors = DEFAULT_ITEMS.map((label, index) => ({
      id: Math.random().toString(36).substr(2, 9),
      text: label,
      color: paletteColors[index % paletteColors.length],
      weight: 1,
    }));
    setItems(initialSectors);
  }, []);

  // Handle when spin completes
  const handleDrawComplete = (winnerIndex: number, item: SectorItem) => {
    setWinnerItem(item);
    setIsModalOpen(true);

    // Save winner to history log
    const now = new Date();
    const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const newRecord: HistoryRecord = {
      id: Math.random().toString(36).substr(2, 9),
      winner: item.text,
      timestamp: timeString,
    };
    setHistory((prev) => [newRecord, ...prev]);

    // Launch beautiful canvas-confetti sparks from left, right and center
    try {
      // Direct center blast
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 }
      });
      
      // Side sprays for maximum aesthetics
      setTimeout(() => {
        confetti({
          particleCount: 60,
          angle: 60,
          spread: 55,
          origin: { x: 0, y: 0.8 }
        });
      }, 150);

      setTimeout(() => {
        confetti({
          particleCount: 60,
          angle: 120,
          spread: 55,
          origin: { x: 1, y: 0.8 }
        });
      }, 300);
    } catch (e) {
      console.warn('Confetti effect failed:', e);
    }
  };

  // Immediate action: remove winner from the list and close dialog
  const handleRemoveWinner = (id: string) => {
    const updated = items.filter((it) => it.id !== id);
    const paletteColors = COLOR_PALETTES[config.palette];
    
    // Re-apply sequential colors so formatting stays perfectly tidy
    const recolored = updated.map((it, idx) => ({
      ...it,
      color: paletteColors[idx % paletteColors.length],
    }));

    setItems(recolored);
    setIsModalOpen(false);
    setWinnerItem(null);
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-indigo-600/50 selection:text-white leading-relaxed antialiased">
      
      {/* Decorative background glows */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full filter blur-3xl -z-10 pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-rose-500/5 rounded-full filter blur-3xl -z-10 pointer-events-none" />

      {/* Main Container */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-8 md:py-12 flex flex-col justify-center">
        
        {/* Header Title Section */}
        <header className="text-center mb-8 md:mb-12 flex flex-col items-center">
          <div className="inline-flex items-center gap-2 py-1 px-3.5 rounded-full bg-slate-900 border border-slate-800 text-slate-400 text-xs mb-3 font-medium select-none shadow-sm shadow-black">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>互動式 Canvas 抽籤模擬系統</span>
          </div>
          <h1 className="font-display font-bold text-3xl md:text-4xl lg:text-5xl tracking-normal text-white drop-shadow-md">
            幸運抽籤大轉盤
          </h1>
          <p className="text-sm text-slate-400 mt-2.5 max-w-lg">
            流暢精美的 3D 質感轉盤與物理減速音效，支援動態比例設定、客製化霓虹配色及多輪抽籤剔除。
          </p>
        </header>

        {/* Bento Grid Application Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT COMPONENT: LUCKY DRAW CANVAS WHEEL VIEWPORT */}
          <section className="lg:col-span-7 flex flex-col items-center justify-center bg-slate-900/40 rounded-3xl border border-slate-800/80 p-4 md:p-8 backdrop-blur-md shadow-xl h-full lg:sticky lg:top-8 min-h-[460px] md:min-h-[580px]">
            <LuckyWheel
              items={items}
              config={config}
              setConfig={setConfig}
              onDrawComplete={handleDrawComplete}
              isSpinning={isSpinning}
              setIsSpinning={setIsSpinning}
            />
          </section>

          {/* RIGHT COLUMNS: CONTROLS, SETTINGS AND HISTORY LOGS */}
          <section className="lg:col-span-5 flex flex-col gap-6 h-full justify-between">
            <div className="flex-1">
              <WheelSettings
                items={items}
                setItems={setItems}
                config={config}
                setConfig={setConfig}
                colorPalettes={COLOR_PALETTES}
              />
            </div>
            
            <div className="shrink-0 mt-2">
              <HistoryLogs
                records={history}
                onClearHistory={handleClearHistory}
              />
            </div>
          </section>

        </div>
      </main>

      {/* Decorative footer */}
      <footer className="w-full text-center py-6 mt-12 border-t border-slate-900 text-xs text-slate-600 font-medium">
        <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <p>© 2026 幸運輪盤。由 Google AI Studio 精心傾力打造。</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 hover:text-slate-400 transition-colors cursor-help">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>使用說明</span>
            </span>
          </div>
        </div>
      </footer>

      {/* WINNER POPUP MODAL CELEBRATOR */}
      <WinnerModal
        isOpen={isModalOpen}
        winnerItem={winnerItem}
        onClose={() => {
          setIsModalOpen(false);
          setWinnerItem(null);
        }}
        onRemoveWinner={handleRemoveWinner}
      />
    </div>
  );
}
