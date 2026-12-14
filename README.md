# Memo Studio — Emoji Mixer, Expression Images & GIF Editor

**MojiMotion Studio (MEMO)** does three jobs:

1. **Emoji Mixer** — mix 2–4 emojis together, customize size, position and
   rotation, pick a background, download a PNG or copy the emoji combo.
2. **Text → Expression Image** — type an idea or feeling; MEMO detects the
   mood from your words (English + Bangla slang) and builds a shareable
   expression image instantly in the browser. This is an honest client-side
   image maker, not AI generation, and typed text is never sent to a server.
3. **GIF Editor** — choose a template or your own pictures, add text,
   control frame speed, download a real animated .GIF (GIF89a encoder in
   `src/utils/gifEncoder.ts`).

Supporting extras: emoji explorer with search/copy, animated sticker studio,
meme templates, and browser-only favorites. Nothing is uploaded; favorites
and creations are stored only in the visitor's browser localStorage.

## Technology
- React, TypeScript, Vite, Tailwind CSS, Lucide React

## Getting Started
Prerequisite: Node.js 20 or later.

```bash
npm install
npm run dev
```

## Project Status
Live at https://memo-studio-tau.vercel.app

## Repository
[GitHub Repository](https://github.com/kashif-reza/memo-studio)
