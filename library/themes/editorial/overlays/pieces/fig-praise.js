import {C, F, text, label, span, clamp, ease, POP, MAIN, FALL, hash} from '../../kit.js';
import {tool, rrD, circD, put, REG, HAIR} from './_tool.js';
import {sp4} from './_obj.js';
import {lerp} from './_dense.js';

// One printed illustration per phrase of a customer testimonial for a low-priced course ("raise the price"), in the editorial hand (cream outline
// drawn stroke by stroke, flat fills offset against it, one gold spot on the focal part), over the shared ground (reset-ground with figure.set
// 'praise'). props.beat picks the drawing; props.ev = seconds into the shot at which the spoken words land; props.price / props.cost are the
// figures the speaker says. Drawn in a local box centred on (540, 1000) at 1.6x, x within +-300, y within -125..195; an optional FIG. label
// (props.label) sits at y 1386. Pure in t. Beats: tag, steal, stack, simple, scale, card, strike, cloud, bulb, puzzle.
export const meta = {duration: 2.5, live: true};
export const defaults = {beat: 'tag', ev: {}, n: 1, dur: 2.5, sc: 1.6, price: '$9', cost: '$10,000', label: true};
const CY = 1000, LABEL_Y = 1386;
const poly = pts => 'M' + pts.map(q => q[0] + ' ' + q[1]).join('L') + 'Z';
const spark = (g, x, y, col = C.accent, r = 20) => g.append('path').attr('d', sp4(r)).attr('fill', col).attr('opacity', 0).datum({x, y});
const twinkle = (sps, t, at, step = .08) => sps.forEach((n, i) => { const k = Math.max(0, POP(span(t, at + i * step, .3), 1.6)), d = n.datum(); put(n, d.x, d.y, k * (1 + .08 * Math.sin(t * 6 + i))); n.attr('opacity', clamp(k * 2)); });
const pop = (n, t, at, x = 0, y = 0, s = 1, rot = 0) => { const k = Math.max(0, POP(span(t, at, .32), 1.5)); put(n, x, y, s * k, rot); n.attr('opacity', clamp(k * 2)); return k; };
const chip = (g, s, {fill = C.accent, ink = C.ink, w = 200, size = 28} = {}) => { const c = g.append('g').attr('opacity', 0); c.append('path').attr('d', rrD(-w / 2, -30, w, 60, 30)).attr('fill', fill); text(c, 0, 11, s, {font: F.mono, size, weight: 500, track: .12, color: ink, anchor: 'middle'}); return c; };

// a course card: thumbnail with a play button, two title bars and a COURSE chip
function card(T, g, {t0 = 0, drawn = false} = {}) {
  const a = drawn ? -1 : t0, b = drawn ? -.9 : t0;
  T.shape(g, rrD(-190, -120, 380, 300, 24), {fill: C.stone, reg: REG, t0: a + .02, t1: b + .4, f0: a + .2});
  T.shape(g, rrD(-190, -120, 380, 300, 24), {fill: C.surface, t0: a + .05, t1: b + .4, f0: a + .25});
  T.shape(g, rrD(-166, -98, 332, 150, 14), {fill: C.wine, stroke: null, t0: a + .25, f0: a + .25});
  T.shape(g, poly([[-22, -50], [-22, 6], [28, -22]]), {fill: C.accent, stroke: null, t0: a + .35, f0: a + .35});
  T.shape(g, rrD(-166, 74, 230, 18, 9), {fill: C.fog, stroke: null, t0: a + .35, f0: a + .35});
  T.shape(g, rrD(-166, 106, 150, 14, 7), {fill: C.fog, stroke: null, t0: a + .4, f0: a + .4});
}

