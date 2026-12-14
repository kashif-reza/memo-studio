import React, { useMemo, useRef, useState } from 'react';
import { Copy, Download, Dices, Share2, Wand2 } from 'lucide-react';

interface TextToEmojiViewProps {
  embedded?: boolean;
  onToast: (message: string, type?: 'success' | 'info' | 'error') => void;
  onRecordRecentEmoji?: (emoji: string) => void;
}

interface Mood {
  id: string;
  label: string;
  emojis: string[];
  keywords: string[];
  from: string;
  to: string;
  textColor: string;
}

const MOODS: Mood[] = [
  { id: 'happy', label: 'Happy', emojis: ['😊', '🥳', '🤩', '😄'], keywords: ['happy', 'joy', 'great', 'awesome', 'khushi', 'bhalo', 'valo', 'moja', 'anondo', 'খুশি', 'ভালো', 'মজা'], from: '#fef9c3', to: '#f59e0b', textColor: '#451a03' },
  { id: 'funny', label: 'Funny', emojis: ['😂', '🤣', '💀', '🤪'], keywords: ['funny', 'laugh', 'lol', 'haha', 'joke', 'meme', 'hashi', 'pagla', 'হাসি'], from: '#ffe4e6', to: '#fb7185', textColor: '#4c0519' },
  { id: 'love', label: 'Love', emojis: ['😍', '🥰', '❤️', '😘'], keywords: ['love', 'crush', 'heart', 'bhalobasha', 'valobasha', 'priyo', 'ভালোবাসা', 'প্রিয়'], from: '#fce7f3', to: '#ec4899', textColor: '#500724' },
  { id: 'sad', label: 'Sad', emojis: ['😭', '🥺', '😢', '💔'], keywords: ['sad', 'cry', 'miss', 'broken', 'kosto', 'dukho', 'কষ্ট', 'দুঃখ'], from: '#e0e7ff', to: '#6366f1', textColor: '#ffffff' },
  { id: 'angry', label: 'Angry', emojis: ['😡', '🤬', '😤', '🔥'], keywords: ['angry', 'mad', 'rage', 'rag', 'রাগ', 'birokto'], from: '#fee2e2', to: '#dc2626', textColor: '#ffffff' },
  { id: 'shocked', label: 'Shocked', emojis: ['🤯', '😱', '👀', '😮'], keywords: ['shock', 'wow', 'what', 'unbelievable', 'ki', 'areh', 'আরে', 'কী'], from: '#fef3c7', to: '#f97316', textColor: '#431407' },
  { id: 'tired', label: 'Tired', emojis: ['😴', '🥱', '🫠', '☕'], keywords: ['tired', 'sleep', 'ghum', 'klanto', 'ঘুম', 'ক্লান্ত'], from: '#e2e8f0', to: '#64748b', textColor: '#ffffff' },
  { id: 'proud', label: 'Proud / Passed', emojis: ['🏆', '🥳', '🎓', '💯'], keywords: ['passed', 'pass', 'exam', 'result', 'win', 'success', 'issb', 'chance', 'selected', 'পাস', 'সফল'], from: '#d1fae5', to: '#059669', textColor: '#022c22' },
  { id: 'cool', label: 'Cool', emojis: ['😎', '👑', '🔥', '💎'], keywords: ['cool', 'boss', 'style', 'swag', 'hero', 'king'], from: '#cffafe', to: '#0891b2', textColor: '#083344' },
  { id: 'hungry', label: 'Hungry', emojis: ['🍕', '🍔', '🤤', '🍿'], keywords: ['hungry', 'food', 'eat', 'khuda', 'khabar', 'biryani', 'ক্ষুধা', 'খাবার', 'বিরিয়ানি'], from: '#ffedd5', to: '#ea580c', textColor: '#ffffff' },
  { id: 'study', label: 'Study / Exam stress', emojis: ['📚', '🤯', '💻', '☕'], keywords: ['study', 'class', 'assignment', 'viva', 'porashona', 'পড়াশোনা', 'পরীক্ষা'], from: '#ede9fe', to: '#7c3aed', textColor: '#ffffff' },
];

