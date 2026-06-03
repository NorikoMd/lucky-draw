import { Clock, Trash2, Trophy, Award } from 'lucide-react';
import { HistoryRecord } from '../types';

interface HistoryLogsProps {
  records: HistoryRecord[];
  onClearHistory: () => void;
}

export default function HistoryLogs({ records, onClearHistory }: HistoryLogsProps) {
  return (
    <div className="bg-slate-900/60 rounded-3xl border border-slate-800/80 p-6 backdrop-blur-md shadow-xl flex flex-col h-full text-slate-200">
      <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-amber-500" />
          <h2 className="font-display font-semibold text-lg text-white">本次抽籤紀錄</h2>
        </div>
        {records.length > 0 && (
          <button
            onClick={onClearHistory}
            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-800 border border-transparent hover:border-slate-700/60 transition-all duration-200"
            title="清空紀錄"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto pr-1 min-h-[140px] max-h-[220px] md:max-h-[none]">
        {records.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center text-slate-600">
            <Award className="w-8 h-8 mb-2 opacity-30 text-rose-400" />
            <p className="text-xs">尚無任何抽籤結果</p>
            <p className="text-[10px] text-slate-700 mt-0.5">點擊開始按鈕來開啟命運的第一轉！</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {records.map((record, index) => (
              <div
                key={record.id}
                className="flex items-center justify-between p-3 rounded-2xl bg-slate-950/40 border border-slate-800/40 hover:bg-slate-950/60 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-7 h-7 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-[10px] font-mono font-bold text-amber-500 shadow-sm">
                      #{records.length - index}
                    </div>
                    <Trophy className="w-3 h-3 text-amber-400 absolute -top-1 -right-1" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white truncate max-w-[150px] md:max-w-xs">{record.winner}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5 flex items-center gap-1">
                      <span>{record.timestamp}</span>
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
