export interface SectorItem {
  id: string;
  text: string;
  color: string;
  weight: number; // For advanced probability weight (default 1)
}

export interface PresetTemplate {
  name: string;
  emoji: string;
  values: string[];
}

export interface HistoryRecord {
  id: string;
  timestamp: string;
  winner: string;
}

export type ColorPaletteName = 'neon' | 'pastel' | 'sunset' | 'ocean' | 'carnival';

export interface WheelConfig {
  spinDuration: number; // in seconds
  soundEnabled: boolean;
  palette: ColorPaletteName;
  friction: number; // visual dampening
}