const BEATS = {
  // raise the price: a price tag on its string, lifted by an arrow
  tag(T, g, ev, p) {
    const tag = g.append('g');
    T.shape(tag, 'M-130 -70H90L170 10L90 90H-130Z', {fill: C.surface, reg: REG, t0: .02, t1: .4, f0: .2});
    T.shape(tag, circD(110, 10, 14), {fill: C.wine, stroke: null, t0: .3, f0: .3});
    T.fade(text(tag, -30, 44, p.price, {font: F.head, size: 120, color: C.ink, anchor: 'middle', opacity: 0}), .3, .25);
    const string = g.append('path').attr('fill', 'none').attr('stroke', C.surface).attr('stroke-width', 4);
    const arrow = g.append('g'); T.shape(arrow, 'M0 60V-90M-44 -46L0 -90L44 -46', {stroke: C.accent, sw: 16, t0: ev.raise, t1: ev.raise + .3});
    return {anchor: [540, 820], tick: t => { const up = MAIN(span(t, ev.raise, .6)), y = 40 - 90 * up; put(tag, -30, y, 1, -8 + 8 * up + 2 * Math.sin(t * 3));
      string.attr('d', `M${(-30 + 110).toFixed(1)} ${(y + 10).toFixed(1)}Q200 ${(y - 100).toFixed(1)} 260 -120`); put(arrow, 250, 110 - 40 * up); }};
  },
  // felt like stealing it: a sack with the price tag tiptoes off, motion lines behind it
  steal(T, g, ev, p) {
    const sack = g.append('g');
    T.shape(sack, 'M-90 -40C-150 20 -140 150 0 150C140 150 150 20 90 -40Z', {fill: C.stone, stroke: C.surface, sw: 4, t0: .02, t1: .4, f0: .2});
    T.shape(sack, 'M-60 -40C-60 -70 -30 -90 0 -90C30 -90 60 -70 60 -40M-90 -40H90', {stroke: C.surface, sw: 6, t0: .2, t1: .4});
    const tg = sack.append('g'); tg.append('path').attr('d', rrD(-56, 30, 112, 70, 12)).attr('fill', C.accent); text(tg, 0, 80, p.price, {font: F.head, size: 52, color: C.ink, anchor: 'middle'}); tg.attr('opacity', 0);
    const lines = [0, 1, 2].map(i => g.append('path').attr('stroke', C.surface).attr('stroke-width', 5).attr('stroke-linecap', 'round').attr('opacity', 0).datum(i));
    return {anchor: [540, 820], tick: t => { const go = MAIN(span(t, ev.steal, 1.2)), x = lerp(-60, 170, go); put(sack, x, 10 - Math.abs(Math.sin(t * 9)) * 16 * (go > 0 && go < 1), .95, 6 * Math.sin(t * 9) * (go > 0 && go < 1)); tg.attr('opacity', ease(span(t, .3, .2)));
      lines.forEach(n => { const i = n.datum(), y = 20 + i * 50; n.attr('d', `M${(x - 200 - i * 20).toFixed(1)} ${y}H${(x - 140).toFixed(1)}`).attr('opacity', (.7 * ease(span(t, ev.steal + .1, .2))).toFixed(3)); }); }};
  },
  // $10,000 of courses and mentorships: course books stacking up, then the receipt
  stack(T, g, ev, p) {
    T.shape(g, 'M-260 190H260', {stroke: C.line, sw: HAIR + 1, t0: .02, t1: .3});
    const cols = [C.wine, C.rose, C.stone, C.umber, C.fog, C.wine, C.rose];
    const books = cols.map((col, k) => { const b = g.append('g').attr('opacity', 0), w = 300 - (k % 3) * 30;
      b.append('path').attr('d', rrD(-w / 2, -21, w, 42, 6)).attr('fill', col).attr('stroke', C.ink).attr('stroke-width', 2.5);
      b.append('path').attr('d', `M${-w / 2 + 24} -21V21`).attr('stroke', C.surface).attr('stroke-width', 3).attr('opacity', .6); return {b, k}; });
    const receipt = chip(g, p.cost, {w: 220, size: 34});
    return {anchor: [540, 820], tick: t => { books.forEach(({b, k}) => { const at = ev.start + k * ((ev.end - ev.start) / books.length), q = FALL(span(t, at, .25)), y = 166 - k * 42;
      put(b, -60 + (hash(k) - .5) * 30, lerp(y - 180, y, q), 1, (1 - q) * 10 + (hash(k, 2) - .5) * 3); b.attr('opacity', q > 0 ? 1 : 0); });
      pop(receipt, t, ev.cost, 170, -60, 1, 6); }};
  },
  // the simpleness of it: a tangled scribble pulls straight into one gold line
  simple(T, g, ev) {
    const n = 40, pts = k => { const q = k / (n - 1), x = lerp(-240, 240, q); return [x, Math.sin(q * 31) * 90 + Math.cos(q * 17) * 50]; };
    const line = g.append('path').attr('fill', 'none').attr('stroke-width', 8).attr('stroke-linecap', 'round').attr('stroke-linejoin', 'round');
    const dots = [-240, 240].map(x => g.append('circle').attr('cx', x).attr('cy', 30).attr('r', 16).attr('fill', C.surface).attr('opacity', 0));
    return {anchor: [540, 820], tick: t => { const s = MAIN(span(t, ev.simple, .7)), draw = ease(span(t, .05, .5));
      const d = Array.from({length: Math.max(2, Math.round(n * draw))}, (_, k) => { const [x, y] = pts(k); return `${k ? 'L' : 'M'}${x.toFixed(1)} ${(30 + y * (1 - s)).toFixed(1)}`; }).join('');
      line.attr('d', d).attr('stroke', s > .5 ? C.accent : C.surface); dots.forEach(c => c.attr('opacity', ease(span(t, ev.simple + .5, .2)))); }};
  },
  // the value is way above $9: a dashed $9 line low down, and a gold VALUE column that shoots up far past it (up = more)
  scale(T, g, ev, p) {
    T.shape(g, 'M-230 190H230', {stroke: C.line, sw: HAIR + 1, t0: .02, t1: .3});
    const line = T.shape(g, 'M-230 130H230', {stroke: C.surface, sw: 4, sop: .8, t0: .1, t1: .45}); line.stroke.attr('stroke-dasharray', '.02 .02');
    T.fade(text(g, -226, 116, p.price, {font: F.head, size: 48, color: C.surface, opacity: 0}), .3, .25);
    const price = g.append('path').attr('fill', C.fog);
    const col = g.append('path').attr('fill', C.accent).attr('stroke', C.ink).attr('stroke-width', 3);
    const tag = g.append('g').attr('opacity', 0); text(tag, 0, 0, 'VALUE', {font: F.mono, size: 28, weight: 500, track: .14, color: C.ink, anchor: 'middle'});
    const arrow = g.append('g'); T.shape(arrow, 'M0 40V-60M-30 -30L0 -60L30 -30', {stroke: C.accent, sw: 10, t0: ev.way + .5, t1: ev.way + .75});
    const sps = [[170, -110], [-20, -40], [210, 0]].map(([x, y]) => spark(g, x, y));
    return {anchor: [540, 820], tick: t => { const a = MAIN(span(t, .2, .4)) * 60, h = MAIN(span(t, ev.way, 1)) * 270;
      price.attr('d', a > 1 ? rrD(-150, 190 - a, 110, a, 12) : ''); col.attr('d', h > 1 ? rrD(20, 190 - h, 120, h, 12) : '');
      put(tag, 80, 190 - h + 44); tag.attr('opacity', ease(span(t, ev.way + .2, .3))); put(arrow, 200, 60); twinkle(sps, t, ev.way + .8); }};
  },
  // a great little course: the course card
  card(T, g, ev) { card(T, g); const c = chip(g, 'COURSE', {fill: C.wine, ink: C.surface}); return {anchor: [540, 820], tick: t => pop(c, t, ev.course ?? .5, 120, 150, 1, -5)}; },
  // not really a course, but complete value: COURSE struck through, a VALUE stamp lands
  strike(T, g, ev) {
    card(T, g, {drawn: true}); const c = chip(g, 'COURSE', {fill: C.wine, ink: C.surface}); put(c, 120, 150, 1, -5); c.attr('opacity', 1);
    T.shape(g, 'M30 150H210', {stroke: C.alert, sw: 10, t0: ev.not, t1: ev.not + .25});
    const stamp = g.append('g').attr('opacity', 0); stamp.append('path').attr('d', rrD(-150, -46, 300, 92, 14)).attr('fill', C.ink).attr('stroke', C.accent).attr('stroke-width', 8);
    text(stamp, 0, 18, 'ALL VALUE', {font: F.mono, size: 46, weight: 500, track: .14, color: C.accent, anchor: 'middle'});
    return {cont: true, anchor: [540, 820], tick: t => { const k = POP(span(t, ev.complete - .08, .28), 1.2); put(stamp, -20, -20, lerp(1.8, 1, clamp(k)), -10); stamp.attr('opacity', clamp(span(t, ev.complete - .08, .06) * 6)); }};
  },
  // marketers that have been struggling: three small figures under a rain cloud
  cloud(T, g, ev) {
    const cl = g.append('g'); T.shape(cl, 'M-150 -40C-200 -40 -200 -110 -140 -110C-130 -170 -40 -180 -20 -130C20 -180 120 -160 120 -100C190 -100 190 -40 140 -40Z', {fill: C.stone, stroke: C.surface, sw: 4, t0: .02, t1: .4, f0: .2});
    const drops = Array.from({length: 12}, (_, i) => g.append('path').attr('stroke', C.fog).attr('stroke-width', 4).attr('stroke-linecap', 'round').attr('opacity', 0).datum(i));
    const men = [-150, 0, 150].map((x, i) => { const m = g.append('g'); T.shape(m, circD(0, 70, 22), {fill: i === 1 ? C.accent : C.surface, t0: .15 + i * .06, t1: .35 + i * .06, f0: .25 + i * .06});
      T.shape(m, 'M0 92V150M0 150L-22 192M0 150L22 192M0 108L-26 140M0 108L26 140', {stroke: i === 1 ? C.accent : C.surface, sw: 7, t0: .2 + i * .06, t1: .45 + i * .06}); return {m, x, i}; });
    return {anchor: [540, 820], tick: t => { const sag = ease(span(t, ev.struggle, .5));
      drops.forEach(n => { const i = n.datum(), q = (t * 1.3 + hash(i)) % 1, x = -160 + i * 28, y = lerp(-30, 160, q); n.attr('d', `M${x} ${y.toFixed(1)}l-6 22`).attr('opacity', (.8 * ease(span(t, .3, .3)) * (1 - q)).toFixed(3)); });
      men.forEach(({m, x, i}) => put(m, x, 10 * sag, 1, (i - 1) * 4 * sag)); }};
  },
  // oh my God, he gets it: a light bulb switches on
  bulb(T, g, ev) {
    const glow = g.append('circle').attr('cy', -20).attr('r', 190).attr('fill', C.glow).attr('opacity', 0);
    const glass = T.shape(g, 'M-90 -20C-90 -150 90 -150 90 -20C90 40 50 60 44 110H-44C-50 60 -90 40 -90 -20Z', {fill: C.deep, stroke: C.surface, sw: 5, t0: .02, t1: .4, f0: .2});
    T.shape(g, 'M-44 126H44M-38 146H38M-24 166H24', {stroke: C.surface, sw: 8, t0: .25, t1: .45});
    T.shape(g, 'M-26 100V20L0 50L26 20V100', {stroke: C.surface, sw: 5, t0: .3, t1: .5});
    const rays = Array.from({length: 8}, (_, i) => { const a = -Math.PI / 2 + (i - 3.5) * .38; return T.shape(g, `M${(Math.cos(a) * 140).toFixed(1)} ${(-20 + Math.sin(a) * 140).toFixed(1)}L${(Math.cos(a) * 190).toFixed(1)} ${(-20 + Math.sin(a) * 190).toFixed(1)}`, {stroke: C.accent, sw: 8, t0: ev.on + .05 + i * .02, t1: ev.on + .2 + i * .02}); });
    return {anchor: [540, 800], tick: t => { const on = ease(span(t, ev.on, .15)); glass.fill.attr('fill', on > .5 ? C.glow : C.deep); glow.attr('opacity', (.18 * on * (.85 + .15 * Math.sin(t * 8))).toFixed(3)); }};
  },
  // somebody gets it: two puzzle pieces slide together and click
  puzzle(T, g, ev) {
    const a = g.append('g'), b = g.append('g');
    T.shape(a, 'M-170 -90H0V-20A30 30 0 0 1 0 40V110H-170Z', {fill: C.surface, stroke: C.ink, sw: 3, reg: REG, t0: .02, t1: .4, f0: .2});
    T.shape(b, 'M0 -90H170V110H0V40A30 30 0 0 0 0 -20Z', {fill: C.accent, stroke: C.ink, sw: 3, reg: REG, t0: .1, t1: .45, f0: .25});
    const sps = [[-60, -150], [130, -140], [200, 60]].map(([x, y]) => spark(g, x, y));
    return {anchor: [540, 820], tick: t => { const q = FALL(span(t, ev.gets - .35, .4)); put(a, lerp(-90, 0, q), 0, 1, lerp(-6, 0, q)); put(b, lerp(90, 0, q), lerp(-30, 0, q), 1, lerp(8, 0, q)); twinkle(sps, t, ev.gets + .05); }};
  },
};

