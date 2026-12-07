// Every tuning number, colour and hotspot in one place. The scene is a fixed
// 1280 by 640 logical picture; the page scales it to the window, so no rule
// below depends on the screen size. Below the picture sit the dialogue bar
// and the inventory strip, which together fill a 1280 by 800 window.

export const FIELD = { width: 1280, height: 640, groundY: 596 };

export const MIRA = {
  speed: 460,
  startX: 640,
  height: 96,
  arriveDistance: 6,
};

/** The market clock: the bell rings at midnight, and every errand costs minutes. */
export const CLOCK = { startHour: 11, startMinute: 32, costMinutes: 2, midnightHour: 12 };

export const PALETTE = {
  skyTop: '#141a38',
  skyMid: '#2c2350',
  skyLow: '#5a3350',
  ground: '#3a2a22',
  cobble: '#4a382c',
  cobbleDark: '#33241d',
  moon: '#f5e9c8',
  lanternGlow: '#ffb347',
  lanternFlame: '#ff9a2e',
  awningRed: '#a63a3a',
  awningCream: '#f2e3c6',
  wood: '#6b4a2f',
  woodDark: '#4e3421',
  teaGreen: '#7fb069',
  crowBlack: '#17161f',
  crowBeak: '#e8a33d',
  miraDress: '#2e6f6a',
  miraSkin: '#f2c9a0',
  miraHair: '#3d2b1f',
  miraScarf: '#c0392b',
  silver: '#cfd6dd',
  gold: '#e8b84b',
  panel: '#1d1420',
  panelEdge: '#6b4a2f',
  text: '#f7ead2',
  muted: '#c9b18f',
  accent: '#ffb347',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/**
 * The five places Mira can walk to and use. walkX is where she stops;
 * radius is the click target; label is painted under the glow.
 */
export const HOTSPOTS = [
  { id: 'tea', label: "Pak Teh's Tea Stall", x: 205, y: 470, radius: 86, walkX: 300 },
  { id: 'brazier', label: 'Old Brazier', x: 480, y: 505, radius: 62, walkX: 480 },
  { id: 'crow', label: "Crow Merchant's Stall", x: 800, y: 465, radius: 88, walkX: 700 },
  { id: 'cat', label: 'Stray Cat', x: 985, y: 568, radius: 40, walkX: 920 },
  { id: 'alley', label: 'Dark Alley', x: 1115, y: 450, radius: 78, walkX: 1030 },
];

export const ITEM_DEFS = {
  key: { name: 'Brass Key', blurb: 'The key to Grandmother’s pantry. Warm from Mira’s pocket.' },
  lantern: { name: 'Paper Lantern', blurb: 'Folded paper and bamboo. It waits for a flame.' },
  coin: { name: 'Silver Coin', blurb: 'One bright coin, stamped with a crescent moon.' },
  tea: { name: 'Jasmine Tea', blurb: 'Still steaming. It smells of jasmine and rain.' },
  book: { name: 'Recipe Book', blurb: 'Grandmother’s recipes, safe at last.' },
};
