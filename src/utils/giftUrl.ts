import { BouquetType, GiftConfig, MusicStyle, PaletteColors, PaletteId } from '../types';

export const PALETTES: Record<PaletteId, PaletteColors> = {
  stargazer: {
    id: 'stargazer',
    name: 'Stargazer Pink',
    swatch: ['#ff4f8b', '#ffb8cf', '#9c1438'],
    lilyCore: '#ff2f76',
    lilyMid: '#ff7fa9',
    lilyEdge: '#fff6f9',
    lilySpot: '#6d0728',
    roseSoft: '#f49cb8',
    roseSoftEdge: '#ffe4ed',
    roseDeep: '#7f0e2c',
    roseDeepEdge: '#d93860',
    paperLight: '#ffdbe6',
    paperMid: '#f0b2c5',
    paperShadow: '#8c4c63',
    ribbon: '#fffafd',
    accentFlower: '#fffdf9',
    accentCenter: '#ffd87a',
    stem: '#1f5a38',
    leafLight: '#3d8f56',
    leafDark: '#123823',
    ambientA: '#d9efff',
    ambientB: '#7ab8ff',
  },
  velvet: {
    id: 'velvet',
    name: 'Crimson Velvet',
    swatch: ['#d91e41', '#ff708c', '#5e0619'],
    lilyCore: '#c80f38',
    lilyMid: '#f24a6f',
    lilyEdge: '#ffeaf0',
    lilySpot: '#420312',
    roseSoft: '#d64564',
    roseSoftEdge: '#ffb8c9',
    roseDeep: '#590517',
    roseDeepEdge: '#b8183b',
    paperLight: '#f5d2da',
    paperMid: '#c48697',
    paperShadow: '#5e2b3a',
    ribbon: '#fff6f2',
    accentFlower: '#fff8f5',
    accentCenter: '#ffcf6b',
    stem: '#1a4f34',
    leafLight: '#2f7a4e',
    leafDark: '#0e2d1e',
    ambientA: '#ffe0e8',
    ambientB: '#ff7aa0',
  },
  champagne: {
    id: 'champagne',
    name: 'Champagne Gold',
    swatch: ['#ffd7a8', '#fff4e3', '#e08e79'],
    lilyCore: '#ff967d',
    lilyMid: '#ffd0b8',
    lilyEdge: '#fffcf7',
    lilySpot: '#9e3e2f',
    roseSoft: '#f2c5b0',
    roseSoftEdge: '#fff7f0',
    roseDeep: '#b85c4f',
    roseDeepEdge: '#f5a892',
    paperLight: '#fff0e0',
    paperMid: '#debca1',
    paperShadow: '#7d5b48',
    ribbon: '#fffdf7',
    accentFlower: '#ffffff',
    accentCenter: '#ffd86e',
    stem: '#2e5940',
    leafLight: '#5a8f6a',
    leafDark: '#1b3828',
    ambientA: '#fff2d1',
    ambientB: '#ffc294',
  },
  aurora: {
    id: 'aurora',
    name: 'Midnight Aurora',
    swatch: ['#b784ff', '#7ed6ff', '#ff7eb6'],
    lilyCore: '#b04cff',
    lilyMid: '#e08aff',
    lilyEdge: '#f0f8ff',
    lilySpot: '#3b0b73',
    roseSoft: '#c59bff',
    roseSoftEdge: '#e6f2ff',
    roseDeep: '#4c2685',
    roseDeepEdge: '#7bc6ff',
    paperLight: '#d9d4ff',
    paperMid: '#8a85c7',
    paperShadow: '#342e61',
    ribbon: '#f5fbff',
    accentFlower: '#eef9ff',
    accentCenter: '#a8f0ff',
    stem: '#184e4a',
    leafLight: '#2f9687',
    leafDark: '#0d2e2d',
    ambientA: '#c4f0ff',
    ambientB: '#a682ff',
  },
  sakura: {
    id: 'sakura',
    name: 'Sakura Mist',
    swatch: ['#ffc4d6', '#fff0f5', '#f279a1'],
    lilyCore: '#ff709e',
    lilyMid: '#ffbed4',
    lilyEdge: '#ffffff',
    lilySpot: '#9e2853',
    roseSoft: '#ffd1df',
    roseSoftEdge: '#ffffff',
    roseDeep: '#d96c91',
    roseDeepEdge: '#ffbfd5',
    paperLight: '#ffe8ef',
    paperMid: '#f2c4d4',
    paperShadow: '#9e6b7d',
    ribbon: '#ffffff',
    accentFlower: '#fff9fc',
    accentCenter: '#ffe48f',
    stem: '#2c6646',
    leafLight: '#58a374',
    leafDark: '#193d29',
    ambientA: '#ffe8f2',
    ambientB: '#a8d5ff',
  },
};