export function mount(el, props = defaults) {
  const p = {...defaults, ...props}, T = tool(el, {dur: p.dur}), g = T.obj, notes = T.st.root.append('g');
  const ev = {raise: .5, steal: .3, start: .2, end: 2, cost: 1.4, simple: .6, way: .6, course: .5, not: .3, complete: .8, struggle: .8, on: .4, gets: .5, ...p.ev};
  const B = (BEATS[p.beat] ?? BEATS.tag)(T, g, ev, p), fl = `FIG. ${String(p.n).padStart(2, '0')}`;
  if (p.label) T.shape(notes, `M436 ${LABEL_Y - 42}H644`, {stroke: C.line, sw: HAIR, t0: B.cont ? 0 : .3, t1: B.cont ? .01 : .6});
  if (p.label) T.fade(label(notes, 540, LABEL_Y, fl, {font: F.mono, size: 28, weight: 500, track: .22, caps: false, anchor: 'middle', color: C.rose, opacity: 0}), B.cont ? 0 : .45, B.cont ? .01 : .25);
  return {seek(t) {
    T.apply(t);
    const enter = B.cont ? 1 : ease(span(t, 0, .3)), sc = B.sc ?? p.sc;
    put(g, 540, CY + (1 - enter) * 14, sc * (.96 + .04 * enter)); g.attr('opacity', clamp(enter * 2.5).toFixed(3));
    B.tick?.(t);
  }};
}
