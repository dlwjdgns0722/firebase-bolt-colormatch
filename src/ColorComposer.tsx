import { useState } from 'react';
import { ColorStop } from './types';
import { PALETTE, rgbToHex, normalizeRgb } from './colorUtils';
import { Plus, Trash2, Lock } from 'lucide-react';

interface Props {
  stops: ColorStop[];
  onChange: (stops: ColorStop[]) => void;
}

export default function ColorComposer({ stops, onChange }: Props) {
  const [mode, setMode] = useState<'palette' | 'rgb'>('palette');
  const [rgbInput, setRgbInput] = useState('255,99,71');
  const [activeIdx, setActiveIdx] = useState(0);

  const addStop = () => {
    onChange([...stops, { rgb: '0,0,0', percent: 0 }]);
    setActiveIdx(stops.length);
  };

  const removeStop = (idx: number) => {
    if (stops.length <= 2) return;
    onChange(stops.filter((_, i) => i !== idx));
    setActiveIdx(0);
  };

  const updateStop = (idx: number, patch: Partial<ColorStop>) => {
    onChange(stops.map((s, i) => (i === idx ? { ...s, ...patch } : s)));
  };

  const handlePercentChange = (idx: number, newPercent: number) => {
    newPercent = Math.max(0, Math.min(100, newPercent));
    const remaining = 100 - newPercent;
    const others = stops.filter((_, i) => i !== idx);
    const othersSum = others.reduce((sum, s) => sum + s.percent, 0);

    let next: number[];
    if (othersSum === 0) {
      // 나머지가 모두 0이면 균등 분배
      next = others.map(() => Math.floor(remaining / others.length));
      // 남은 몫을 첫 번째에 몰아서 합을 맞춤
      const diff = remaining - next.reduce((a, b) => a + b, 0);
      if (next.length > 0) next[0] += diff;
    } else {
      // 비례 분배 (소수점 기반)
      const raw = others.map((s) => (s.percent / othersSum) * remaining);
      next = raw.map((v) => Math.floor(v));
      // 반올림 오차 보정: 가장 큰 몫에서 조정
      const assigned = next.reduce((a, b) => a + b, 0);
      const diff = remaining - assigned;
      if (diff !== 0 && next.length > 0) {
        const largest = raw.indexOf(Math.max(...raw));
        next[largest] += diff;
      }
    }

    const result = stops.map((s, i) => {
      if (i === idx) return { ...s, percent: newPercent };
      const otherIdx = i < idx ? i : i - 1;
      return { ...s, percent: next[otherIdx] };
    });
    onChange(result);
  };

  const applyColor = (rgb: string) => {
    updateStop(activeIdx, { rgb });
  };

  const applyRgbInput = () => {
    try {
      const normalized = normalizeRgb(rgbInput);
      applyColor(normalized);
    } catch {
      alert('RGB 값을 R,G,B 또는 #RRGGBB 형태로 입력해주세요.');
    }
  };

  return (
    <div className="space-y-4">
      {/* 미리보기 막대 */}
      <div>
        <p className="mb-1.5 text-xs font-medium text-slate-500">미리보기</p>
        <div className="flex h-12 w-full overflow-hidden rounded-xl shadow-inner ring-1 ring-slate-200">
          {stops.map((s, i) => (
            <div
              key={i}
              style={{
                backgroundColor: `rgb(${s.rgb})`,
                width: `${s.percent}%`,
              }}
              title={`${rgbToHex(s.rgb)} · ${s.percent}%`}
            />
          ))}
        </div>
      </div>

      {/* 각 색 슬롯 */}
      <div className="space-y-2">
        {stops.map((stop, idx) => (
          <div
            key={idx}
            className={`flex items-center gap-3 rounded-xl border p-2.5 transition ${
              activeIdx === idx
                ? 'border-slate-900 bg-slate-50'
                : 'border-slate-200 bg-white'
            }`}
          >
            <button
              type="button"
              onClick={() => setActiveIdx(idx)}
              className="h-9 w-9 shrink-0 rounded-lg ring-1 ring-slate-300"
              style={{ backgroundColor: `rgb(${stop.rgb})` }}
              aria-label="색 선택"
            />
            <input
              type="text"
              value={rgbToHex(stop.rgb)}
              onChange={(e) => updateStop(idx, { rgb: normalizeRgb(e.target.value) })}
              className="w-24 rounded-lg border border-slate-200 px-2 py-1.5 text-sm font-mono"
            />
            <div className="flex flex-1 items-center gap-2">
              <input
                type="range"
                min={0}
                max={100}
                value={stop.percent}
                onChange={(e) => handlePercentChange(idx, Number(e.target.value))}
                className="flex-1 accent-slate-900"
              />
              <span className="w-10 text-right text-sm tabular-nums text-slate-600">
                {stop.percent}%
              </span>
            </div>
            <button
              type="button"
              onClick={() => removeStop(idx)}
              disabled={stops.length <= 2}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-500 disabled:cursor-not-allowed disabled:opacity-30"
              aria-label="색 삭제"
            >
              {stops.length <= 2 ? <Lock size={16} /> : <Trash2 size={16} />}
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={addStop}
        className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 py-2.5 text-sm font-medium text-slate-500 transition hover:border-slate-400 hover:bg-slate-50"
      >
        <Plus size={16} /> 색 추가
      </button>

      {/* 색 선택 방식 */}
      <div className="space-y-3">
        <div className="flex gap-1 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setMode('palette')}
            className={`flex-1 rounded-md py-1.5 text-sm font-medium transition ${
              mode === 'palette' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
            }`}
          >
            파레트
          </button>
          <button
            type="button"
            onClick={() => setMode('rgb')}
            className={`flex-1 rounded-md py-1.5 text-sm font-medium transition ${
              mode === 'rgb' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
            }`}
          >
            RGB 입력
          </button>
        </div>

        {mode === 'palette' ? (
          <div className="grid grid-cols-8 gap-2">
            {PALETTE.map((c) => (
              <button
                key={c.rgb}
                type="button"
                onClick={() => applyColor(c.rgb)}
                title={`${c.name} · ${rgbToHex(c.rgb)}`}
                className="aspect-square rounded-lg ring-1 ring-slate-200 transition hover:scale-110 hover:ring-2 hover:ring-slate-900"
                style={{ backgroundColor: `rgb(${c.rgb})` }}
              />
            ))}
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={rgbInput}
              onChange={(e) => setRgbInput(e.target.value)}
              placeholder="255,99,71 또는 #FF6347"
              className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono"
            />
            <button
              type="button"
              onClick={applyRgbInput}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700"
            >
              적용
            </button>
          </div>
        )}
        <p className="text-xs text-slate-400">
          선택된 색칸: <span className="font-semibold text-slate-600">#{activeIdx + 1}</span> · 비율 합계가 100%가 되도록 조정해주세요.
        </p>
      </div>
    </div>
  );
}
