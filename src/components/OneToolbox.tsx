import { useEffect, useRef, useState } from 'react';
import { encodeGif89a } from '../utils/gifEncoder';

/* One Toolbox preview: one custom face merged into one scene picture.
   Instant client-side composition — not AI generation, no server, no login. */

type Eyes = 'happy' | 'sleepy' | 'love' | 'angry' | 'shocked' | 'tear' | 'wink' | 'star';
type Mouth = 'smile' | 'grin' | 'sleepy' | 'wow' | 'sad' | 'tongue' | 'flat';
type Scene = 'exam' | 'bed' | 'rain' | 'cricket' | 'food' | 'office' | 'eid' | 'plain';
type Accessory = 'none' | 'cap' | 'glasses' | 'headphones' | 'helmet' | 'crown';
type Extra = 'none' | 'blush' | 'tears' | 'sweat' | 'hearts' | 'zzz';
type Motion = 'blink' | 'bounce' | 'shake' | 'zzz' | 'hearts' | 'pop';
type Tool = 'face' | 'scene' | 'text' | 'animate';

interface Design {
  skin: string; hair: string; shirt: string;
  eyes: Eyes; mouth: Mouth; brows: 'normal' | 'raised' | 'angry' | 'sad';
  accessory: Accessory; extra: Extra; scene: Scene;
  caption: string; motion: Motion; speed: number;
  frames: string[];
}

const DEFAULT: Design = {
  skin: '#F2C184', hair: '#2B2118', shirt: '#FF4925',
  eyes: 'sleepy', mouth: 'sleepy', brows: 'sad',
  accessory: 'none', extra: 'zzz', scene: 'exam',
  caption: 'Exam kalke... ghum chai!', motion: 'zzz', speed: 1,
  frames: ['', '', ''],
};

const TEMPLATES: { name: string; emoji: string; design: Partial<Design> }[] = [
  { name: 'Exam kalke', emoji: '📚', design: { scene: 'exam', eyes: 'sleepy', mouth: 'sleepy', brows: 'sad', extra: 'zzz', accessory: 'none', caption: 'Exam kalke... ghum chai!', motion: 'zzz' } },
  { name: 'Biryani', emoji: '🍛', design: { scene: 'food', eyes: 'love', mouth: 'grin', brows: 'raised', extra: 'hearts', accessory: 'none', caption: 'Biryani dekhlei mon valo!', motion: 'bounce' } },
  { name: 'Cricket', emoji: '🏏', design: { scene: 'cricket', eyes: 'star', mouth: 'grin', brows: 'raised', extra: 'none', accessory: 'helmet', caption: 'Six! Bangladesh jitse!', motion: 'bounce' } },
  { name: 'Eid Mubarak', emoji: '🌙', design: { scene: 'eid', eyes: 'happy', mouth: 'smile', brows: 'normal', extra: 'blush', accessory: 'cap', caption: 'Eid Mubarak! Salami chai!', motion: 'hearts' } },
  { name: 'Dhaka rain', emoji: '🌧️', design: { scene: 'rain', eyes: 'tear', mouth: 'sad', brows: 'sad', extra: 'tears', accessory: 'none', caption: 'Dhaka brishti... rasta sesh!', motion: 'shake' } },
  { name: 'ISSB', emoji: '🎖️', design: { scene: 'office', eyes: 'happy', mouth: 'flat', brows: 'normal', extra: 'sweat', accessory: 'cap', caption: 'ISSB te jabo, officer hobo!', motion: 'pop' } },
  { name: 'Broke', emoji: '💸', design: { scene: 'plain', eyes: 'tear', mouth: 'sad', brows: 'sad', extra: 'tears', accessory: 'none', caption: 'Salary sesh... pocket faka!', motion: 'shake' } },
  { name: 'Love', emoji: '❤️', design: { scene: 'plain', eyes: 'love', mouth: 'smile', brows: 'raised', extra: 'hearts', accessory: 'none', caption: 'Tumi thaklei hobe!', motion: 'hearts' } },
  { name: 'Ghum', emoji: '😴', design: { scene: 'bed', eyes: 'sleepy', mouth: 'sleepy', brows: 'normal', extra: 'zzz', accessory: 'none', caption: 'Aro 5 minute ghumai...', motion: 'zzz' } },
];

