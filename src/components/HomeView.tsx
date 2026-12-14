import React, { useState } from 'react';
import { ArrowRight, Copy, Film, Heart, Smile, Wand2 } from 'lucide-react';
import { GivenPhotoItem } from '../types/emoji';
import { UNICODE_EMOJI_LIBRARY } from '../utils/unicodeEmojiCatalog';

export type MemoNavView =
  | 'home'
  | 'emoji-studio'
  | 'gif-studio'
  | 'meme-maker'
  | 'text-to-emoji'
  | 'favorites'
  | 'about';

interface HomeViewProps {
  onNavigate: (view: MemoNavView) => void;
  onOpenTemplateInMemeMaker: (template: GivenPhotoItem) => void;
  customCollectionItems: GivenPhotoItem[];
  onAddCollectionFiles: (files: FileList | File[], customTitle?: string) => void;
  onAddCollectionUrl: (url: string, title: string) => void;
  onDeleteCollectionItem: (id: string) => void;
  favoriteEmojis: string[];
  favoriteTemplateIds: string[];
  favoriteGifIds: string[];
  recentEmojis: string[];
  onToggleFavoriteEmoji: (char: string) => void;
  onToggleFavoriteTemplate: (id: string) => void;
  onToggleFavoriteGif: (id: string) => void;
  onRecordEmojiUse: (char: string) => void;
  onToast: (message: string, type?: 'success' | 'info' | 'error') => void;
}

const JOBS: Array<{
  view: MemoNavView;
  emoji: string;
  title: string;
  description: string;
  cta: string;
  gradient: string;
}> = [
  {
    view: 'emoji-studio',
    emoji: '😂🔥✨',
    title: '1. Emoji Mixer',
    description:
      'Mix 2–4 emojis together, customize size, position and rotation, pick a background, download your PNG.',
    cta: 'Mix emojis',
    gradient: 'linear-gradient(135deg,#ffe4e6,#fda4af)',
  },
  {
    view: 'text-to-emoji',
    emoji: '💬🥳',
    title: '2. Text → Expression Image',
    description:
      'Type an idea or feeling. MEMO reads the mood from your words and makes a shareable expression image instantly.',
    cta: 'Make expression image',
    gradient: 'linear-gradient(135deg,#fef9c3,#f59e0b)',
  },
  {
    view: 'gif-studio',
    emoji: '🎬😎',
    title: '3. GIF Editor',
    description:
      'Pick a template or your pictures, add text, control the speed, download a real animated .GIF file.',
    cta: 'Edit a GIF',
    gradient: 'linear-gradient(135deg,#cffafe,#0891b2)',
  },
];

export const HomeView: React.FC<HomeViewProps> = ({
  onNavigate,
  recentEmojis,
  onRecordEmojiUse,
  onToast,
}) => {
  const [copied, setCopied] = useState<string | null>(null);
  const quickEmojis = UNICODE_EMOJI_LIBRARY.filter((e) => e.popular).slice(0, 18);

  const copyEmoji = async (char: string) => {
    try {
      await navigator.clipboard.writeText(char);
      onRecordEmojiUse(char);
      setCopied(char);
      setTimeout(() => setCopied(null), 1400);
      onToast(`Copied ${char} — paste it anywhere!`, 'success');
    } catch {
      onToast('Clipboard access failed.', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 overflow-x-hidden">
      <section className="text-center space-y-3 max-w-3xl mx-auto">
        <p className="text-xs font-bold uppercase tracking-widest text-[#FF004C]">
          MEMO · MojiMotion Studio
        </p>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 dark:text-white leading-tight">
          Mix emojis. Express feelings.
          <span className="text-[#FF4925]"> Make GIFs.</span>
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
          Three simple tools, free, no sign-up. Everything is made in your browser — your creations
          are saved only on this device, never uploaded.
        </p>
      </section>

      <section aria-label="The three MEMO tools" className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {JOBS.map((job) => (
          <article
            key={job.view}
            className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm flex flex-col"
          >
            <div
              className="h-36 flex items-center justify-center text-5xl"
              style={{ background: job.gradient }}
              aria-hidden="true"
            >
              <span className="memo-emoji-span">{job.emoji}</span>
            </div>
            <div className="p-5 space-y-2 flex-1 flex flex-col">
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                {job.view === 'emoji-studio' && <Smile className="w-5 h-5 text-[#FF004C]" />}
                {job.view === 'text-to-emoji' && <Wand2 className="w-5 h-5 text-[#FF4925]" />}
                {job.view === 'gif-studio' && <Film className="w-5 h-5 text-cyan-600" />}
                {job.title}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 flex-1">{job.description}</p>
              <button
                type="button"
                onClick={() => onNavigate(job.view)}
                className="mt-2 inline-flex items-center justify-center gap-2 w-full px-4 py-3.5 rounded-xl text-sm font-bold bg-[#FF4925] hover:bg-[#e03d1d] text-white cursor-pointer"
              >
                {job.cta} <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </article>
        ))}
      </section>

      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Quick copy — tap an emoji
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('favorites')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 cursor-pointer"
          >
            <Heart className="w-3.5 h-3.5 text-rose-500" /> Your favorites
          </button>
        </div>
        {recentEmojis.length > 0 && (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Recently used: <span className="memo-emoji-span text-base">{recentEmojis.slice(0, 8).join(' ')}</span>
          </p>
        )}
        <div className="grid grid-cols-6 sm:grid-cols-9 gap-1.5">
          {quickEmojis.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => copyEmoji(item.char)}
              title={`Copy ${item.name}`}
              aria-label={`Copy ${item.name}`}
              className="aspect-square rounded-xl bg-slate-50 dark:bg-slate-800 hover:ring-2 hover:ring-[#FF4925] text-2xl cursor-pointer relative"
            >
              <span className="memo-emoji-span">{item.char}</span>
              {copied === item.char && (
                <Copy className="w-3.5 h-3.5 absolute top-1 right-1 text-[#FF004C]" />
              )}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
