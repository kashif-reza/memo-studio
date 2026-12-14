import React, { useMemo, useRef, useState } from 'react';
import { Copy, Download, Dices, Heart, Search, Trash2 } from 'lucide-react';
import {
  UNICODE_EMOJI_CATEGORIES,
  UNICODE_EMOJI_LIBRARY,
} from '../utils/unicodeEmojiCatalog';

interface MixLayer {
  id: number;
  char: string;
  size: number; // percent of canvas
  x: number; // percent
  y: number; // percent
  rotation: number; // degrees
}

interface EmojiMixerProps {
  favoriteCombinations: string[];
  onToggleFavoriteCombination: (combo: string) => void;
  onRecordEmojiUse: (char: string) => void;
  onToast: (message: string, type?: 'success' | 'info' | 'error') => void;
}

const BACKGROUNDS = [
  { id: 'peach', label: 'Peach', css: 'linear-gradient(135deg,#ffe4e6,#fecdd3 55%,#fda4af)', from: '#ffe4e6', to: '#fda4af' },
  { id: 'sunny', label: 'Sunny', css: 'linear-gradient(135deg,#fef9c3,#fde68a 55%,#f59e0b)', from: '#fef9c3', to: '#f59e0b' },
  { id: 'mint', label: 'Mint', css: 'linear-gradient(135deg,#d1fae5,#99f6e4 55%,#2dd4bf)', from: '#d1fae5', to: '#2dd4bf' },
  { id: 'sky', label: 'Sky', css: 'linear-gradient(135deg,#e0f2fe,#ddd6fe 55%,#a78bfa)', from: '#e0f2fe', to: '#a78bfa' },
  { id: 'night', label: 'Night', css: 'linear-gradient(135deg,#1e293b,#0f172a 60%,#312e81)', from: '#1e293b', to: '#312e81' },
  { id: 'brand', label: 'MEMO Red', css: 'linear-gradient(135deg,#FF4925,#FF004C 60%,#b8003a)', from: '#FF4925', to: '#b8003a' },
  { id: 'plain', label: 'Plain', css: 'linear-gradient(135deg,#ffffff,#f1f5f9)', from: '#ffffff', to: '#f1f5f9' },
];

const SPOTS = [
  { x: 50, y: 50, size: 46 },
  { x: 24, y: 26, size: 30 },
  { x: 76, y: 28, size: 30 },
  { x: 72, y: 74, size: 30 },
];

let nextId = 100;

