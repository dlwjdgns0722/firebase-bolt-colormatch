import { ColorStop } from './types';

export const PALETTE: { name: string; rgb: string }[] = [
  { name: 'Crimson', rgb: '220,20,60' },
  { name: 'Coral', rgb: '255,127,80' },
  { name: 'Amber', rgb: '255,191,0' },
  { name: 'Gold', rgb: '255,215,0' },
  { name: 'Lime', rgb: '191,255,0' },
  { name: 'Forest', rgb: '34,139,34' },
  { name: 'Teal', rgb: '0,128,128' },
  { name: 'Sky', rgb: '135,206,235' },
  { name: 'Ocean', rgb: '0,119,190' },
  { name: 'Indigo', rgb: '75,0,130' },
  { name: 'Magenta', rgb: '255,0,255' },
  { name: 'Rose', rgb: '255,64,129' },
  { name: 'Slate', rgb: '112,128,144' },
  { name: 'Charcoal', rgb: '54,69,79' },
  { name: 'Sand', rgb: '194,178,128' },
  { name: 'Ivory', rgb: '255,255,240' },
];

export function rgbToHex(rgb: string): string {
  const [r, g, b] = rgb.split(',').map((v) => parseInt(v.trim(), 10));
  const toHex = (n: number) => n.toString(16).padStart(2, '0').toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function hexToRgb(hex: string): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.substring(0, 2), 16);
  const g = parseInt(clean.substring(2, 4), 16);
  const b = parseInt(clean.substring(4, 6), 16);
  return `${r},${g},${b}`;
}

export function normalizeRgb(input: string): string {
  // "R,G,B" 또는 "#RRGGBB" 둘 다 허용
  const trimmed = input.trim();
  if (trimmed.startsWith('#')) return hexToRgb(trimmed);
  return trimmed
    .split(',')
    .map((v) => parseInt(v.trim(), 10))
    .join(',');
}

export function totalPercent(stops: ColorStop[]): number {
  return stops.reduce((sum, s) => sum + s.percent, 0);
}

export function timeAgo(epochMs: number): string {
  const diff = Date.now() - epochMs;
  const sec = Math.floor(diff / 1000);
  if (sec < 60) return '방금 전';
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}분 전`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}시간 전`;
  const day = Math.floor(hr / 24);
  if (day < 30) return `${day}일 전`;
  return new Date(epochMs).toLocaleDateString('ko-KR');
}
