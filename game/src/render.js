// Drawing only: the night market as one hand-painted inline SVG, plus the
// dialogue bar, the inventory strip and the win panel as plain page text.
// buildScene paints the market once; update moves Mira, lights the flame
// and refreshes the words, so a frame never rebuilds the picture.

import { FIELD, FONT, HOTSPOTS, PALETTE, UI_FONT } from './config.js';

export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

const STARS = [
  [60, 48, 1.6], [150, 90, 1.2], [240, 40, 1.8], [330, 110, 1.1], [430, 55, 1.5],
  [540, 95, 1.2], [640, 38, 1.7], [740, 80, 1.1], [850, 45, 1.6], [950, 100, 1.2],
  [1050, 50, 1.8], [1150, 85, 1.3], [1230, 40, 1.5], [90, 150, 1.1], [1180, 160, 1.2],
  [380, 150, 1.0], [700, 140, 1.0], [1010, 140, 1.1], [520, 170, 1.0], [880, 170, 1.0],
];

const BULBS = [120, 260, 400, 540, 680, 820, 960, 1100];

function starDots() {
  return STARS.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#f7ead2" opacity="0.85"/>`).join('');
}

function bulbRow() {
  return BULBS.map((x) => {
    const sag = 30 + 18 * Math.sin(x / 180);
    const y = 118 + sag;
    return `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + 9}" stroke="#2a1c14" stroke-width="1.5"/>` +
      `<circle cx="${x}" cy="${y + 14}" r="6" fill="${PALETTE.lanternGlow}"/>` +
      `<circle cx="${x}" cy="${y + 14}" r="11" fill="${PALETTE.lanternGlow}" opacity="0.18"/>`;
  }).join('');
}

function awningStripes(x, y, w, h) {
  let out = '';
  const stripes = 6;
  for (let i = 0; i < stripes; i += 1) {
    out += `<rect x="${x + (i * w) / stripes}" y="${y}" width="${w / stripes}" height="${h}" fill="${i % 2 ? PALETTE.awningCream : PALETTE.awningRed}"/>`;
  }
  return out;
}

function hotspotLayer() {
  return HOTSPOTS.map((spot) => `
    <g class="hotspot" data-hotspot="${spot.id}">
      <circle class="halo" cx="${spot.x}" cy="${spot.y}" r="${spot.radius}"/>
      <circle class="halo-ring" cx="${spot.x}" cy="${spot.y}" r="${spot.radius * 0.62}"/>
      <text class="hotspot-label" x="${spot.x}" y="${spot.y + spot.radius + 20}">${spot.label}</text>
    </g>`).join('');
}