export const EmojiMixer: React.FC<EmojiMixerProps> = ({
  favoriteCombinations,
  onToggleFavoriteCombination,
  onRecordEmojiUse,
  onToast,
}) => {
  const [layers, setLayers] = useState<MixLayer[]>([
    { id: 1, char: '😂', size: 46, x: 50, y: 52, rotation: 0 },
    { id: 2, char: '🔥', size: 30, x: 24, y: 26, rotation: -12 },
    { id: 3, char: '✨', size: 30, x: 76, y: 28, rotation: 12 },
  ]);
  const [selectedId, setSelectedId] = useState(1);
  const [bgId, setBgId] = useState('peach');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('All');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const bg = BACKGROUNDS.find((b) => b.id === bgId) ?? BACKGROUNDS[0];
  const selected = layers.find((l) => l.id === selectedId) ?? layers[0];
  const combo = layers.map((l) => l.char).join('');

  const pickerEmojis = useMemo(() => {
    const q = query.trim().toLowerCase();
    return UNICODE_EMOJI_LIBRARY.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.emotion.toLowerCase().includes(q) ||
        item.keywords.some((k) => k.toLowerCase().includes(q)) ||
        item.char.includes(q)
      );
    });
  }, [query, category]);

  const addEmoji = (char: string) => {
    if (layers.length >= 4) {
      onToast('A mix holds up to 4 emojis. Remove one first.', 'info');
      return;
    }
    const spot = SPOTS[layers.length] ?? SPOTS[3];
    const layer: MixLayer = {
      id: nextId++,
      char,
      size: spot.size,
      x: spot.x,
      y: spot.y,
      rotation: 0,
    };
    setLayers((prev) => [...prev, layer]);
    setSelectedId(layer.id);
    onRecordEmojiUse(char);
  };

  const updateSelected = (patch: Partial<MixLayer>) => {
    if (!selected) return;
    setLayers((prev) => prev.map((l) => (l.id === selected.id ? { ...l, ...patch } : l)));
  };

  const removeSelected = () => {
    if (layers.length <= 1) {
      onToast('Keep at least 1 emoji in your mix.', 'info');
      return;
    }
    const rest = layers.filter((l) => l.id !== selected.id);
    setLayers(rest);
    setSelectedId(rest[0].id);
  };

  const surpriseMix = () => {
    const pool = UNICODE_EMOJI_LIBRARY.filter((e) => e.popular);
    const picks: MixLayer[] = [];
    const used = new Set<string>();
    const count = 2 + Math.floor(Math.random() * 3); // 2-4
    while (picks.length < count) {
      const item = pool[Math.floor(Math.random() * pool.length)];
      if (used.has(item.char)) continue;
      used.add(item.char);
      const spot = SPOTS[picks.length];
      picks.push({
        id: nextId++,
        char: item.char,
        size: spot.size,
        x: spot.x,
        y: spot.y,
        rotation: Math.round(Math.random() * 30 - 15),
      });
    }
    setLayers(picks);
    setSelectedId(picks[0].id);
    setBgId(BACKGROUNDS[Math.floor(Math.random() * BACKGROUNDS.length)].id);
    onToast('Surprise mix ready! Tweak it or download it.', 'success');
  };

  const downloadPng = () => {
    const size = 1080;
    const canvas = canvasRef.current ?? document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      onToast('Could not create the image on this device.', 'error');
      return;
    }
    const gradient = ctx.createLinearGradient(0, 0, size, size);
    gradient.addColorStop(0, bg.from);
    gradient.addColorStop(1, bg.to);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const layer of layers) {
      ctx.save();
      ctx.translate((layer.x / 100) * size, (layer.y / 100) * size);
      ctx.rotate((layer.rotation * Math.PI) / 180);
      ctx.font = `${(layer.size / 100) * size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
      ctx.fillText(layer.char, 0, 0);
      ctx.restore();
    }
    canvas.toBlob((blob) => {
      if (!blob) {
        onToast('Could not create the image on this device.', 'error');
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'memo-emoji-mix.png';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      onToast('Downloaded your emoji mix PNG!', 'success');
    }, 'image/png');
  };

  const copyCombo = async () => {
    try {
      await navigator.clipboard.writeText(combo);
      onToast(`Copied ${combo} — paste it anywhere!`, 'success');
    } catch {
      onToast('Clipboard access failed.', 'error');
    }
  };

  return (
    <section aria-label="Emoji Mixer" className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        {/* Preview + actions */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
          <div
            className="relative aspect-square w-full max-w-[420px] mx-auto rounded-2xl overflow-hidden border-2 border-slate-200 dark:border-slate-700"
            style={{ background: bg.css }}
          >
            {layers.map((layer) => (
              <button
                key={layer.id}
                type="button"
                onClick={() => setSelectedId(layer.id)}
                aria-label={`Select ${layer.char} layer`}
                className={`absolute leading-none cursor-pointer rounded-full ${
                  layer.id === selected?.id ? 'ring-4 ring-[#FF004C]/60' : ''
                }`}
                style={{
                  left: `${layer.x}%`,
                  top: `${layer.y}%`,
                  fontSize: `${layer.size * 3.4}px`,
                  transform: `translate(-50%,-50%) rotate(${layer.rotation}deg)`,
                }}
              >
                <span className="memo-emoji-span">{layer.char}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {BACKGROUNDS.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setBgId(b.id)}
                className={`px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                  bgId === b.id
                    ? 'border-[#FF004C] text-[#FF004C] bg-[#FF004C]/5'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={surpriseMix}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-3.5 rounded-xl text-sm font-bold bg-slate-900 dark:bg-white text-white dark:text-slate-900 cursor-pointer"
            >
              <Dices className="w-4 h-4" /> Surprise mix
            </button>
            <button
              type="button"
              onClick={downloadPng}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-3.5 rounded-xl text-sm font-bold bg-[#FF4925] hover:bg-[#e03d1d] text-white cursor-pointer"
            >
              <Download className="w-4 h-4" /> Download PNG
            </button>
            <button
              type="button"
              onClick={copyCombo}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 cursor-pointer"
            >
              <Copy className="w-4 h-4" /> Copy {combo}
            </button>
            <button
              type="button"
              onClick={() => onToggleFavoriteCombination(combo)}
              className={`inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl text-xs font-bold border cursor-pointer ${
                favoriteCombinations.includes(combo)
                  ? 'border-rose-500 bg-rose-500/10 text-rose-500'
                  : 'border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100'
              }`}
            >
              <Heart className={`w-4 h-4 ${favoriteCombinations.includes(combo) ? 'fill-current' : ''}`} />
              Save mix
            </button>
          </div>
          <canvas ref={canvasRef} className="hidden" aria-hidden="true" />
        </div>

        {/* Customize selected layer */}
        <div className="space-y-5">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Customize <span className="memo-emoji-span text-xl">{selected?.char}</span>
              </h2>
              <button
                type="button"
                onClick={removeSelected}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold text-rose-500 border border-rose-200 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> Remove
              </button>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tap an emoji in the picture to select it, then move, resize and rotate it. Your mix
              holds 2–4 emojis ({layers.length}/4 now).
            </p>
            {selected && (
              <div className="space-y-3">
                {(
                  [
                    { key: 'size', label: 'Size', min: 14, max: 70 },
                    { key: 'x', label: 'Move left ↔ right', min: 8, max: 92 },
                    { key: 'y', label: 'Move up ↕ down', min: 8, max: 92 },
                    { key: 'rotation', label: 'Rotation', min: -60, max: 60 },
                  ] as const
                ).map((row) => (
                  <label key={row.key} className="block">
                    <span className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                      <span>{row.label}</span>
                      <span className="font-mono">{selected[row.key]}</span>
                    </span>
                    <input
                      type="range"
                      min={row.min}
                      max={row.max}
                      value={selected[row.key]}
                      onChange={(e) => updateSelected({ [row.key]: Number(e.target.value) })}
                      className="w-full accent-[#FF4925] py-2"
                    />
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Picker */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm space-y-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Add emojis to your mix
            </h2>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search: happy, love, fire, cat…"
                className="w-full pl-10 pr-4 py-3 rounded-xl text-sm border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FF4925]"
              />
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
              {['All', ...UNICODE_EMOJI_CATEGORIES].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold shrink-0 cursor-pointer ${
                    category === cat
                      ? 'bg-[#FF4925] text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            {pickerEmojis.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">
                No emoji matches that search. Try “happy” or “love”.
              </p>
            ) : (
              <div className="grid grid-cols-6 sm:grid-cols-8 gap-1.5 max-h-72 overflow-y-auto pr-1">
                {pickerEmojis.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => addEmoji(item.char)}
                    title={`Add ${item.name} to mix`}
                    aria-label={`Add ${item.name} to mix`}
                    className="aspect-square rounded-xl bg-slate-50 dark:bg-slate-800 hover:ring-2 hover:ring-[#FF4925] text-2xl cursor-pointer"
                  >
                    <span className="memo-emoji-span">{item.char}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