const RULES: { keys: string[]; design: Partial<Design> }[] = [
  { keys: ['exam', 'porashona', 'study', 'test', 'class', 'school', 'university', 'assignment'], design: { scene: 'exam', eyes: 'sleepy', mouth: 'sleepy', brows: 'sad', extra: 'zzz', motion: 'zzz' } },
  { keys: ['ghum', 'sleep', 'tired', 'klanto', 'bed', 'rat'], design: { scene: 'bed', eyes: 'sleepy', mouth: 'sleepy', brows: 'normal', extra: 'zzz', motion: 'zzz' } },
  { keys: ['biryani', 'khuda', 'hungry', 'food', 'khabar', 'cha', 'tea', 'burger', 'fuchka'], design: { scene: 'food', eyes: 'love', mouth: 'grin', brows: 'raised', extra: 'hearts', motion: 'bounce' } },
  { keys: ['cricket', 'six', 'match', 'khela', 'football', 'win', 'jit'], design: { scene: 'cricket', eyes: 'star', mouth: 'grin', brows: 'raised', extra: 'none', accessory: 'helmet', motion: 'bounce' } },
  { keys: ['eid', 'ramadan', 'salami', 'mubarak'], design: { scene: 'eid', eyes: 'happy', mouth: 'smile', brows: 'normal', extra: 'blush', accessory: 'cap', motion: 'hearts' } },
  { keys: ['brishti', 'rain', 'dhaka', 'jam', 'traffic', 'rickshaw'], design: { scene: 'rain', eyes: 'tear', mouth: 'sad', brows: 'sad', extra: 'tears', motion: 'shake' } },
  { keys: ['issb', 'army', 'officer', 'job', 'office', 'interview', 'boss'], design: { scene: 'office', eyes: 'happy', mouth: 'flat', brows: 'normal', extra: 'sweat', accessory: 'cap', motion: 'pop' } },
  { keys: ['taka', 'salary', 'broke', 'money', 'pocket', 'dam', 'expensive'], design: { scene: 'plain', eyes: 'tear', mouth: 'sad', brows: 'sad', extra: 'tears', motion: 'shake' } },
  { keys: ['love', 'valobasha', 'bhalobasha', 'crush', 'heart', 'tumi'], design: { scene: 'plain', eyes: 'love', mouth: 'smile', brows: 'raised', extra: 'hearts', motion: 'hearts' } },
  { keys: ['rag', 'angry', 'matha gorom', 'hate'], design: { scene: 'plain', eyes: 'angry', mouth: 'flat', brows: 'angry', extra: 'sweat', motion: 'shake' } },
  { keys: ['happy', 'khushi', 'moja', 'fun', 'party', 'birthday'], design: { scene: 'plain', eyes: 'happy', mouth: 'grin', brows: 'raised', extra: 'blush', motion: 'bounce' } },
  { keys: ['sad', 'kanna', 'cry', 'dukkho', 'miss'], design: { scene: 'plain', eyes: 'tear', mouth: 'sad', brows: 'sad', extra: 'tears', motion: 'blink' } },
  { keys: ['wow', 'shock', 'obak', 'surprise', 'ki bolo'], design: { scene: 'plain', eyes: 'shocked', mouth: 'wow', brows: 'raised', extra: 'sweat', motion: 'pop' } },
];

function detect(text: string): Partial<Design> {
  const t = text.toLowerCase();
  for (const r of RULES) if (r.keys.some((k) => t.includes(k))) return r.design;
  return { scene: 'plain', eyes: 'happy', mouth: 'smile', brows: 'normal', extra: 'blush', motion: 'bounce' };
}