function sceneMarkup() {
  return `
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${PALETTE.skyTop}"/><stop offset="0.55" stop-color="${PALETTE.skyMid}"/><stop offset="1" stop-color="${PALETTE.skyLow}"/>
    </linearGradient>
    <linearGradient id="groundGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${PALETTE.cobble}"/><stop offset="1" stop-color="${PALETTE.ground}"/>
    </linearGradient>
    <radialGradient id="moonGlow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="${PALETTE.moon}" stop-opacity="0.55"/><stop offset="1" stop-color="${PALETTE.moon}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="lightPool" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="${PALETTE.lanternGlow}" stop-opacity="0.34"/><stop offset="1" stop-color="${PALETTE.lanternGlow}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="cobbles" width="72" height="34" patternUnits="userSpaceOnUse">
      <rect width="72" height="34" fill="none"/>
      <ellipse cx="18" cy="10" rx="16" ry="7" fill="${PALETTE.cobbleDark}" opacity="0.55"/>
      <ellipse cx="54" cy="26" rx="16" ry="7" fill="${PALETTE.cobbleDark}" opacity="0.55"/>
      <ellipse cx="54" cy="8" rx="14" ry="6" fill="#54402f" opacity="0.5"/>
      <ellipse cx="18" cy="27" rx="14" ry="6" fill="#54402f" opacity="0.5"/>
    </pattern>
  </defs>

  <rect width="1280" height="400" fill="url(#sky)"/>
  ${starDots()}
  <circle cx="1120" cy="92" r="90" fill="url(#moonGlow)"/>
  <circle cx="1120" cy="92" r="42" fill="${PALETTE.moon}"/>
  <circle cx="1106" cy="80" r="8" fill="#dccda4" opacity="0.7"/>
  <circle cx="1134" cy="104" r="6" fill="#dccda4" opacity="0.7"/>
  <path d="M0 400 L120 330 L210 385 L330 320 L470 390 L600 335 L760 395 L900 330 L1040 390 L1160 340 L1280 385 L1280 400 Z" fill="#241a33"/>
  <path d="M0 400 L90 360 L190 395 L300 355 L430 398 L560 360 L700 398 L830 358 L980 398 L1120 362 L1280 396 L1280 400 Z" fill="#1b1226"/>
  <path d="M60 108 Q 640 210 1220 104" fill="none" stroke="#241a1c" stroke-width="3"/>
  ${bulbRow()}

  <rect x="0" y="400" width="1280" height="240" fill="url(#groundGrad)"/>
  <rect x="0" y="400" width="1280" height="240" fill="url(#cobbles)"/>
  <rect x="0" y="398" width="1280" height="4" fill="#241a16"/>

  <!-- Dark Alley: two old buildings and the black arch between them -->
  <g>
    <rect x="1020" y="300" width="70" height="240" fill="#2b1d33"/>
    <rect x="1180" y="290" width="100" height="250" fill="#241828"/>
    <rect x="1032" y="316" width="46" height="60" fill="#3a2a45"/>
    <rect x="1196" y="306" width="52" height="66" fill="#33233e"/>
    <path d="M1090 300 L1090 420 Q1090 360 1140 360 Q1190 360 1190 420 L1190 540 L1090 540 Z" fill="#0a0612"/>
    <path d="M1090 300 L1090 420 Q1090 360 1140 360 Q1190 360 1190 420" fill="none" stroke="#4a3550" stroke-width="5"/>
    <rect x="1104" y="470" width="26" height="34" fill="#2c1e33"/>
    <circle id="coinGlint" cx="1140" cy="520" r="5" fill="${PALETTE.silver}" opacity="0"/>
  </g>

  <!-- Pak Teh's Tea Stall -->
  <g>
    <rect x="150" y="392" width="10" height="150" fill="${PALETTE.woodDark}"/>
    <rect x="250" y="392" width="10" height="150" fill="${PALETTE.woodDark}"/>
    ${awningStripes(138, 372, 134, 30)}
    <rect x="138" y="398" width="134" height="6" fill="${PALETTE.woodDark}"/>
    <rect x="146" y="470" width="118" height="72" fill="${PALETTE.wood}"/>
    <rect x="146" y="470" width="118" height="10" fill="${PALETTE.woodDark}"/>
    <path d="M196 428 h22 l-3 26 a10 10 0 0 1 -16 0 Z" fill="#3f6b4f"/>
    <path d="M218 436 q12 4 0 12" fill="none" stroke="#3f6b4f" stroke-width="4"/>
    <path d="M202 424 q4 -10 0 -18 M212 424 q-4 -10 0 -18" fill="none" stroke="#e8dcc8" stroke-width="2" opacity="0.7"/>
    <circle cx="168" cy="462" r="7" fill="${PALETTE.teaGreen}"/>
    <circle cx="240" cy="462" r="7" fill="#c96a3b"/>
    <circle cx="205" cy="352" r="12" fill="${PALETTE.lanternGlow}" opacity="0.9"/>
    <circle cx="205" cy="352" r="20" fill="${PALETTE.lanternGlow}" opacity="0.2"/>
    <path d="M196 332 h18 M205 322 v10" stroke="${PALETTE.woodDark}" stroke-width="3"/>
  </g>

  <!-- Old Brazier -->
  <g>
    <path d="M452 540 L508 540 L498 570 L462 570 Z" fill="#5a5148"/>
    <path d="M448 540 h64 l-6 12 h-52 Z" fill="#3d3831"/>
    <ellipse cx="480" cy="536" rx="34" ry="10" fill="#2e2a26"/>
    <g id="brazierFlame">
      <circle cx="480" cy="512" r="26" fill="${PALETTE.lanternFlame}" opacity="0.25"/>
      <path d="M480 484 q14 16 8 30 q-4 8 -8 8 q-4 0 -8 -8 q-6 -14 8 -30 Z" fill="${PALETTE.lanternFlame}"/>
      <path d="M480 498 q7 8 4 15 q-2 4 -4 4 q-2 0 -4 -4 q-3 -7 4 -15 Z" fill="#ffd27a"/>
    </g>
    <g id="brazierEmbers">
      <circle cx="470" cy="530" r="4" fill="#7a5a48"/><circle cx="486" cy="532" r="3" fill="#6b4a3a"/><circle cx="480" cy="526" r="3" fill="#5d4438"/>
    </g>
  </g>

  <!-- Crow Merchant's Stall -->
  <g>
    <rect x="742" y="390" width="10" height="152" fill="#241c26"/>
    <rect x="852" y="390" width="10" height="152" fill="#241c26"/>
    ${awningStripes(730, 368, 144, 30)}
    <rect x="730" y="394" width="144" height="6" fill="#1c141f"/>
    <rect x="736" y="470" width="132" height="72" fill="#33242e"/>
    <rect x="736" y="470" width="132" height="10" fill="#241822"/>
    <circle cx="760" cy="462" r="6" fill="${PALETTE.gold}"/>
    <circle cx="790" cy="462" r="5" fill="#7fb069"/>
    <circle cx="828" cy="462" r="6" fill="#b06a8a"/>
    <rect x="772" y="442" width="60" height="28" rx="4" fill="#4a3240"/>
    <path d="M778 468 q-4 -22 10 -32 q6 -14 20 -14 q18 -2 22 12 q3 12 -10 18 q-14 6 -22 4 q-10 -2 -12 4 q-2 8 8 12 l-6 6 q-12 -4 -10 -10 Z" fill="${PALETTE.crowBlack}" stroke="#5a4a6a" stroke-width="1.5"/>
    <circle cx="806" cy="428" r="2.6" fill="#f7ead2"/>
    <path d="M826 430 l14 4 -14 5 Z" fill="${PALETTE.crowBeak}"/>
    <path d="M780 462 q-4 8 0 12 q6 -4 8 -10 Z" fill="${PALETTE.crowBlack}"/>
  </g>

  <!-- Stray Cat -->
  <g>
    <ellipse cx="985" cy="612" rx="20" ry="5" fill="#000" opacity="0.3"/>
    <path d="M972 612 q-4 -26 6 -34 q4 -8 10 0 q2 -8 8 -6 q10 2 8 16 q8 4 6 14 q-2 10 -14 10 q-18 0 -24 0 Z" fill="#2b2118"/>
    <path d="M1002 596 q14 4 12 16 q-10 2 -12 -8 Z" fill="#2b2118"/>
  </g>

  <circle id="lanternGlow" cx="640" cy="540" r="150" fill="url(#lightPool)" opacity="0"/>
  ${hotspotLayer()}

  <!-- Mira, twelve years old, red scarf, drawn around x=0 with her feet at y=0 -->
  <g id="mira" transform="translate(640 596)">
    <ellipse cx="0" cy="3" rx="24" ry="6" fill="#000" opacity="0.35"/>
    <g id="miraBody">
      <rect x="-9" y="-34" width="7" height="34" fill="#2a2118"/>
      <rect x="3" y="-34" width="7" height="34" fill="#2a2118"/>
      <path d="M-13 -78 L13 -78 L20 -34 L-20 -34 Z" fill="${PALETTE.miraDress}"/>
      <path d="M-13 -78 L-20 -50 M13 -78 L20 -50" stroke="#245b56" stroke-width="3" fill="none"/>
      <circle cx="0" cy="-86" r="13" fill="${PALETTE.miraSkin}"/>
      <path d="M-13 -88 a13 13 0 0 1 26 0 l-2 -2 q-11 -8 -22 0 Z" fill="${PALETTE.miraHair}"/>
      <path d="M-13 -88 q-3 14 2 20 q-6 -2 -7 -12 Z" fill="${PALETTE.miraHair}"/>
      <path d="M13 -88 q3 14 -2 20 q6 -2 7 -12 Z" fill="${PALETTE.miraHair}"/>
      <path d="M-11 -74 q11 6 22 0 l3 5 q-14 8 -28 0 Z" fill="${PALETTE.miraScarf}"/>
      <path id="scarfTail" d="M-12 -70 q-16 4 -20 16 q10 2 16 -6 q4 -6 6 -8 Z" fill="${PALETTE.miraScarf}"/>
      <rect x="14" y="-58" width="12" height="14" rx="2" fill="#7a5a34"/>
      <rect x="14" y="-58" width="12" height="4" rx="2" fill="#5d4426"/>
    </g>
  </g>`;
}