export const BOUQUET_TYPES: { id: BouquetType; label: string; description: string }[] = [
  { id: 'classic', label: 'Stargazer & Rose', description: 'Lilies, pink & red roses, baby’s breath' },
  { id: 'crimson', label: 'Eternal Roses', description: 'Lush dome of velvet roses & buds' },
  { id: 'midnight', label: 'Lily Cascade', description: 'Dramatic stargazer lilies & airy sprigs' },
  { id: 'pastel', label: 'Pastel Garden', description: 'Balanced soft blossoms & delicate greens' },
];

export const DEFAULT_GIFT: GiftConfig = {
  recipient: '',
  sender: '',
  message: 'Flowers for you, that will never wilt.',
  palette: 'stargazer',
  bouquetType: 'classic',
  music: 'nocturne',
};

const VALID_PALETTES = new Set<PaletteId>(['stargazer', 'velvet', 'champagne', 'aurora', 'sakura']);
const VALID_TYPES = new Set<BouquetType>(['classic', 'crimson', 'midnight', 'pastel']);
const VALID_MUSIC = new Set<MusicStyle>(['nocturne', 'ethereal', 'musicbox', 'off']);

export function encodeGiftConfig(config: GiftConfig): string {
  const payload: Record<string, string> = {};
  if (config.recipient.trim()) payload.r = config.recipient.trim().slice(0, 60);
  if (config.sender.trim()) payload.s = config.sender.trim().slice(0, 60);
  if (config.message.trim() && config.message.trim() !== DEFAULT_GIFT.message) {
    payload.m = config.message.trim().slice(0, 220);
  }
  if (config.palette !== DEFAULT_GIFT.palette) payload.p = config.palette;
  if (config.bouquetType !== DEFAULT_GIFT.bouquetType) payload.b = config.bouquetType;
  if (config.music !== DEFAULT_GIFT.music) payload.a = config.music;

  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeGiftConfig(encoded: string): GiftConfig {
  try {
    const padded = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const padLen = (4 - (padded.length % 4)) % 4;
    const binary = atob(padded + '='.repeat(padLen));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const data = JSON.parse(json) as Record<string, unknown>;

    const palette = typeof data.p === 'string' && VALID_PALETTES.has(data.p as PaletteId)
      ? (data.p as PaletteId)
      : DEFAULT_GIFT.palette;
    const bouquetType = typeof data.b === 'string' && VALID_TYPES.has(data.b as BouquetType)
      ? (data.b as BouquetType)
      : DEFAULT_GIFT.bouquetType;
    const music = typeof data.a === 'string' && VALID_MUSIC.has(data.a as MusicStyle)
      ? (data.a as MusicStyle)
      : DEFAULT_GIFT.music;

    return {
      recipient: typeof data.r === 'string' ? data.r.slice(0, 60) : '',
      sender: typeof data.s === 'string' ? data.s.slice(0, 60) : '',
      message: typeof data.m === 'string' && data.m.trim() ? data.m.slice(0, 220) : DEFAULT_GIFT.message,
      palette,
      bouquetType,
      music,
    };
  } catch {
    return { ...DEFAULT_GIFT };
  }
}

export function loadGiftFromUrl(): { config: GiftConfig; isSharedGift: boolean } {
  if (typeof window === 'undefined') {
    return { config: { ...DEFAULT_GIFT }, isSharedGift: false };
  }
  const params = new URLSearchParams(window.location.search);
  const queryGift = params.get('g');
  if (queryGift) {
    return { config: decodeGiftConfig(queryGift), isSharedGift: true };
  }
  const hash = window.location.hash;
  if (hash.startsWith('#g=')) {
    return { config: decodeGiftConfig(hash.slice(3)), isSharedGift: true };
  }
  return { config: { ...DEFAULT_GIFT }, isSharedGift: false };
}

export function buildShareUrl(config: GiftConfig): string {
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  const encoded = encodeGiftConfig(config);
  if (encoded && encoded !== 'e30') {
    url.searchParams.set('g', encoded);
  }
  return url.toString();
}