/* ---------- canvas drawing: face + scene merged into ONE picture ---------- */
function rr(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function circle(c: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = fill; c.fill();
}
function heart(c: CanvasRenderingContext2D, x: number, y: number, s: number, fill: string) {
  c.save(); c.translate(x, y); c.scale(s / 30, s / 30); c.beginPath();
  c.moveTo(0, 10); c.bezierCurveTo(-22, -8, -10, -24, 0, -12);
  c.bezierCurveTo(10, -24, 22, -8, 0, 10); c.fillStyle = fill; c.fill(); c.restore();
}
function wrap(c: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.split(/\s+/).filter(Boolean); const lines: string[] = []; let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (c.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

const SCENE_BG: Record<Scene, [string, string]> = {
  exam: ['#FFE9A8', '#FFC978'], bed: ['#2E3A67', '#6B7BB8'], rain: ['#9DB8C9', '#5E7E96'],
  cricket: ['#8ED081', '#3E9B4F'], food: ['#FFE3C2', '#FFB26B'], office: ['#D9E8F5', '#9CC0E7'],
  eid: ['#123B2A', '#1F6B4A'], plain: ['#FFF3D6', '#FFD9A0'],
};

function drawScene(c: CanvasRenderingContext2D, S: number, d: Design, t: number) {
  const [a, b] = SCENE_BG[d.scene];
  const g = c.createLinearGradient(0, 0, 0, S); g.addColorStop(0, a); g.addColorStop(1, b);
  c.fillStyle = g; c.fillRect(0, 0, S, S);
  const u = S / 100;
  if (d.scene === 'bed' || d.scene === 'eid') {
    c.fillStyle = '#FFF6C9';
    for (let i = 0; i < 26; i++) circle(c, ((i * 37) % 100) * u, ((i * 23) % 55) * u, 0.7 * u, '#FFF6C9');
    circle(c, 84 * u, 16 * u, 6 * u, '#FFF3B0'); circle(c, 81.5 * u, 14.5 * u, 5 * u, a);
  } else if (d.scene !== 'rain') {
    circle(c, 86 * u, 15 * u, 7 * u, '#FFD93D');
    c.fillStyle = 'rgba(255,255,255,.85)';
    [[18, 14], [70, 10]].forEach(([x, y]) => { circle(c, x * u, y * u, 4.5 * u, 'rgba(255,255,255,.85)'); circle(c, (x + 5) * u, y * u, 3.5 * u, 'rgba(255,255,255,.85)'); });
  }
  if (d.scene === 'rain') {
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 0.5 * u; c.lineCap = 'round';
    for (let i = 0; i < 42; i++) {
      const x = ((i * 29) % 100) * u, y = (((i * 41) + t * 60) % 100) * u;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x - 1.2 * u, y + 3.4 * u); c.stroke();
    }
    circle(c, 16 * u, 13 * u, 6 * u, '#E8EEF2'); circle(c, 24 * u, 12 * u, 5 * u, '#D7E2EA');
  }
  // ground / furniture the character belongs to
  if (d.scene === 'cricket') {
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(0, 78 * u, S, 1.2 * u);
    c.fillStyle = '#E8D9A8'; rr(c, 38 * u, 76 * u, 24 * u, 24 * u, 2 * u); c.fill();
  } else if (d.scene === 'exam' || d.scene === 'office') {
    c.fillStyle = d.scene === 'exam' ? '#8A5A33' : '#5B7A99'; c.fillRect(0, 82 * u, S, 18 * u);
    c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, 82 * u, S, 1.6 * u);
  } else if (d.scene === 'bed') {
    c.fillStyle = '#F4F1FF'; rr(c, 4 * u, 76 * u, 92 * u, 20 * u, 5 * u); c.fill();
    c.fillStyle = '#8FA3E8'; rr(c, 4 * u, 86 * u, 92 * u, 14 * u, 5 * u); c.fill();
    c.fillStyle = '#FFFFFF'; rr(c, 8 * u, 72 * u, 26 * u, 11 * u, 5 * u); c.fill();
  } else if (d.scene === 'food') {
    c.fillStyle = '#A0522D'; c.fillRect(0, 84 * u, S, 16 * u);
  } else {
    c.fillStyle = 'rgba(0,0,0,.10)'; c.beginPath(); c.ellipse(50 * u, 93 * u, 34 * u, 5 * u, 0, 0, Math.PI * 2); c.fill();
  }
  // props, placed inside the scene (not floating stickers)
  c.textAlign = 'center'; c.textBaseline = 'middle';
  const prop = (e: string, x: number, y: number, s: number) => { c.font = `${s * u}px serif`; c.fillText(e, x * u, y * u); };
  if (d.scene === 'exam') { prop('📚', 14, 76, 13); prop('⏰', 87, 74, 12); prop('✏️', 78, 86, 9); prop('📖', 24, 88, 10); }
  if (d.scene === 'bed') { prop('🌙', 88, 34, 11); prop('🧸', 88, 80, 12); }
  if (d.scene === 'rain') { prop('☂️', 50, 30, 30); prop('🛺', 13, 86, 13); }
  if (d.scene === 'cricket') { prop('🏏', 84, 76, 15); prop('🏆', 13, 82, 12); prop('🎾', 24, 92, 8); }
  if (d.scene === 'food') { prop('🍛', 50, 90, 17); prop('🥤', 84, 84, 11); prop('🍗', 15, 86, 11); }
  if (d.scene === 'office') { prop('💻', 16, 78, 13); prop('📋', 86, 78, 11); prop('🏅', 86, 34, 10); }
  if (d.scene === 'eid') { prop('🕌', 14, 84, 15); prop('🏮', 88, 40, 12); prop('🏮', 10, 38, 10); prop('🍮', 86, 88, 11); }
}

function drawFace(c: CanvasRenderingContext2D, S: number, d: Design, t: number) {
  const u = S / 100;
  let dx = 0, dy = 0;
  if (d.motion === 'bounce') dy = -Math.abs(Math.sin(t * Math.PI * 2)) * 3.2 * u;
  if (d.motion === 'shake') dx = Math.sin(t * Math.PI * 10) * 1.1 * u;
  const cx = 50 * u + dx, cy = 56 * u + dy, R = 24 * u;
  // body / shirt merged under the face
  c.fillStyle = d.shirt;
  c.beginPath(); c.ellipse(cx, cy + R * 1.55, R * 1.05, R * 0.95, 0, Math.PI, 0); c.fill();
  rr(c, cx - R * 1.05, cy + R * 1.5, R * 2.1, R * 0.9, R * 0.3); c.fill();
  c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath();
  c.moveTo(cx - R * 0.32, cy + R * 1.08); c.lineTo(cx + R * 0.32, cy + R * 1.08); c.lineTo(cx, cy + R * 1.5); c.closePath(); c.fill();
  // neck + ears + face (one character)
  c.fillStyle = d.skin; rr(c, cx - R * 0.28, cy + R * 0.72, R * 0.56, R * 0.55, R * 0.2); c.fill();
  circle(c, cx - R, cy + R * 0.05, R * 0.2, d.skin); circle(c, cx + R, cy + R * 0.05, R * 0.2, d.skin);
  circle(c, cx, cy, R, d.skin);
  // hair
  c.fillStyle = d.hair; c.beginPath();
  c.ellipse(cx, cy - R * 0.62, R * 0.98, R * 0.52, 0, Math.PI, 0); c.fill();
  c.beginPath(); c.ellipse(cx - R * 0.34, cy - R * 0.86, R * 0.42, R * 0.3, -0.25, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.ellipse(cx + R * 0.38, cy - R * 0.9, R * 0.4, R * 0.28, 0.2, 0, Math.PI * 2); c.fill();
  const eyeY = cy - R * 0.08, eyeDX = R * 0.42;
  const blink = d.motion === 'blink' && (t % 1) > 0.86;
  const eye = (x: number, kind: Eyes) => {
    c.strokeStyle = '#26201C'; c.fillStyle = '#26201C'; c.lineWidth = R * 0.075; c.lineCap = 'round';
    if (blink || kind === 'sleepy') {
      c.beginPath(); c.arc(x, eyeY - R * 0.04, R * 0.16, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
    } else if (kind === 'happy') {
      c.beginPath(); c.arc(x, eyeY + R * 0.08, R * 0.17, 1.1 * Math.PI, 1.9 * Math.PI); c.stroke();
    } else if (kind === 'love') heart(c, x, eyeY, R * 0.42, '#E63950');
    else if (kind === 'star') { c.font = `${R * 0.5}px serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('⭐', x, eyeY); }
    else if (kind === 'wink' && x > cx) { c.beginPath(); c.moveTo(x - R * 0.15, eyeY); c.lineTo(x + R * 0.15, eyeY); c.stroke(); }
    else {
      const r = kind === 'shocked' ? R * 0.17 : R * 0.115;
      circle(c, x, eyeY, r + R * 0.045, '#FFFFFF'); circle(c, x, eyeY, r, '#26201C');
      circle(c, x + r * 0.35, eyeY - r * 0.35, r * 0.32, '#FFFFFF');
    }
  };
  eye(cx - eyeDX, d.eyes); eye(cx + eyeDX, d.eyes);
  // brows
  c.strokeStyle = d.hair; c.lineWidth = R * 0.09; c.lineCap = 'round';
  const brow = (x: number, dir: number) => {
    const y = eyeY - R * 0.34 + (d.brows === 'raised' ? -R * 0.08 : 0);
    const tilt = d.brows === 'angry' ? -R * 0.13 : d.brows === 'sad' ? R * 0.11 : 0;
    c.beginPath(); c.moveTo(x - R * 0.2, y + tilt * dir); c.lineTo(x + R * 0.2, y - tilt * dir); c.stroke();
  };
  brow(cx - eyeDX, 1); brow(cx + eyeDX, -1);
  // nose
  c.strokeStyle = 'rgba(120,72,40,.75)'; c.lineWidth = R * 0.055;
  c.beginPath(); c.arc(cx + R * 0.04, cy + R * 0.22, R * 0.1, 0.2 * Math.PI, 0.85 * Math.PI); c.stroke();
  // mouth
  const my = cy + R * 0.46; c.strokeStyle = '#7A3324'; c.fillStyle = '#7A3324'; c.lineWidth = R * 0.085; c.lineCap = 'round';
  if (d.mouth === 'smile') { c.beginPath(); c.arc(cx, my - R * 0.1, R * 0.3, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); }
  else if (d.mouth === 'grin') {
    c.beginPath(); c.arc(cx, my - R * 0.14, R * 0.36, 0.05 * Math.PI, 0.95 * Math.PI); c.closePath(); c.fill();
    c.fillStyle = '#FFFFFF'; rr(c, cx - R * 0.3, my - R * 0.13, R * 0.6, R * 0.14, R * 0.05); c.fill();
  } else if (d.mouth === 'sleepy') { circle(c, cx, my, R * 0.13, '#7A3324'); }
  else if (d.mouth === 'wow') { c.beginPath(); c.ellipse(cx, my, R * 0.16, R * 0.22, 0, 0, Math.PI * 2); c.fill(); }
  else if (d.mouth === 'sad') { c.beginPath(); c.arc(cx, my + R * 0.26, R * 0.28, 1.15 * Math.PI, 1.85 * Math.PI); c.stroke(); }
  else if (d.mouth === 'tongue') {
    c.beginPath(); c.arc(cx, my - R * 0.12, R * 0.3, 0.1 * Math.PI, 0.9 * Math.PI); c.stroke();
    c.fillStyle = '#F27D9B'; rr(c, cx - R * 0.13, my + R * 0.08, R * 0.26, R * 0.3, R * 0.12); c.fill();
  } else { c.beginPath(); c.moveTo(cx - R * 0.22, my); c.lineTo(cx + R * 0.22, my); c.stroke(); }
  // extras merged on the face
  if (d.extra === 'blush' || d.eyes === 'love') {
    c.fillStyle = 'rgba(244,114,140,.55)';
    c.beginPath(); c.ellipse(cx - R * 0.62, cy + R * 0.34, R * 0.2, R * 0.12, 0, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(cx + R * 0.62, cy + R * 0.34, R * 0.2, R * 0.12, 0, 0, Math.PI * 2); c.fill();
  }
  if (d.extra === 'tears' || d.eyes === 'tear') {
    c.fillStyle = '#57B7E8';
    [-1, 1].forEach((s) => {
      const x = cx + s * eyeDX, y = eyeY + R * 0.34 + ((t * 2 + (s > 0 ? 0.5 : 0)) % 1) * R * 0.3;
      c.beginPath(); c.moveTo(x, y - R * 0.16);
      c.quadraticCurveTo(x + R * 0.13, y + R * 0.05, x, y + R * 0.16);
      c.quadraticCurveTo(x - R * 0.13, y + R * 0.05, x, y - R * 0.16); c.fill();
    });
  }
  if (d.extra === 'sweat') {
    c.fillStyle = '#7FD1F0';
    const y = cy - R * 0.55 + ((t * 1.6) % 1) * R * 0.35;
    c.beginPath(); c.moveTo(cx + R * 0.92, y - R * 0.18);
    c.quadraticCurveTo(cx + R * 1.08, y + R * 0.06, cx + R * 0.92, y + R * 0.2);
    c.quadraticCurveTo(cx + R * 0.76, y + R * 0.06, cx + R * 0.92, y - R * 0.18); c.fill();
  }
  if (d.extra === 'hearts' || d.motion === 'hearts') {
    for (let i = 0; i < 5; i++) {
      const p = (t * 0.7 + i / 5) % 1;
      heart(c, cx + Math.sin(i * 2.4) * R * 1.25, cy - R * 0.5 - p * R * 1.15, R * (0.3 + p * 0.22), i % 2 ? '#FF6B8A' : '#E63950');
    }
  }
  if (d.extra === 'zzz' || d.motion === 'zzz') {
    c.fillStyle = d.scene === 'bed' ? '#DCE6FF' : '#3B4A8C'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 0; i < 3; i++) {
      const p = (t * 0.55 + i / 3) % 1;
      c.font = `800 ${(3.4 + p * 4.4) * u}px 'Plus Jakarta Sans', sans-serif`;
      c.globalAlpha = 1 - p * 0.55;
      c.fillText('Z', cx + R * 0.95 + p * R * 0.55, cy - R * 0.85 - p * R * 0.8);
    }
    c.globalAlpha = 1;
  }
  // accessory on the head
  if (d.accessory === 'cap') {
    c.fillStyle = '#1F6B4A'; c.beginPath(); c.ellipse(cx, cy - R * 0.78, R * 0.92, R * 0.5, 0, Math.PI, 0); c.fill();
    c.fillStyle = '#17573C'; c.beginPath(); c.ellipse(cx + R * 0.55, cy - R * 0.72, R * 0.72, R * 0.17, 0.08, 0, Math.PI * 2); c.fill();
    circle(c, cx, cy - R * 1.24, R * 0.13, '#E63950');
  } else if (d.accessory === 'glasses') {
    c.strokeStyle = '#26201C'; c.lineWidth = R * 0.07;
    [-1, 1].forEach((s) => { c.beginPath(); c.arc(cx + s * eyeDX, eyeY, R * 0.27, 0, Math.PI * 2); c.stroke(); });
    c.beginPath(); c.moveTo(cx - eyeDX + R * 0.27, eyeY); c.lineTo(cx + eyeDX - R * 0.27, eyeY); c.stroke();
  } else if (d.accessory === 'headphones') {
    c.strokeStyle = '#26201C'; c.lineWidth = R * 0.16;
    c.beginPath(); c.arc(cx, cy - R * 0.12, R * 1.04, 1.05 * Math.PI, 1.95 * Math.PI); c.stroke();
    c.fillStyle = '#FF4925';
    rr(c, cx - R * 1.22, cy - R * 0.28, R * 0.34, R * 0.66, R * 0.15); c.fill();
    rr(c, cx + R * 0.88, cy - R * 0.28, R * 0.34, R * 0.66, R * 0.15); c.fill();
  } else if (d.accessory === 'helmet') {
    c.fillStyle = '#1F6B4A'; c.beginPath(); c.ellipse(cx, cy - R * 0.55, R * 1.06, R * 0.78, 0, Math.PI, 0); c.fill();
    c.fillRect(cx - R * 1.06, cy - R * 0.62, R * 2.12, R * 0.16);
    c.strokeStyle = '#D9DEE6'; c.lineWidth = R * 0.05;
    for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(cx + i * R * 0.24, cy - R * 0.42); c.lineTo(cx + i * R * 0.24, cy + R * 0.42); c.stroke(); }
  } else if (d.accessory === 'crown') {
    c.fillStyle = '#FFC93D'; c.beginPath();
    c.moveTo(cx - R * 0.55, cy - R * 1.02); c.lineTo(cx - R * 0.55, cy - R * 1.42); c.lineTo(cx - R * 0.26, cy - R * 1.16);
    c.lineTo(cx, cy - R * 1.52); c.lineTo(cx + R * 0.26, cy - R * 1.16); c.lineTo(cx + R * 0.55, cy - R * 1.42);
    c.lineTo(cx + R * 0.55, cy - R * 1.02); c.closePath(); c.fill();
  }
}

function drawAll(c: CanvasRenderingContext2D, S: number, d: Design, t: number, captionOverride?: string) {
  drawScene(c, S, d, t);
  drawFace(c, S, d, t);
  const caption = (captionOverride ?? d.caption).trim();
  if (!caption) return;
  const u = S / 100;
  const pop = d.motion === 'pop' ? 1 + Math.sin(Math.min(1, t * 2) * Math.PI) * 0.07 : 1;
  c.save(); c.translate(50 * u, 13.5 * u); c.scale(pop, pop); c.translate(-50 * u, -13.5 * u);
  c.font = `800 ${5.4 * u}px 'Plus Jakarta Sans', sans-serif`;
  const lines = wrap(c, caption, 76 * u);
  const w = Math.min(88 * u, Math.max(...lines.map((l) => c.measureText(l).width)) + 9 * u);
  const h = lines.length * 6.8 * u + 5.4 * u, x = 50 * u - w / 2, y = 13.5 * u - h / 2;
  c.shadowColor = 'rgba(0,0,0,.22)'; c.shadowBlur = 1.6 * u; c.shadowOffsetY = 0.7 * u;
  c.fillStyle = '#FFFFFF'; rr(c, x, y, w, h, 4.4 * u); c.fill();
  c.shadowColor = 'transparent';
  c.beginPath(); c.moveTo(45 * u, y + h - 0.4 * u); c.lineTo(55 * u, y + h - 0.4 * u); c.lineTo(50 * u, y + h + 4.6 * u); c.closePath();
  c.fillStyle = '#FFFFFF'; c.fill();
  c.fillStyle = '#1D2430'; c.textAlign = 'center'; c.textBaseline = 'middle';
  lines.forEach((l, i) => c.fillText(l, 50 * u, y + 4.6 * u + i * 6.8 * u));
  c.restore();
}

const SKINS = ['#FFE0BD', '#F2C184', '#D99A5B', '#A96B3F', '#7C4A2D'];
const HAIRS = ['#2B2118', '#000000', '#5B3A1E', '#8A8D93', '#B03A2E'];
const SHIRTS = ['#FF4925', '#1F6B4A', '#2563EB', '#FFC93D', '#7C3AED', '#111827'];

function Chip(props: { active?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={props.onClick}
      className={`min-h-11 rounded-full px-3.5 py-2 text-sm font-bold border-2 transition active:scale-95 ${
        props.active ? 'bg-[#FF4925] border-[#FF4925] text-white' : 'bg-white border-slate-200 text-slate-800'}`}>
      {props.children}
    </button>
  );
}
function Swatches(props: { colors: string[]; value: string; onPick: (c: string) => void; label: string }) {
  return (
    <div>
      <p className="text-xs font-extrabold uppercase tracking-wide text-slate-500 mb-1.5">{props.label}</p>
      <div className="flex gap-2 flex-wrap">
        {props.colors.map((col) => (
          <button key={col} aria-label={`${props.label} ${col}`} onClick={() => props.onPick(col)}
            className={`w-11 h-11 rounded-full border-4 ${props.value === col ? 'border-[#FF4925] scale-110' : 'border-white shadow'}`}
            style={{ background: col }} />
        ))}
      </div>
    </div>
  );
}

export default function OneToolbox() {
  const [design, setDesign] = useState<Design>(() => {
    try {
      const q = new URLSearchParams(location.search).get('d');
      if (q) return { ...DEFAULT, ...JSON.parse(decodeURIComponent(escape(atob(q.replace(/-/g, '+').replace(/_/g, '/'))))) };
    } catch { /* fresh start */ }
    return DEFAULT;
  });
  const [tool, setTool] = useState<Tool>('text');
  const [idea, setIdea] = useState('exam kalke, ghum chai');
  const [playing, setPlaying] = useState(true);
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState('');
  const history = useRef<Design[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef(design); stateRef.current = design;
  const playRef = useRef(playing); playRef.current = playing;

  useEffect(() => {
    let raf = 0; const start = performance.now();
    const loop = (now: number) => {
      const cv = canvasRef.current;
      if (cv) {
        const ctx = cv.getContext('2d');
        if (ctx) drawAll(ctx, cv.width, stateRef.current, playRef.current ? ((now - start) / 1600) * stateRef.current.speed : 0.25);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const patch = (p: Partial<Design>, record = true) => {
    if (record) { history.current.push(design); if (history.current.length > 30) history.current.shift(); }
    setDesign({ ...design, ...p });
  };
  const undo = () => { const prev = history.current.pop(); if (prev) setDesign(prev); };
  const surprise = () => {
    const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
    const tpl = pick(TEMPLATES);
    patch({ ...tpl.design, skin: pick(SKINS), hair: pick(HAIRS), shirt: pick(SHIRTS) });
    setMsg(`Surprise: ${tpl.name}`);
  };
  const makeFromText = () => {
    const text = idea.trim(); if (!text) return;
    patch({ ...detect(text), caption: text.length > 60 ? text.slice(0, 60) : text });
    setMsg('Your face + scene + caption, made together.');
  };

  const renderBlob = (size: number, type = 'image/png'): Promise<Blob> => new Promise((resolve, reject) => {
    const cv = document.createElement('canvas'); cv.width = size; cv.height = size;
    const ctx = cv.getContext('2d'); if (!ctx) return reject(new Error('no canvas'));
    drawAll(ctx, size, design, 0.25);
    cv.toBlob((b) => (b ? resolve(b) : reject(new Error('export failed'))), type);
  });
  const download = async (size: number, name: string) => {
    setBusy(name);
    try {
      const blob = await renderBlob(size);
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = name; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      setMsg('Downloaded. Send it on WhatsApp / Messenger!');
    } catch { setMsg('Download failed — try Share instead.'); }
    setBusy('');
  };
  const share = async () => {
    setBusy('share');
    try {
      const blob = await renderBlob(1080);
      const file = new File([blob], 'my-expression.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: 'My expression', text: design.caption });
      } else await download(1080, 'my-expression.png');
    } catch { /* user cancelled */ }
    setBusy('');
  };
  const copyImage = async () => {
    try {
      const blob = await renderBlob(1080);
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      setMsg('Image copied — paste it anywhere.');
    } catch { setMsg('Copy not supported here — use Download.'); }
  };
  const copyRemixLink = async () => {
    const enc = btoa(unescape(encodeURIComponent(JSON.stringify(design)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const url = `${location.origin}${location.pathname}?d=${enc}`;
    try { await navigator.clipboard.writeText(url); setMsg('Remix link copied — friends can open and change it.'); }
    catch { setMsg(url); }
  };
  const exportGif = async () => {
    setBusy('gif'); setMsg('Making your GIF…');
    try {
      const size = 480, count = 16, frames = [];
      const captions = design.frames.map((f) => f.trim()).filter(Boolean);
      for (let i = 0; i < count; i++) {
        const cv = document.createElement('canvas'); cv.width = size; cv.height = size;
        const ctx = cv.getContext('2d'); if (!ctx) throw new Error('no canvas');
        const cap = captions.length ? captions[Math.floor((i / count) * captions.length)] : undefined;
        drawAll(ctx, size, design, (i / count) * design.speed, cap);
        frames.push({ width: size, height: size, data: ctx.getImageData(0, 0, size, size).data, delayMs: Math.round(110 / design.speed) });
        if (i % 4 === 3) await new Promise((r) => setTimeout(r, 0));
      }
      const bytes = encodeGif89a(frames, Math.round(110 / design.speed), true);
      const blob = new Blob([new Uint8Array(bytes)], { type: 'image/gif' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'my-expression.gif'; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      setMsg('GIF downloaded!');
    } catch { setMsg('GIF export failed on this device.'); }
    setBusy('');
  };

  const tools: { id: Tool; label: string; icon: string }[] = [
    { id: 'face', label: 'Face', icon: '😊' }, { id: 'scene', label: 'Scene', icon: '🖼️' },
    { id: 'text', label: 'Text', icon: '✍️' }, { id: 'animate', label: 'Animate', icon: '🎞️' },
  ];

  return (
    <div className="min-h-screen bg-[#FFF7E6] text-slate-900 overflow-x-hidden">
      <header className="max-w-5xl mx-auto px-4 pt-4 pb-2 flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl leading-none font-bold">MEMO <span className="text-[#FF4925]">One Toolbox</span></h1>
          <p className="text-xs font-semibold text-slate-500 mt-1">Preview · your face, your scene, one picture</p>
        </div>
        <div className="flex gap-2">
          <button onClick={undo} className="min-h-11 px-3 rounded-full bg-white border-2 border-slate-200 font-bold text-sm active:scale-95">↩ Undo</button>
          <button onClick={surprise} className="min-h-11 px-3 rounded-full bg-[#FFC93D] border-2 border-[#FFC93D] font-bold text-sm active:scale-95">🎲 Surprise</button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 pb-8 grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
        <section className="min-w-0">
          <div className="flex gap-2 min-w-0">
            <input value={idea} onChange={(e) => setIdea(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && makeFromText()}
              placeholder="Type your idea… exam kalke, ghum chai"
              className="flex-1 min-w-0 min-h-12 rounded-2xl border-2 border-slate-200 bg-white px-4 font-semibold outline-none focus:border-[#FF4925]" />
            <button onClick={makeFromText} className="shrink-0 min-h-12 px-4 rounded-2xl bg-[#FF4925] text-white font-extrabold active:scale-95">Make it</button>
          </div>
          <div className="flex gap-2 mt-3 overflow-x-auto pb-1 max-w-full">
            {TEMPLATES.map((tpl) => (
              <button key={tpl.name} onClick={() => { patch(tpl.design); setIdea(tpl.design.caption || tpl.name); }}
                className="shrink-0 min-h-11 px-3.5 rounded-full bg-white border-2 border-slate-200 font-bold text-sm active:scale-95">
                {tpl.emoji} {tpl.name}
              </button>
            ))}
          </div>
          <canvas ref={canvasRef} width={720} height={720}
            className="block w-full max-w-full h-auto aspect-square rounded-[28px] shadow-xl border-4 border-white mt-3 bg-white" />
          <div className="grid grid-cols-2 gap-2 mt-3">
            <button disabled={!!busy} onClick={() => download(512, 'my-sticker-512.png')}
              className="min-h-13 py-3.5 rounded-2xl bg-[#1F6B4A] text-white font-extrabold text-base active:scale-95 disabled:opacity-60">
              ⬇ Sticker 512
            </button>
            <button disabled={!!busy} onClick={share}
              className="min-h-13 py-3.5 rounded-2xl bg-[#FF4925] text-white font-extrabold text-base active:scale-95 disabled:opacity-60">
              ↗ Share
            </button>
            <button onClick={copyImage} className="min-h-11 py-2.5 rounded-2xl bg-white border-2 border-slate-200 font-bold active:scale-95">Copy image</button>
            <button onClick={() => download(1080, 'my-expression-1080.png')} className="min-h-11 py-2.5 rounded-2xl bg-white border-2 border-slate-200 font-bold active:scale-95">PNG 1080</button>
          </div>
          {msg && <p className="mt-2 text-sm font-bold text-[#1F6B4A] break-words">{msg}</p>}
          <p className="mt-2 text-xs text-slate-500 font-medium">Instant maker in your browser — not AI generation. No login, nothing uploaded.</p>
        </section>

        <section className="min-w-0 bg-white rounded-[28px] border-2 border-slate-100 shadow-sm p-4">
          <div className="grid grid-cols-4 gap-1.5 bg-[#FFF1D6] rounded-full p-1.5">
            {tools.map((tl) => (
              <button key={tl.id} onClick={() => setTool(tl.id)}
                className={`min-h-12 px-1 whitespace-nowrap rounded-full font-extrabold text-[13px] active:scale-95 ${tool === tl.id ? 'bg-[#FF4925] text-white' : 'text-slate-700'}`}>
                {tl.icon} {tl.label}
              </button>
            ))}
          </div>

          {tool === 'face' && (
            <div className="mt-4 space-y-4">
              <Swatches label="Skin" colors={SKINS} value={design.skin} onPick={(c) => patch({ skin: c })} />
              <Swatches label="Hair" colors={HAIRS} value={design.hair} onPick={(c) => patch({ hair: c })} />
              <Swatches label="Shirt" colors={SHIRTS} value={design.shirt} onPick={(c) => patch({ shirt: c })} />
              <div><p className="text-xs font-extrabold uppercase tracking-wide text-slate-500 mb-1.5">Eyes</p>
                <div className="flex gap-2 flex-wrap">
                  {(['happy', 'sleepy', 'love', 'angry', 'shocked', 'tear', 'wink', 'star'] as Eyes[]).map((e) => (
                    <Chip key={e} active={design.eyes === e} onClick={() => patch({ eyes: e })}>{e}</Chip>))}
                </div></div>
              <div><p className="text-xs font-extrabold uppercase tracking-wide text-slate-500 mb-1.5">Mouth</p>
                <div className="flex gap-2 flex-wrap">
                  {(['smile', 'grin', 'sleepy', 'wow', 'sad', 'tongue', 'flat'] as Mouth[]).map((m) => (
                    <Chip key={m} active={design.mouth === m} onClick={() => patch({ mouth: m })}>{m}</Chip>))}
                </div></div>
              <div><p className="text-xs font-extrabold uppercase tracking-wide text-slate-500 mb-1.5">Brows · Extra · Accessory</p>
                <div className="flex gap-2 flex-wrap">
                  {(['normal', 'raised', 'angry', 'sad'] as const).map((b) => (
                    <Chip key={b} active={design.brows === b} onClick={() => patch({ brows: b })}>brow {b}</Chip>))}
                  {(['none', 'blush', 'tears', 'sweat', 'hearts', 'zzz'] as Extra[]).map((e) => (
                    <Chip key={e} active={design.extra === e} onClick={() => patch({ extra: e })}>{e}</Chip>))}
                  {(['none', 'cap', 'glasses', 'headphones', 'helmet', 'crown'] as Accessory[]).map((a) => (
                    <Chip key={a} active={design.accessory === a} onClick={() => patch({ accessory: a })}>{a}</Chip>))}
                </div></div>
            </div>
          )}

          {tool === 'scene' && (
            <div className="mt-4">
              <p className="text-sm font-semibold text-slate-600 mb-3">Your face stays the hero — the place and props change around it.</p>
              <div className="grid grid-cols-2 gap-2">
                {([['exam', '📚 Exam desk'], ['bed', '🛏️ Bed'], ['rain', '🌧️ Dhaka rain'], ['cricket', '🏏 Cricket'],
                   ['food', '🍛 Food table'], ['office', '💼 Office / ISSB'], ['eid', '🌙 Eid'], ['plain', '☀️ Plain']] as [Scene, string][]).map(([s, label]) => (
                  <button key={s} onClick={() => patch({ scene: s })}
                    className={`min-h-14 rounded-2xl border-2 font-extrabold active:scale-95 ${design.scene === s ? 'bg-[#FF4925] border-[#FF4925] text-white' : 'bg-[#FFF7E6] border-slate-200'}`}>
                    {label}
                  </button>))}
              </div>
            </div>
          )}

          {tool === 'text' && (
            <div className="mt-4 space-y-3">
              <label className="block">
                <span className="text-xs font-extrabold uppercase tracking-wide text-slate-500">Caption inside the picture</span>
                <textarea value={design.caption} rows={2} maxLength={90}
                  onChange={(e) => patch({ caption: e.target.value }, false)}
                  className="mt-1.5 w-full rounded-2xl border-2 border-slate-200 px-4 py-3 font-bold outline-none focus:border-[#FF4925]" />
              </label>
              <p className="text-sm font-semibold text-slate-600">
                Type any idea at the top and tap <b>Make it</b> — face, scene and caption are created together.
                Try: <i>biryani</i>, <i>cricket six</i>, <i>Eid salami</i>, <i>Dhaka brishti</i>, <i>salary sesh</i>.
              </p>
              <button onClick={copyRemixLink} className="w-full min-h-12 rounded-2xl bg-[#17202A] text-white font-extrabold active:scale-95">
                🔗 Copy remix link
              </button>
            </div>
          )}

          {tool === 'animate' && (
            <div className="mt-4 space-y-4">
              <div className="flex gap-2 flex-wrap">
                {(['blink', 'bounce', 'shake', 'zzz', 'hearts', 'pop'] as Motion[]).map((m) => (
                  <Chip key={m} active={design.motion === m} onClick={() => patch({ motion: m })}>{m}</Chip>))}
              </div>
              <label className="block">
                <span className="text-xs font-extrabold uppercase tracking-wide text-slate-500">Speed · {design.speed.toFixed(1)}×</span>
                <input type="range" min={0.5} max={2} step={0.1} value={design.speed}
                  onChange={(e) => patch({ speed: Number(e.target.value) }, false)} className="w-full accent-[#FF4925] h-11" />
              </label>
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wide text-slate-500 mb-1.5">Caption frames (optional, GIF only)</p>
                {design.frames.map((f, i) => (
                  <input key={i} value={f} placeholder={`Frame ${i + 1} caption`}
                    onChange={(e) => { const frames = [...design.frames]; frames[i] = e.target.value; patch({ frames }, false); }}
                    className="w-full min-h-11 mb-2 rounded-xl border-2 border-slate-200 px-3 font-semibold outline-none focus:border-[#FF4925]" />
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => setPlaying(!playing)} className="min-h-12 rounded-2xl bg-white border-2 border-slate-200 font-extrabold active:scale-95">
                  {playing ? '⏸ Pause preview' : '▶ Play preview'}
                </button>
                <button disabled={busy === 'gif'} onClick={exportGif}
                  className="min-h-12 rounded-2xl bg-[#7C3AED] text-white font-extrabold active:scale-95 disabled:opacity-60">
                  {busy === 'gif' ? 'Making…' : '⬇ Download GIF'}
                </button>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