const ITEM_ICONS = {
  key: `<svg viewBox="0 0 40 40" width="34" height="34"><circle cx="14" cy="20" r="8" fill="none" stroke="${PALETTE.gold}" stroke-width="4"/><line x1="21" y1="20" x2="34" y2="20" stroke="${PALETTE.gold}" stroke-width="4"/><line x1="29" y1="20" x2="29" y2="26" stroke="${PALETTE.gold}" stroke-width="3"/><line x1="33" y1="20" x2="33" y2="25" stroke="${PALETTE.gold}" stroke-width="3"/></svg>`,
  lantern: `<svg viewBox="0 0 40 40" width="34" height="34"><ellipse cx="20" cy="20" rx="11" ry="14" fill="#f2e3c6" stroke="#a63a3a" stroke-width="2"/><line x1="12" y1="13" x2="28" y2="13" stroke="#a63a3a" stroke-width="2"/><line x1="12" y1="27" x2="28" y2="27" stroke="#a63a3a" stroke-width="2"/><line x1="20" y1="6" x2="20" y2="2" stroke="#6b4a2f" stroke-width="2"/></svg>`,
  coin: `<svg viewBox="0 0 40 40" width="34" height="34"><circle cx="20" cy="20" r="13" fill="${PALETTE.silver}" stroke="#8b939c" stroke-width="2"/><path d="M25 12 a9 9 0 0 0 -6 15" fill="none" stroke="#f7ead2" stroke-width="2"/></svg>`,
  tea: `<svg viewBox="0 0 40 40" width="34" height="34"><path d="M10 16 h18 l-2 14 a6 6 0 0 1 -14 0 Z" fill="#7fb069"/><path d="M28 18 q8 2 0 9" fill="none" stroke="#7fb069" stroke-width="3"/><path d="M15 11 q2 -4 0 -7 M21 11 q-2 -4 0 -7" fill="none" stroke="#e8dcc8" stroke-width="2"/></svg>`,
  book: `<svg viewBox="0 0 40 40" width="34" height="34"><rect x="9" y="6" width="22" height="28" rx="2" fill="#a63a3a"/><rect x="9" y="6" width="5" height="28" fill="#7d2b2b"/><line x1="18" y1="14" x2="27" y2="14" stroke="#f2e3c6" stroke-width="2"/><line x1="18" y1="20" x2="27" y2="20" stroke="#f2e3c6" stroke-width="2"/></svg>`,
};

