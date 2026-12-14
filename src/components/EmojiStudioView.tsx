import React, { useMemo, useState } from 'react';
import { Copy, Heart, Search, Smile } from 'lucide-react';
import {
  UNICODE_EMOJI_CATEGORIES,
  UNICODE_EMOJI_LIBRARY,
} from '../utils/unicodeEmojiCatalog';
import { EmojiMixer } from './EmojiMixer';

interface EmojiStudioViewProps {
  favoriteEmojis: string[];
  recentEmojis: string[];
  favoriteCombinations: string[];
  onToggleFavoriteEmoji: (char: string) => void;
  onRecordEmojiUse: (char: string) => void;
  onToggleFavoriteCombination: (combo: string) => void;
  onToast: (message: string, type?: 'success' | 'info' | 'error') => void;
  customStickerStudioNode: React.ReactNode;
}

type StudioTab = 'mixer' | 'explorer' | 'sticker';

export const EmojiStudioView: React.FC<EmojiStudioViewProps> = ({
  favoriteEmojis,
  favoriteCombinations,
  onToggleFavoriteEmoji,
  onRecordEmojiUse,
  onToggleFavoriteCombination,
  onToast,
  customStickerStudioNode,
}) => {
  const [tab, setTab] = useState<StudioTab>('mixer');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('All');

  const explorerEmojis = useMemo(() => {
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

  const copyEmoji = async (char: string, name: string) => {
    try {
      await navigator.clipboard.writeText(char);
      onRecordEmojiUse(char);
      onToast(`Copied ${char} (${name})!`, 'success');
    } catch {
      onToast('Clipboard access failed.', 'error');
    }
  };

  const tabs: Array<{ id: StudioTab; label: string }> = [
    { id: 'mixer', label: 'Emoji Mixer' },
    { id: 'explorer', label: 'Emoji Explorer' },
    { id: 'sticker', label: 'Animated Sticker (extra)' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 overflow-x-hidden">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FF4925] mb-1">
            <Smile className="w-3.5 h-3.5" />
            Emoji customization
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Mix emojis together, your way
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Pick 2–4 emojis, customize each one, choose a background, download the picture or copy
            the combo.
          </p>
        </div>
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Emoji tools">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={`px-4 py-3 rounded-xl text-xs font-bold cursor-pointer ${
                tab === item.id
                  ? 'bg-[#FF4925] text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'mixer' && (
        <EmojiMixer
          favoriteCombinations={favoriteCombinations}
          onToggleFavoriteCombination={onToggleFavoriteCombination}
          onRecordEmojiUse={onRecordEmojiUse}
          onToast={onToast}
        />
      )}

      {tab === 'explorer' && (
        <section aria-label="Emoji Explorer" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search emojis: happy, love, fire, coffee…"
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
          {explorerEmojis.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">No emoji matches that search.</p>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-8 gap-2.5">
              {explorerEmojis.map((item) => {
                const isFav = favoriteEmojis.includes(item.char);
                return (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 p-3 flex flex-col items-center gap-1.5"
                  >
                    <button
                      type="button"
                      onClick={() => copyEmoji(item.char, item.name)}
                      aria-label={`Copy ${item.name}`}
                      className="text-4xl leading-none cursor-pointer"
                    >
                      <span className="memo-emoji-span">{item.char}</span>
                    </button>
                    <p className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 text-center line-clamp-1 w-full">
                      {item.name}
                    </p>
                    <div className="flex gap-1 w-full">
                      <button
                        type="button"
                        onClick={() => copyEmoji(item.char, item.name)}
                        className="flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-lg text-[11px] font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 cursor-pointer"
                      >
                        <Copy className="w-3 h-3" /> Copy
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleFavoriteEmoji(item.char)}
                        aria-label={isFav ? `Remove ${item.name} from favorites` : `Save ${item.name} to favorites`}
                        className={`p-2 rounded-lg border cursor-pointer ${
                          isFav
                            ? 'text-rose-500 border-rose-300 bg-rose-500/10'
                            : 'text-slate-400 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {tab === 'sticker' && <div>{customStickerStudioNode}</div>}
    </div>
  );
};
