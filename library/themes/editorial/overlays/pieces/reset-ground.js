import {mount as mountGround} from './draft-ground.js';
import {mount as mountReset} from './fig-reset.js';
import {mount as mountGrind} from './fig-grind.js';
import {mount as mountPraise} from './fig-praise.js';
const SETS = {reset: mountReset, grind: mountGrind, praise: mountPraise};

// The one merlot ground of the "starting over" beats video: draft-ground's cover-line headline slot (cream serif line, stepped gold italic word,
// rolling from the previous shot), ground and comet, with this script's drawings (fig-reset) instead of the first-draft ones.
// props: as draft-ground (base, words, prev, head, fig, comet), figure = props of the drawing piece (null = type only); figure.set picks the
// drawings: 'reset' (fig-reset, the default) or 'grind' (fig-grind, the consistency talk).
export const meta = {duration: 4, live: true};
export const defaults = {base: 0, words: [[0, 'Starting', .3, 'over.']], head: [[0, 'STARTING OVER']], fig: '', comet: {to: [540, 800], at: .4}, figure: null};

export function mount(el, props = defaults) {
  const {figure, ...ground} = {...defaults, ...props}, g = mountGround(el, ground);
  let f = null;
  if (figure) { if (getComputedStyle(el).position === 'static') el.style.position = 'relative'; const host = document.createElement('div'); host.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%'; el.appendChild(host); f = (SETS[figure.set] ?? mountReset)(host, figure); }
  return {seek(t) { g.seek(t); f?.seek(t); }};
}