const FALLBACK: Mood = {
  id: 'expression',
  label: 'Expression',
  emojis: ['✨', '😊', '🌈', '💡'],
  keywords: [],
  from: '#ffe4e6',
  to: '#FF4925',
  textColor: '#ffffff',
};

const SAMPLES = [
  'I passed my exam!',
  'Exam kalke, kichu pori nai 😭',
  'Biryani khabo aajke',
  'So tired, ghum chai',
  'ISSB te chance paisi!',
  'Haha that was too funny',
];

function detectMood(text: string): Mood {
  const lower = ` ${text.toLowerCase()} `;
  let best: Mood | null = null;
  let bestScore = 0;
  for (const mood of MOODS) {
    let score = 0;
    for (const keyword of mood.keywords) {
      if (lower.includes(keyword)) score += keyword.length;
    }
    if (score > bestScore) {
      bestScore = score;
      best = mood;
    }
  }
  return best ?? FALLBACK;
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 6);
}

export const TextToEmojiView: React.FC<TextToEmojiViewProps> = ({
  embedded = false,
  onToast,
  onRecordRecentEmoji,
}) => {
  const [inputText, setInputText] = useState('I passed my exam!');
  const [emojiIndex, setEmojiIndex] = useState(0);
  const [styleSeed, setStyleSeed] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const mood = useMemo(() => detectMood(inputText), [inputText]);
  const emoji = mood.emojis[emojiIndex % mood.emojis.length];
  const flipped = styleSeed % 2 === 1;
  const from = flipped ? mood.to : mood.from;
  const to = flipped ? mood.from : mood.to;

  const buildCanvas = (): HTMLCanvasElement | null => {
    const size = 1080;
    const canvas = canvasRef.current ?? document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const gradient = ctx.createLinearGradient(0, 0, size, size);
    gradient.addColorStop(0, from);
    gradient.addColorStop(1, to);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
    // Decorative circles
    ctx.save();
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(150, 150, 190, 0, Math.PI * 2);
    ctx.arc(960, 880, 240, 0, Math.PI * 2);
    ctx.arc(930, 130, 90, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '420px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    ctx.fillText(emoji, size / 2, 400);

    const text = inputText.trim() || 'Express yourself!';
    let fontSize = 84;
    ctx.font = `800 ${fontSize}px "Plus Jakarta Sans",sans-serif`;
    let lines = wrapText(ctx, text, size - 180);
    while (lines.length > 3 && fontSize > 44) {
      fontSize -= 10;
      ctx.font = `800 ${fontSize}px "Plus Jakarta Sans",sans-serif`;
      lines = wrapText(ctx, text, size - 180);
    }
    ctx.fillStyle = mood.textColor;
    const startY = 760 - ((lines.length - 1) * (fontSize + 14)) / 2;
    lines.forEach((line, i) => {
      ctx.fillText(line, size / 2, startY + i * (fontSize + 14));
    });
    ctx.font = '700 34px "JetBrains Mono",monospace';
    ctx.globalAlpha = 0.75;
    ctx.fillText('MEMO · MojiMotion Studio', size / 2, size - 56);
    ctx.globalAlpha = 1;
    return canvas;
  };

  const downloadPng = () => {
    const canvas = buildCanvas();
    if (!canvas) {
      onToast('Could not create the image on this device.', 'error');
      return;
    }
    canvas.toBlob((blob) => {
      if (!blob) {
        onToast('Could not create the image on this device.', 'error');
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'memo-expression.png';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      onRecordRecentEmoji?.(emoji);
      onToast('Downloaded your expression image PNG!', 'success');
    }, 'image/png');
  };

  const shareImage = async () => {
    const canvas = buildCanvas();
    if (!canvas) return;
    canvas.toBlob(async (blob) => {
      if (!blob) return;
      const file = new File([blob], 'memo-expression.png', { type: 'image/png' });
      const nav = navigator as Navigator & {
        canShare?: (data: { files: File[] }) => boolean;
        share?: (data: { files: File[]; title: string; text: string }) => Promise<void>;
      };
      if (nav.canShare && nav.share && nav.canShare({ files: [file] })) {
        try {
          await nav.share({ files: [file], title: 'My MEMO expression', text: inputText });
          return;
        } catch {
          // user cancelled or share failed — fall through to download
        }
      }
      downloadPng();
    }, 'image/png');
  };

  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(`${emoji} ${inputText.trim()}`);
      onToast('Copied text + emoji!', 'success');
    } catch {
      onToast('Clipboard access failed.', 'error');
    }
  };

  const randomExpression = () => {
    setEmojiIndex((i) => i + 1 + Math.floor(Math.random() * 3));
    setStyleSeed((s) => s + 1);
  };

  return (
    <div className={embedded ? 'space-y-6' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6'}>
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FF4925] mb-1">
          <Wand2 className="w-3.5 h-3.5" />
          Text → Expression Image
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Type an idea. Get an expression image.
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
          Instant expression image maker — it reads the mood from your words and builds the picture
          right in your browser. Honest note: this is not AI generation, and nothing you type is
          sent to a server.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
          <label htmlFor="expression-input" className="block text-xs font-bold uppercase tracking-wider text-slate-500">
            Your idea or feeling
          </label>
          <textarea
            id="expression-input"
            rows={3}
            maxLength={140}
            value={inputText}
            onChange={(e) => {
              setInputText(e.target.value);
              setEmojiIndex(0);
            }}
            placeholder="e.g. Exam kalke, kichu pori nai…"
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-4 text-base text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FF4925] resize-none"
          />
          <div className="flex flex-wrap gap-1.5">
            {SAMPLES.map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => {
                  setInputText(sample);
                  setEmojiIndex(0);
                }}
                className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-[#FF4925]/10 hover:text-[#FF4925] cursor-pointer"
              >
                {sample}
              </button>
            ))}
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Detected mood: <strong className="text-[#FF004C]">{mood.label}</strong>{' '}
            <span className="memo-emoji-span text-xl">{emoji}</span>
          </p>
          <div className="flex flex-wrap gap-1.5" aria-label="Choose expression emoji">
            {mood.emojis.map((option, i) => (
              <button
                key={option}
                type="button"
                onClick={() => setEmojiIndex(i)}
                aria-label={`Use ${option}`}
                className={`w-12 h-12 rounded-xl text-2xl cursor-pointer ${
                  option === emoji
                    ? 'ring-4 ring-[#FF004C]/60 bg-[#FF004C]/5'
                    : 'bg-slate-50 dark:bg-slate-800'
                }`}
              >
                <span className="memo-emoji-span">{option}</span>
              </button>
            ))}
            <button
              type="button"
              onClick={randomExpression}
              className="inline-flex items-center gap-1.5 px-4 h-12 rounded-xl text-xs font-bold bg-slate-900 dark:bg-white text-white dark:text-slate-900 cursor-pointer"
            >
              <Dices className="w-4 h-4" /> Random
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
          <div
            className="relative aspect-square w-full max-w-[420px] mx-auto rounded-2xl overflow-hidden border-2 border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center gap-2 px-6 text-center"
            style={{ background: `linear-gradient(135deg, ${from}, ${to})`, color: mood.textColor }}
          >
            <span className="memo-emoji-span" style={{ fontSize: '132px', lineHeight: 1.15 }}>
              {emoji}
            </span>
            <p className="text-xl sm:text-2xl font-extrabold break-words max-w-full">
              {inputText.trim() || 'Express yourself!'}
            </p>
            <p className="absolute bottom-3 text-[10px] font-bold tracking-widest opacity-75">
              MEMO · MojiMotion Studio
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={downloadPng}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-3.5 rounded-xl text-sm font-bold bg-[#FF4925] hover:bg-[#e03d1d] text-white cursor-pointer"
            >
              <Download className="w-4 h-4" /> PNG
            </button>
            <button
              type="button"
              onClick={shareImage}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-3.5 rounded-xl text-sm font-bold bg-slate-900 dark:bg-white text-white dark:text-slate-900 cursor-pointer"
            >
              <Share2 className="w-4 h-4" /> Share
            </button>
            <button
              type="button"
              onClick={copyText}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-3.5 rounded-xl text-sm font-bold border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 cursor-pointer"
            >
              <Copy className="w-4 h-4" /> Copy
            </button>
          </div>
          <canvas ref={canvasRef} className="hidden" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
};
