import React, { useState } from 'react';
import { 
  Palette, 
  Sparkles, 
  Plus, 
  Trash2, 
  ListPlus, 
  HelpCircle, 
  Zap, 
  AlertCircle 
} from 'lucide-react';
import { SectorItem, WheelConfig, PresetTemplate, ColorPaletteName } from '../types';

interface WheelSettingsProps {
  items: SectorItem[];
  setItems: (items: SectorItem[]) => void;
  config: WheelConfig;
  setConfig: React.Dispatch<React.SetStateAction<WheelConfig>>;
  colorPalettes: Record<ColorPaletteName, string[]>;
}

// Default system presets
export const SYSTEM_PRESETS: PresetTemplate[] = [
  {
    name: '數字代表 1-10',
    emoji: '🔢',
    values: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'],
  },
  {
    name: '今天吃什麼',
    emoji: '🍕',
    values: ['滷肉飯', '火鍋', '百元便當', '迴轉壽司', '義大利麵', '日式拉麵', '麥當勞', '鐵板燒', '鹹酥雞', '溫沙拉'],
  },
  {
    name: '真心話大冒險',
    emoji: '🔥',
    values: [
      '真心話：上次哭是什麼時候？',
      '真心話：在場你最喜歡誰？',
      '大冒險：大聲說出我的三個優點',
      '大冒險：搞笑模仿怪獸 10 秒',
      '真心話：說一件你最尷尬的秘密',
      '大冒險：學貓叫直到這局結束',
      '大冒險：幫左邊的人揉肩一分鐘'
    ],
  },
  {
    name: '聚會遊戲：誰要買單',
    emoji: '💸',
    values: ['老闆大方請客', '在場所有人 AA 制', '抽中者全額買單', '左邊鄰居請客', '右邊鄰居買單', '壽星一人免單'],
  },
  {
    name: '真心話處罰券',
    emoji: '👾',
    values: ['高歌一曲 30 秒', '仰臥起坐 10 下', '生吞一片檸檬', '喝下一整杯溫水', '分享自己的黑歷史', '學大猩猩大吼'],
  }
];

