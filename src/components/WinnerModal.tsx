import { motion, AnimatePresence } from 'motion/react';
import { Trophy, UserMinus, Check, Sparkles, X } from 'lucide-react';
import { SectorItem } from '../types';

interface WinnerModalProps {
  isOpen: boolean;
  winnerItem: SectorItem | null;
  onClose: () => void;
  onRemoveWinner: (id: string) => void;
}

export default function WinnerModal({
  isOpen,
  winnerItem,
  onClose,
  onRemoveWinner,
}: WinnerModalProps) {
  if (!winnerItem) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop blurred filter click click to close */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
          />

          {/* Modal card content */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ 
              scale: 1, 
              opacity: 1, 
              y: 0,
              transition: { type: 'spring', damping: 20, stiffness: 260 } 
            }}
            exit={{ scale: 0.95, opacity: 0, y: 15 }}
            className="relative w-full max-w-md overflow-hidden rounded-3xl bg-slate-900 border border-slate-700/60 shadow-[0_20px_50px_rgba(30,41,59,0.9)] text-slate-100 z-10"
          >
            {/* Top Close icon */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white transition-colors duration-150"
              title="關閉"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Glowing top visual deck */}
            <div 
              className="h-32 flex items-center justify-center relative bg-gradient-to-b"
              style={{ 
                backgroundImage: `linear-gradient(to bottom, ${winnerItem.color}30, transparent)` 
              }}
            >
              <div 
                className="w-20 h-20 rounded-full flex items-center justify-center relative shadow-lg"
                style={{ backgroundColor: winnerItem.color }}
              >
                <Trophy className="w-10 h-10 text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.4)] animate-bounce" />
                <div className="absolute -inset-1 rounded-full border-2 border-white/40 animate-ping opacity-40" />
              </div>
            </div>

            {/* Winner descriptive textual block */}
            <div className="px-8 pb-8 pt-4 text-center">
              <span className="inline-flex items-center gap-1 py-1 px-3 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs font-semibold text-indigo-400 mb-3 uppercase tracking-wider">
                <Sparkles className="w-3 h-3" />
                CONGRATULATIONS
              </span>

              <h2 className="text-xl font-display font-medium text-slate-400">幸運得主誕生！</h2>
              
              {/* Highlight of the Winner's item name */}
              <div className="my-6 relative py-4 px-6 rounded-2xl bg-slate-950/50 border border-slate-800 shadow-inner group">
                <p 
                  className="text-2xl md:text-3xl font-display font-bold leading-normal truncate"
                  style={{ color: winnerItem.color }}
                >
                  {winnerItem.text}
                </p>
              </div>

              <p className="text-sm text-slate-400 mb-8 max-w-xs mx-auto">
                命運之輪在流暢的慢動作中完成了減速，恭喜抽出這個好結果！
              </p>

              {/* Functional Actions */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => {
                    onRemoveWinner(winnerItem.id);
                  }}
                  className="py-3 px-4 rounded-xl text-xs font-semibold bg-rose-950/20 hover:bg-rose-900/30 text-rose-300 border border-rose-500/20 hover:border-rose-500/40 transition-all duration-200 flex items-center justify-center gap-1.5 active:scale-95"
                >
                  <UserMinus className="w-3.5 h-3.5" />
                  <span>從名單剔除項目</span>
                </button>
                <button
                  onClick={onClose}
                  className="py-3 px-4 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white border border-indigo-400/20 shadow-lg shadow-indigo-600/20 transition-all duration-200 flex items-center justify-center gap-1.5 active:scale-95"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>保留項目並關閉</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
