export type BouquetType = 'classic' | 'crimson' | 'midnight' | 'pastel';

export type PaletteId = 'stargazer' | 'velvet' | 'champagne' | 'aurora' | 'sakura';

export type MusicStyle = 'nocturne' | 'ethereal' | 'musicbox' | 'off';

export type RenderMode = 'ascii' | 'particles';

export interface PaletteColors {
  id: PaletteId;
  name: string;
  swatch: [string, string, string];
  lilyCore: string;
  lilyMid: string;
  lilyEdge: string;
  lilySpot: string;
  roseSoft: string;
  roseSoftEdge: string;
  roseDeep: string;
  roseDeepEdge: string;
  paperLight: string;
  paperMid: string;
  paperShadow: string;
  ribbon: string;
  accentFlower: string;
  accentCenter: string;
  stem: string;
  leafLight: string;
  leafDark: string;
  ambientA: string;
  ambientB: string;
}

export interface GiftConfig {
  recipient: string;
  sender: string;
  message: string;
  palette: PaletteId;
  bouquetType: BouquetType;
  music: MusicStyle;
}

export interface TelemetryData {
  fps: number;
  particleCount: number;
  progress: number; // 0..1
  elapsedSeconds: number;
  phase: string;
  renderMode: RenderMode;
  cameraDistance: number;
  isPlaying: boolean;
}

export interface FlowerCenterMeta {
  id: number;
  position: [number, number, number];
  radius: number;
  color: string;
  kind: 'lily' | 'rose' | 'babysbreath';
}

export const FORMATION_DURATION = 14.5; // seconds
