import React from 'react';

export const AboutView: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
        About MojiMotion Studio
      </h1>
      <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
        MojiMotion Studio (MEMO) is a free creative workspace for making memes,
        animated GIFs and emoji combinations in your browser. It brings an emoji
        studio, a GIF maker, a meme editor and a text-to-emoji converter into one
        place — no account, no uploads to a server, no waiting.
      </p>

      <section className="mt-10 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">How to use it</h2>
        <ol className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300 list-decimal list-inside">
          <li>
            <strong className="text-slate-900 dark:text-white">Pick a studio</strong> from the
            menu above — Emoji Studio, GIF Studio, Meme Maker or Text to Emoji.
          </li>
          <li>
            <strong className="text-slate-900 dark:text-white">Choose a template or emoji</strong>,
            or type your own text and let the converter add the emojis.
          </li>
          <li>
            <strong className="text-slate-900 dark:text-white">Customise it</strong> — change the
            text, colours, fonts and animation until it looks right.
          </li>
          <li>
            <strong className="text-slate-900 dark:text-white">Download, copy or save it</strong> —
            download your animated GIF, copy an emoji combination, or tap the heart to
            keep it in Favourites.
          </li>
        </ol>
      </section>

      <section className="mt-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Frequently asked questions</h2>
        <div className="mt-4 space-y-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white">Is MojiMotion Studio free?</h3>
            <p className="mt-1">Yes — free to use, with no account and no paywall.</p>
          </div>
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white">Do I need an account?</h3>
            <p className="mt-1">No. Everything works straight away in your browser.</p>
          </div>
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white">Where are my favourites and uploaded pictures saved?</h3>
            <p className="mt-1">
              Only in your own browser, using localStorage. Your favourites, recent
              items, theme choice and any pictures you drop into a collection never
              leave your device. Clearing your browser data removes them.
            </p>
          </div>
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white">Can I download what I make?</h3>
            <p className="mt-1">
              Yes. GIF Studio can download your creation as an animated .GIF, and
              Emoji Studio copies combinations straight to your clipboard.
            </p>
          </div>
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white">Can I share the memes I make anywhere?</h3>
            <p className="mt-1">
              Yes, for personal sharing. The template library includes popular meme
              images from around the internet, so check the rights before using a
              meme commercially.
            </p>
          </div>
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white">Does it work on my phone?</h3>
            <p className="mt-1">
              Yes. The studio is responsive — on a small screen, tap the menu button
              in the top right to switch between studios.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Privacy</h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          MojiMotion Studio has no accounts, no contact form and no tracking. Your
          favourites, recent items, theme and uploaded pictures are stored only in
          your browser (localStorage) and are never sent to a server. Pictures you
          drop into a collection are read in your browser and kept there.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Built with React, Vite and Tailwind CSS. Source code:{' '}
          <a
            className="text-[#FF004C] hover:underline font-semibold"
            href="https://github.com/kashif-reza/memo-studio"
            target="_blank"
            rel="noreferrer"
          >
            github.com/kashif-reza/memo-studio
          </a>
        </p>
      </section>
    </div>
  );
};