export default function WheelSettings({
  items,
  setItems,
  config,
  setConfig,
  colorPalettes,
}: WheelSettingsProps) {
  const [rawInput, setRawInput] = useState('');
  const [newItemText, setNewItemText] = useState('');
  const [activeTab, setActiveTab] = useState<'items' | 'bulk' | 'presets'>('items');

  // Trigger loading presets
  const loadPreset = (preset: PresetTemplate) => {
    const palette = colorPalettes[config.palette];
    const newItems = preset.values.map((val, index) => ({
      id: Math.random().toString(36).substr(2, 9),
      text: val.trim(),
      color: palette[index % palette.length],
      weight: 1,
    }));
    setItems(newItems);
  };

  // Replace active items with current custom palette
  const applyPalette = (paletteName: ColorPaletteName) => {
    setConfig((prev) => ({ ...prev, palette: paletteName }));
    const selectedPaletteColors = colorPalettes[paletteName];
    setItems(
      items.map((item, index) => ({
        ...item,
        color: selectedPaletteColors[index % selectedPaletteColors.length],
      }))
    );
  };

  // Add individual new item
  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemText.trim()) return;

    const selectedPaletteColors = colorPalettes[config.palette];
    const newItem: SectorItem = {
      id: Math.random().toString(36).substr(2, 9),
      text: newItemText.trim(),
      color: selectedPaletteColors[items.length % selectedPaletteColors.length],
      weight: 1,
    };

    setItems([...items, newItem]);
    setNewItemText('');
  };

  // Delete individual item
  const handleDeleteItem = (id: string) => {
    const filtered = items.filter((item) => item.id !== id);
    // Re-apply palette coloring sequentially so it looks premium
    const selectedPaletteColors = colorPalettes[config.palette];
    const recolored = filtered.map((item, index) => ({
      ...item,
      color: selectedPaletteColors[index % selectedPaletteColors.length],
    }));
    setItems(recolored);
  };

  // Process bulk input via comma or line feed
  const handleBulkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawInput.trim()) return;

    // Split either by comma (English/Chinese) or linebreaks
    const list = rawInput
      .split(/[,，\n]/)
      .map((item) => item.trim())
      .filter((item) => item.length > 0);

    if (list.length === 0) return;

    const selectedPaletteColors = colorPalettes[config.palette];
    const newItems = list.map((val, index) => ({
      id: Math.random().toString(36).substr(2, 9),
      text: val,
      color: selectedPaletteColors[index % selectedPaletteColors.length],
      weight: 1,
    }));

    setItems(newItems);
    setRawInput('');
    setActiveTab('items'); // Redirect back to interactive list view
  };

  // Clear all list items
  const clearAll = () => {
    setItems([]);
  };

  return (
    <div className="flex flex-col h-full bg-slate-900/60 rounded-3xl border border-slate-800/80 p-6 backdrop-blur-md shadow-xl text-slate-200">
      <div className="flex items-center gap-2 pb-4 mb-4 border-b border-slate-800">
        <Palette className="w-5 h-5 text-indigo-400" />
        <h2 className="font-display font-semibold text-lg text-white">轉盤與獎品設定</h2>
      </div>

      {/* Tabs Menu Navigation */}
      <div className="grid grid-cols-3 gap-1 p-1 bg-slate-950/60 rounded-xl mb-4 text-xs font-medium">
        <button
          onClick={() => setActiveTab('items')}
          className={`py-2 px-3 rounded-lg transition-all duration-200 ${
            activeTab === 'items'
              ? 'bg-indigo-600 text-white shadow-soft'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          即時清單 ({items.length})
        </button>
        <button
          onClick={() => setActiveTab('bulk')}
          className={`py-2 px-3 rounded-lg transition-all duration-200 ${
            activeTab === 'bulk'
              ? 'bg-indigo-600 text-white shadow-soft'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          批次輸入
        </button>
        <button
          onClick={() => setActiveTab('presets')}
          className={`py-2 px-3 rounded-lg transition-all duration-200 ${
            activeTab === 'presets'
              ? 'bg-indigo-600 text-white shadow-soft'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          內建範本
        </button>
      </div>

      {/* Panel View Area based on Active Tab */}
      <div className="flex-1 overflow-y-auto mb-6 pr-1 min-h-[220px] max-h-[360px] md:max-h-[none]">
        {/* TAB 1: ACTIVE TAGS LIST */}
        {activeTab === 'items' && (
          <div className="space-y-4">
            <form onSubmit={handleAddItem} className="flex gap-2">
              <input
                type="text"
                value={newItemText}
                onChange={(e) => setNewItemText(e.target.value)}
                placeholder="新增選項名稱 (例如：牛排)"
                maxLength={25}
                className="flex-1 bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-indigo-500 text-white placeholder-slate-500 transition-colors"
              />
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-500 text-white p-2 rounded-xl border border-indigo-400/20 transition-colors duration-200 active:scale-95 flex items-center justify-center.w-10 h-10"
                title="新增獎項選項"
              >
                <Plus className="w-5 h-5" />
              </button>
            </form>

            {items.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 px-4 text-center rounded-2xl bg-slate-950/20 border border-dashed border-slate-800">
                <AlertCircle className="w-8 h-8 text-slate-600 mb-2" />
                <p className="text-sm text-slate-500">目前沒有任何選項</p>
                <p className="text-xs text-slate-600 mt-1">請在上方新增，或前往「內建範本」一鍵匯入</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
                {items.map((item, index) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-2.5 bg-slate-950/40 rounded-xl border border-slate-800/60 hover:border-slate-800 hover:bg-slate-950/60 transition-all duration-150 group"
                  >
                    <div className="flex items-center gap-3">
                      {/* Color Dot Tag */}
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white/20 shadow-sm shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-xs text-slate-500 w-5">#{index + 1}</span>
                      <p className="text-sm text-slate-200 font-medium truncate max-w-[140px] md:max-w-xs">{item.text}</p>
                    </div>
                    <button
                      onClick={() => handleDeleteItem(item.id)}
                      className="p-1 rounded bg-slate-900 border border-slate-800/60 text-slate-400 hover:text-rose-400 hover:border-rose-500/30 hover:bg-rose-950/20 transition-all duration-150"
                      title="刪除此項目"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {items.length > 0 && (
              <button
                onClick={clearAll}
                className="w-full py-2 px-3 text-xs font-semibold text-rose-400 hover:text-white bg-rose-950/10 hover:bg-rose-600/20 rounded-xl border border-rose-500/10 transition-colors duration-200"
              >
                清除所有選項內容 ({items.length})
              </button>
            )}
          </div>
        )}

        {/* TAB 2: BULK INPUT TEXTAREA */}
        {activeTab === 'bulk' && (
          <form onSubmit={handleBulkSubmit} className="space-y-4">
            <div className="text-xs text-slate-400 space-y-1">
              <p className="font-semibold text-slate-300">💡 快速批次輸入說明：</p>
              <p>請輸入多個選項名稱，彼此使用「中文逗號、英文逗號」或「換行」區隔。</p>
            </div>
            <textarea
              value={rawInput}
              onChange={(e) => setRawInput(e.target.value)}
              placeholder="例如: 蘋果, 柳橙, 香蕉, 鳳梨, 草莓..."
              rows={5}
              className="w-full bg-slate-950/80 border border-slate-800 rounded-2xl p-4 text-sm focus:outline-none focus:border-indigo-500 text-white placeholder-slate-600 leading-relaxed font-sans"
            />
            <button
              type="submit"
              disabled={!rawInput.trim()}
              className={`w-full py-3 rounded-2xl font-bold flex items-center justify-center gap-2 border text-sm transition-colors duration-200 ${
                rawInput.trim()
                  ? 'bg-indigo-600 hover:bg-indigo-500 border-indigo-400/20 text-white'
                  : 'bg-slate-800 border-slate-700 text-slate-500 cursor-not-allowed'
              }`}
            >
              <ListPlus className="w-4 h-4" />
              <span>匯入並更新轉盤選項</span>
            </button>
          </form>
        )}

        {/* TAB 3: TEMPLATES SELECTOR */}
        {activeTab === 'presets' && (
          <div className="space-y-2.5">
            <p className="text-xs text-slate-400 font-semibold mb-1">選擇以下趣味範本，一鍵套用：</p>
            {SYSTEM_PRESETS.map((preset) => (
              <button
                key={preset.name}
                onClick={() => loadPreset(preset)}
                className="w-full p-3 bg-slate-950/40 rounded-2xl border border-slate-800/80 hover:border-indigo-500/40 hover:bg-indigo-950/10 text-left transition-all duration-200 flex items-center justify-between group"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{preset.emoji}</span>
                  <div>
                    <h3 className="text-sm font-semibold text-white group-hover:text-indigo-400 transition-colors">{preset.name}</h3>
                    <p className="text-xs text-slate-500 mt-0.5 truncate max-w-[200px]">{preset.values.join(', ')}</p>
                  </div>
                </div>
                <span className="text-xs bg-slate-800 group-hover:bg-indigo-900 group-hover:text-indigo-300 py-1 px-2.5 rounded-lg text-slate-400 transition-colors">
                  {preset.values.length} 項
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Dynamic Color Palette & Spinning Params Control Block */}
      <div className="pt-4 border-t border-slate-800 space-y-4">
        {/* Style selection */}
        <div>
          <div className="flex items-center gap-1.5 mb-2.5 text-xs font-semibold text-slate-400">
            <Palette className="w-3.5 h-3.5 text-indigo-400" />
            <span>轉盤顏色風格</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(colorPalettes) as ColorPaletteName[]).map((paletteName) => {
              const active = config.palette === paletteName;
              return (
                <button
                  key={paletteName}
                  onClick={() => applyPalette(paletteName)}
                  className={`flex items-center gap-1.5 p-1.5 px-3 rounded-xl border text-xs font-medium capitalize transition-all duration-200 ${
                    active
                      ? 'bg-indigo-600/30 border-indigo-500 text-white shadow-soft'
                      : 'bg-slate-950/40 border-slate-800/80 text-slate-400 hover:text-white hover:border-slate-700'
                  }`}
                >
                  <div className="flex -space-x-1.5">
                    {colorPalettes[paletteName].slice(0, 3).map((col, i) => (
                      <span
                        key={i}
                        className="w-2.5 h-2.5 rounded-full border border-slate-900 shrink-0"
                        style={{ backgroundColor: col }}
                      />
                    ))}
                  </div>
                  <span className="text-xs leading-none">
                    {paletteName === 'neon' ? '電競霓虹' :
                     paletteName === 'pastel' ? '馬卡龍' :
                     paletteName === 'sunset' ? '落日微醺' :
                     paletteName === 'ocean' ? '沁涼蔚藍' : '魔幻嘉年華'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Rotation duration parameter */}
        <div>
          <div className="flex items-center justify-between mb-1.5 text-xs font-semibold text-slate-400">
            <div className="flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>抽籤旋轉時間</span>
            </div>
            <span className="text-amber-400 text-[11px] font-mono font-bold">
              {config.spinDuration} 秒
            </span>
          </div>
          <input
            type="range"
            min={3}
            max={10}
            step={1}
            value={config.spinDuration}
            onChange={(e) => {
              const val = parseInt(e.target.value);
              setConfig((prev) => ({ ...prev, spinDuration: val }));
            }}
            className="w-full accent-indigo-500 bg-slate-950 rounded-lg h-1.5 outline-none cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-600 px-1 mt-1 font-semibold">
            <span>3秒 (極速)</span>
            <span>6秒 (適中)</span>
            <span>10秒 (最期待)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