export function createRenderer() {
  const scene = document.getElementById('scene');
  const mira = () => document.getElementById('mira');
  const speakerEl = document.getElementById('speaker');
  const lineEl = document.getElementById('line');
  const inventoryEl = document.getElementById('inventory');
  const clockEl = document.getElementById('clock');
  const winEl = document.getElementById('winPanel');
  const winTextEl = document.getElementById('winText');

  scene.innerHTML = sceneMarkup();

  function draw(state, world) {
    const m = mira();
    if (m) {
      m.setAttribute('transform', `translate(${Math.round(state.miraX)} ${FIELD.groundY}) scale(${state.facing}, 1)`);
    }
    const flame = document.getElementById('brazierFlame');
    const embers = document.getElementById('brazierEmbers');
    if (flame) flame.style.display = state.lanternLit ? '' : 'none';
    if (embers) embers.style.display = state.lanternLit ? 'none' : '';
    const glow = document.getElementById('lanternGlow');
    if (glow) {
      glow.setAttribute('cx', String(Math.round(state.miraX)));
      glow.style.opacity = state.lanternLit ? '1' : '0';
    }
    const glint = document.getElementById('coinGlint');
    if (glint) glint.style.opacity = state.lanternLit && !state.coinFound ? '1' : '0';
    for (const spot of HOTSPOTS) {
      const group = scene.querySelector(`[data-hotspot="${spot.id}"]`);
      if (group) group.classList.toggle('done', spot.id === 'brazier' && state.lanternLit);
    }
    speakerEl.textContent = state.dialogue.speaker;
    lineEl.textContent = state.dialogue.text;
    clockEl.textContent = `${world.clockText()} — ${world.minutesLeft()} min to midnight`;
    inventoryEl.innerHTML = state.inventory.map((item) =>
      `<div class="slot" title="${world.itemBlurb(item)}">${ITEM_ICONS[item] ?? ''}<span>${world.itemName(item)}${item === 'lantern' && state.lanternLit ? ' · lit' : ''}</span></div>`).join('');
    if (state.won) {
      winEl.style.display = 'flex';
      winTextEl.textContent = 'The market remembers. The recipe is home.';
    } else {
      winEl.style.display = 'none';
    }
  }

  return { draw, scene };
}
