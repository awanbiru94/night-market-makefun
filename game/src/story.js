// The story and its rules, with no drawing and no browser in it: Mira's
// satchel, the lantern, the coin, the tea and the recipe book, plus the
// neighbours who remember what she has already done. useHotspot() is the
// one place a click lands; it answers with the line to show and the sound
// to play, so the renderer and the screenshot staging share it.

import { CLOCK, HOTSPOTS, ITEM_DEFS, MIRA } from './config.js';

export const EVENT_PICKUP = 1;
export const EVENT_TRADE = 2;
export const EVENT_WIN = 4;
export const EVENT_DENIED = 8;

function clockText(state) {
  const total = CLOCK.startHour * 60 + CLOCK.startMinute + state.minutesSpent;
  const hour = Math.floor(total / 60) % 12 || 12;
  const minute = total % 60;
  return `${hour}:${String(minute).padStart(2, '0')} PM`;
}

function minutesLeft(state) {
  return CLOCK.midnightHour * 60 - (CLOCK.startHour * 60 + CLOCK.startMinute + state.minutesSpent);
}

export function createWorld() {
  const state = {
    miraX: MIRA.startX,
    facing: -1,
    walking: false,
    targetX: MIRA.startX,
    pendingHotspot: null,
    lanternLit: false,
    coinFound: false,
    won: false,
    minutesSpent: 0,
    moves: 0,
    visits: { tea: 0, cat: 0, crow: 0, brazier: 0, alley: 0 },
    inventory: ['key', 'lantern'],
    dialogue: {
      speaker: 'Mira',
      text: 'The Crow Merchant took Grandmother’s recipe book. I have until the midnight bell to win it back.',
    },
  };

  function has(item) {
    return state.inventory.includes(item);
  }

  function take(item) {
    const at = state.inventory.indexOf(item);
    if (at !== -1) state.inventory.splice(at, 1);
  }

  function give(item) {
    if (!has(item)) state.inventory.push(item);
  }

  function say(speaker, text) {
    state.dialogue = { speaker, text };
  }

  function spendTime() {
    state.minutesSpent += CLOCK.costMinutes;
    state.moves += 1;
  }

  /** Pak Teh greets Mira differently every time, by what she has already done. */
  function teaDialogue() {
    state.visits.tea += 1;
    if (has('tea')) {
      say('Pak Teh', 'Careful with that cup, little one — jasmine tea scalds, and crows love it hot.');
      return 0;
    }
    if (has('coin')) {
      take('coin');
      give('tea');
      say('Pak Teh', 'A silver coin for a cup of jasmine tea — a fair trade. The Crow Merchant cannot resist jasmine. Go, before it cools.');
      return EVENT_TRADE;
    }
    if (state.lanternLit) {
      say('Pak Teh', 'Your lantern burns bright tonight. If you are hunting silver, the dark alley keeps what the market drops.');
      return 0;
    }
    if (state.visits.tea === 1) {
      say('Pak Teh', 'You look lost, little one. Tea first, troubles after — but my tea is not free tonight.');
      return 0;
    }
    say('Pak Teh', 'Still here? The brazier by the spice stall has kept a flame for forty years. A lit lantern sees what the dark hides.');
    return 0;
  }

  function brazierDialogue() {
    state.visits.brazier += 1;
    if (state.lanternLit) {
      say('Mira', 'The lantern is already lit. Its light feels like Grandmother’s kitchen.');
      return 0;
    }
    state.lanternLit = true;
    say('Mira', 'The lantern wakes — warm light spills across the cobbles. Now I can see into dark corners.');
    return EVENT_PICKUP;
  }

  function alleyDialogue() {
    state.visits.alley += 1;
    if (state.coinFound) {
      say('Mira', 'Only dust and old posters now. The alley has given up its secret.');
      return 0;
    }
    if (!state.lanternLit) {
      say('Mira', 'Too dark to search. Something rustles inside — I need light first.');
      return EVENT_DENIED;
    }
    state.coinFound = true;
    give('coin');
    say('Mira', 'There! A silver coin, winking in the lantern light. Someone dropped it running from the rain.');
    return EVENT_PICKUP;
  }

  function crowDialogue() {
    state.visits.crow += 1;
    if (state.won) return 0;
    if (has('tea')) {
      take('tea');
      give('book');
      state.won = true;
      say('Crow Merchant', 'Jasmine tea... you drive a hard bargain, little one. The book is yours. The market remembers a fair trade.');
      return EVENT_TRADE | EVENT_WIN;
    }
    if (has('coin')) {
      say('Crow Merchant', 'Silver? I have vaults of silver. Bring me something warm, something fragrant — bring me jasmine tea.');
      return 0;
    }
    if (state.visits.crow === 1) {
      say('Crow Merchant', 'The recipe book? Mine now, by market law. Unless... you bring me a trade worth crowing about.');
      return 0;
    }
    say('Crow Merchant', 'Still empty-handed? The tea stall steams all night, little one. Follow your nose.');
    return 0;
  }

  /** The cat watches everything and hints at the next step, never the whole road. */
  function catDialogue() {
    state.visits.cat += 1;
    if (state.won) {
      say('Stray Cat', 'Mrrp. The market is kind tonight.');
      return 0;
    }
    if (has('tea')) {
      say('Stray Cat', 'Mrrp! That smell... the crow will trade anything for jasmine tea. Anything.');
      return 0;
    }
    if (has('coin')) {
      say('Stray Cat', 'Mrrp. Shiny! Pak Teh trades tea for silver. His stall smells of jasmine.');
      return 0;
    }
    if (state.lanternLit) {
      say('Stray Cat', 'Mrrp. Your light found the alley’s secret once. Look where the shadows are deepest.');
      return 0;
    }
    say('Stray Cat', 'Mrrp. Cold paws, cold night. The brazier’s flame is the warmest thing in this market.');
    return 0;
  }

  const handlers = { tea: teaDialogue, brazier: brazierDialogue, alley: alleyDialogue, crow: crowDialogue, cat: catDialogue };

  /**
   * Run one hotspot's rule at once (the screenshot staging calls this
   * directly; live play calls it when Mira arrives). Returns event flags.
   */
  function useHotspot(id) {
    const handler = handlers[id];
    if (!handler) return 0;
    spendTime();
    return handler();
  }

  /** The line the Crow Merchant speaks when Mira shows the tea but has not traded yet. */
  function peekCrow() {
    if (has('tea') && !state.won) {
      say('Crow Merchant', 'Jasmine tea... still steaming. A fair trade, little one — the book for the tea. Hand it over.');
    }
    return 0;
  }

  function hotspotById(id) {
    return HOTSPOTS.find((spot) => spot.id === id) ?? null;
  }

  return {
    state,
    has,
    give,
    take,
    say,
    useHotspot,
    peekCrow,
    hotspotById,
    clockText: () => clockText(state),
    minutesLeft: () => minutesLeft(state),
    itemBlurb: (item) => ITEM_DEFS[item]?.blurb ?? '',
    itemName: (item) => ITEM_DEFS[item]?.name ?? item,
  };
}
