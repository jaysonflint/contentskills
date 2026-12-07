import {C, F, text, label, span, clamp, ease, POP, MAIN, FALL, measure} from '../../kit.js';
import {tool, rrD, circD, put, REG, HAIR} from './_tool.js';
import {sp4} from './_obj.js';
import {lerp} from './_dense.js';

// One printed illustration per phrase of a reflective "starting over" script, in the editorial hand (cream outline drawn stroke by stroke, flat fills
// offset against it, one gold spot on the focal part), over the shared ground (reset-ground). props.beat picks the drawing; props.ev = seconds into the
// shot at which the spoken words land; props.n = figure number; props.handle = the end-card handle (door only). Objects come back as callbacks: the ring,
// the mirror (lost, then found), the slate (wiped, written on, left). Drawn in a local box centred on (540, 1000) at 1.6x, x within +-300, y within -125..195; the FIG. label sits at y 1386. Pure in t.
// Beats: ring, rings, week, home, mugs, mirror, mirror-back, metronome, calendar, calendar-blank, candles, hourglass, signpost, checklist, fingerprint,
// notepad, gift, slate-wipe, table, slate-write, chalk-down, door.
export const meta = {duration: 2.5, live: true};
export const defaults = {beat: 'ring', ev: {}, n: 1, dur: 2.5, sc: 1.6, handle: 'yourhandle'};
const CY = 1000, LABEL_Y = 1386;
const ell = (cx, cy, rx, ry) => `M${cx - rx} ${cy}A${rx} ${ry} 0 1 1 ${cx + rx} ${cy}A${rx} ${ry} 0 1 1 ${cx - rx} ${cy}Z`;
const poly = pts => 'M' + pts.map(q => q[0] + ' ' + q[1]).join('L') + 'Z';
const wob = (x0, x1, y, amp, ph = 0) => { let d = ''; for (let k = 0; k <= 16; k++) { const x = lerp(x0, x1, k / 16); d += (k ? 'L' : 'M') + x.toFixed(1) + ' ' + (y + amp * Math.sin(k * 1.3 + ph)).toFixed(1); } return d; };
const spark = (g, x, y, col = C.accent, r = 22) => g.append('path').attr('d', sp4(r)).attr('fill', col).attr('opacity', 0).datum({x, y});
const twinkle = (sps, t, at, step = .08) => sps.forEach((n, i) => { const k = Math.max(0, POP(span(t, at + i * step, .3), 1.6)), d = n.datum(); put(n, d.x, d.y, k * (1 + .08 * Math.sin(t * 6 + i))); n.attr('opacity', clamp(k * 2)); });
const dashed = (it, on) => it.stroke.attr('stroke-dasharray', on ? '.012 .018' : '1 3').attr('stroke-dashoffset', on ? 0 : null);

// ---- shared drawings (several beats draw the same object, so a cut keeps the object where it was)
function mirror(T, g, {draw = true} = {}) {
  const t0 = draw ? 0 : -1, glass = ell(0, -10, 104, 132);
  T.shape(g, rrD(-20, 128, 40, 66, 14), {fill: C.umber, reg: REG, t0: t0 + .2, t1: t0 + .5, f0: t0 + .35});
  T.shape(g, glass, {fill: C.stone, t0: t0 + .05, t1: t0 + .45, f0: t0 + .3, fop: .9});
  const person = g.append('g').attr('clip-path', T.clip(glass)), body = 'M-82 130Q-80 34 0 34Q80 34 82 130Z', head = circD(0, -34, 44);
  const fills = [body, head].map(d => person.append('path').attr('d', d).attr('fill', C.wine).attr('opacity', 0));
  const outl = [body, head].map(d => T.shape(person, d, {stroke: C.ink, sw: 3.5, t0: t0 + .35, t1: t0 + .7}));
  T.shape(g, ell(0, -10, 116, 144), {stroke: C.accent, sw: 13, t0: t0 + .02, t1: t0 + .4});
  return {fills, outl};
}
function slate(T, g, {draw = true} = {}) {
  const t0 = draw ? 0 : -1;
  T.shape(g, rrD(-262, -118, 524, 318, 20), {fill: C.umber, reg: REG, t0: t0 + .02, t1: t0 + .4, f0: t0 + .2});
  T.shape(g, rrD(-236, -92, 472, 266, 10), {fill: C.deep, stroke: C.line, sw: 2.5, t0: t0 + .1, t1: t0 + .45, f0: t0 + .25});
  T.shape(g, 'M-250 196H250', {stroke: C.surface, sw: 4, t0: t0 + .3, t1: t0 + .55});
}
function chalk(g) { const c = g.append('g'); c.append('path').attr('d', rrD(-42, -9, 84, 18, 8)).attr('fill', C.surface); c.append('path').attr('d', rrD(26, -9, 16, 18, 6)).attr('fill', C.stone); return c; }
function calendar(T, g, {draw = true} = {}) {
  const t0 = draw ? 0 : -1;
  T.shape(g, rrD(-150, -112, 300, 300, 22), {fill: C.stone, reg: REG, t0: t0 + .02, t1: t0 + .4, f0: t0 + .2});
  const page = g.append('g');
  T.shape(page, rrD(-150, -112, 300, 300, 22), {fill: C.surface, t0: t0 + .05, t1: t0 + .4, f0: t0 + .25});
  T.shape(page, 'M-150 -60V-90A22 22 0 0 1 -128 -112H128A22 22 0 0 1 150 -90V-60Z', {fill: C.wine, stroke: null, f0: t0 + .25, t0: t0 + .25});
  T.fade(text(page, 0, -72, 'TOMORROW', {font: F.mono, size: 22, weight: 500, track: .2, color: C.surface, anchor: 'middle', opacity: 0}), t0 + .35, .2);
  T.fade(text(page, 0, 72, '14', {font: F.head, size: 150, color: C.ink, anchor: 'middle', opacity: 0}), t0 + .3, .3);
  ['7:00  coffee', 'school run', 'dinner at six'].forEach((s, i) => T.fade(text(page, -104, 112 + i * 30, s, {font: F.mono, size: 21, weight: 500, color: C.muted, opacity: 0}), t0 + .45 + i * .08, .2));
  [-118, 118].forEach(x => T.shape(g, rrD(x - 9, -134, 18, 44, 9), {fill: C.fog, t0: t0 + .1, t1: t0 + .35, f0: t0 + .2}));
  return page;
}

const BEATS = {
  // the hook: a gold wedding ring cracks in two on "divorce"
  ring(T, g, ev) {
    const L = g.append('g'), R = g.append('g');
    T.shape(L, 'M0 -106A106 106 0 0 0 0 106', {stroke: C.accent, sw: 26, t0: .02, t1: .4});
    T.shape(R, 'M0 -106A106 106 0 0 1 0 106', {stroke: C.accent, sw: 26, t0: .08, t1: .46});
    T.shape(L, 'M-60 -76A96 96 0 0 0 -92 10', {stroke: C.glow, sw: 5, t0: .4, t1: .6});
    T.shape(R, poly([[0, -150], [24, -126], [0, -110], [-24, -126]]), {fill: C.surface, reg: [2, 3], t0: .3, t1: .55, f0: .4});
    const crack = T.shape(g, 'M-8 -122L8 -108L-6 -96L6 -84M-6 92L8 104L-8 116', {stroke: C.surface, sw: 4, t0: ev.crack - .05, t1: ev.crack + .1});
    const sps = [[-150, -40], [150, 50], [-40, 160]].map(([x, y]) => spark(g, x, y, C.surface, 16));
    return {anchor: [540, 820], tick: t => {
      const f = MAIN(span(t, ev.crack + .05, .5)); put(L, -46 * f, 14 * f, 1, -11 * f); put(R, 46 * f, 6 * f, 1, 9 * f);
      crack.g.attr('opacity', 1 - ease(span(t, ev.crack + .25, .3))); twinkle(sps, t, ev.crack, .05);
      sps.forEach(n => n.attr('opacity', +n.attr('opacity') * (1 - ease(span(t, ev.crack + .5, .3)))));
    }};
  },
  // two linked rings; one rolls away on "marriage"
  rings(T, g, ev) {
    const a = g.append('g'), b = g.append('g');
    T.shape(a, circD(0, 0, 92), {stroke: C.accent, sw: 20, t0: .02, t1: .4}); T.shape(b, circD(0, 0, 92), {stroke: C.stone, sw: 20, t0: .1, t1: .48});
    T.shape(b, 'M-40 -70A80 80 0 0 0 -78 -20', {stroke: C.surface, sw: 5, t0: .4, t1: .6});
    T.shape(g, 'M-280 150H280', {stroke: C.line, sw: HAIR + 1, t0: .05, t1: .4});
    return {anchor: [540, 840], tick: t => {
      const r = FALL(span(t, ev.roll, 1.1)); put(a, -56 + 12 * ease(span(t, ev.roll, .5)), 30, 1, 0);
      put(b, 56 + 420 * r, 30 + 26 * ease(span(t, ev.roll, .3)), 1, 360 * r * 1.4); b.attr('opacity', 1 - ease(span(t, ev.roll + .7, .35)));
    }};
  },
  // a week planner; the entries erase one day at a time on "routine"
  week(T, g, ev) {
    T.shape(g, rrD(-276, -112, 552, 300, 22), {fill: C.surface, reg: REG, t0: .02, t1: .4, f0: .2});
    const days = 'MTWTFSS'.split(''), cells = [], H = [[0, 56, 'wine'], [72, 44, 'rose'], [130, 30, 'accent']];
    days.forEach((d, i) => {
      const x = -238 + i * 70;
      T.fade(text(g, x + 26, -68, d, {font: F.mono, size: 26, weight: 500, color: C.muted, anchor: 'middle', opacity: 0}), .2 + i * .03, .2);
      H.forEach(([y, h, col], k) => { if ((i + k) % 4 === 3) return; const it = T.shape(g, rrD(x, -36 + y, 52, h, 10), {fill: C[col], stroke: C.ink, sw: 2, t0: .25 + i * .04 + k * .03, t1: .5 + i * .04 + k * .03}); cells.push({it, i}); });
    });
    return {anchor: [540, 840], tick: t => cells.forEach(({it, i}) => {
      const q = ease(span(t, ev.wipe + i * .07, .25)); it.fill.attr('opacity', +it.fill.attr('opacity') * (1 - q)); if (q > 0) dashed(it, true); it.stroke.attr('opacity', 1 - .5 * q);
    })};
  },
  // a house with a lit window; the light goes out on "home"
  home(T, g, ev) {
    const glow = g.append('circle').attr('cx', -50).attr('cy', 66).attr('r', 120).attr('fill', C.glow).attr('opacity', 0);
    T.shape(g, rrD(58, -112, 36, 80, 6), {fill: C.umber, reg: REG, t0: .05, t1: .3, f0: .2});
    T.shape(g, rrD(-138, -16, 276, 206, 14), {fill: C.stone, reg: REG, t0: .02, t1: .4, f0: .25});
    T.shape(g, poly([[-172, -8], [0, -132], [172, -8]]), {fill: C.wine, reg: REG, t0: .1, t1: .45, f0: .3});
    const win = T.shape(g, rrD(-96, 24, 92, 84, 12), {fill: C.accent, stroke: C.ink, sw: 3, t0: .3, t1: .55, f0: .35});
    const dark = g.append('path').attr('d', rrD(-96, 24, 92, 84, 12)).attr('fill', C.ink).attr('opacity', 0);
    T.shape(g, 'M-50 24V108M-96 66H-4', {stroke: C.ink, sw: 3, t0: .45, t1: .65});
    T.shape(g, rrD(36, 60, 70, 130, 10), {fill: C.ink, reg: REG, t0: .3, t1: .55, f0: .4});
    T.shape(g, 'M-230 190H230', {stroke: C.line, sw: HAIR + 1, t0: .05, t1: .4});
    return {anchor: [540, 830], tick: t => { const off = ease(span(t, ev.off, .35)); glow.attr('opacity', (.22 * ease(span(t, .4, .4)) * (1 - off)).toFixed(3)); dark.attr('opacity', (off * .92).toFixed(3)); }};
  },
  // two mugs poured side by side; the second fades to an outline on "without"
  mugs(T, g, ev) {
    const mug = (x, t0) => { const m = g.append('g'), a = T.shape(m, rrD(x - 62, -10, 124, 150, 20), {fill: C.surface, reg: REG, t0, t1: t0 + .35, f0: t0 + .2}), b = T.shape(m, `M${x + 62} 22Q${x + 112} 22 ${x + 112} 62Q${x + 112} 100 ${x + 62} 100`, {stroke: C.surface, sw: 12, t0: t0 + .15, t1: t0 + .4});
      const c = T.shape(m, `M${x - 46} 30H${x + 46}`, {stroke: C.umber, sw: 10, t0: t0 + .3, t1: t0 + .5}); const steam = [-24, 0, 24].map((dx, k) => m.append('path').attr('fill', 'none').attr('stroke', C.surface).attr('stroke-width', 4).attr('stroke-linecap', 'round').attr('opacity', 0).datum({x: x + dx, k}));
      return {m, parts: [a, b, c], steam}; };
    const A = mug(-100, .05), B = mug(120, .15);
    T.shape(g, 'M-260 140H280', {stroke: C.line, sw: HAIR + 1, t0: .02, t1: .35});
    return {anchor: [540, 840], tick: t => {
      const gone = ease(span(t, ev.gone, .45));
      [A, B].forEach((M, j) => M.steam.forEach(n => { const {x, k} = n.datum(), ph = t * 1.6 + k * .7, y0 = -24 - (ph % 1) * 30;
        n.attr('d', `M${x} ${y0.toFixed(1)}q10 -18 0 -36t0 -36`).attr('opacity', (ease(span(t, ev.two, .3)) * .55 * Math.sin(Math.PI * (ph % 1)) * (j ? 1 - gone : 1)).toFixed(3)); }));
      B.parts.forEach(it => { if (it.fill) it.fill.attr('opacity', +it.fill.attr('opacity') * (1 - gone)); if (gone > 0) dashed(it, true); it.stroke.attr('opacity', 1 - .35 * gone); });
    }};
  },
  // a hand mirror whose reflection dissolves on "thought"
  mirror(T, g, ev) {
    const M = mirror(T, g);
    return {anchor: [540, 800], tick: t => { const f = ease(span(t, ev.fade, .7)); M.fills.forEach(n => n.attr('opacity', (ease(span(t, .45, .3)) * (1 - .92 * f)).toFixed(3))); M.outl.forEach(it => { if (f > 0) dashed(it, true); it.stroke.attr('opacity', 1 - .4 * f); }); }};
  },
  // the same mirror: the reflection draws back in, solid, and a gold glint crosses the glass on "again"
  'mirror-back'(T, g, ev) {
    const M = mirror(T, g, {draw: false}), glint = g.append('g').attr('clip-path', T.clip(ell(0, -10, 104, 132)));
    const bar = glint.append('path').attr('d', 'M-30 -200L30 -200L-30 200L-90 200Z').attr('fill', C.glow).attr('opacity', .55);
    const sps = [[-140, -110], [146, -40], [120, 120]].map(([x, y]) => spark(g, x, y));
    return {cont: true, anchor: [540, 800], tick: t => {
      const b = ease(span(t, ev.back, .6)); M.fills.forEach(n => n.attr('opacity', (.08 + .92 * b).toFixed(3))); M.outl.forEach(it => { dashed(it, b < .5); it.stroke.attr('opacity', .6 + .4 * b); });
      const s = MAIN(span(t, ev.shine, .5)); put(bar, lerp(-220, 260, s), 0); bar.attr('opacity', s > 0 && s < 1 ? .55 : 0); twinkle(sps, t, ev.shine + .1);
    }};
  },
  // a metronome swinging evenly
  metronome(T, g) {
    T.shape(g, poly([[-96, 186], [96, 186], [44, -118], [-44, -118]]), {fill: C.wine, reg: REG, t0: .02, t1: .4, f0: .25});
    T.shape(g, poly([[-60, 186], [60, 186], [40, 76], [-40, 76]]), {fill: C.umber, stroke: C.ink, sw: 2.5, t0: .2, t1: .45, f0: .3});
    for (let k = 0; k < 6; k++) T.shape(g, `M-14 ${-80 + k * 24}H14`, {stroke: C.line, sw: 2.5, t0: .3 + k * .03, t1: .45 + k * .03});
    const arm = g.append('g'); T.shape(arm, 'M0 0V-250', {stroke: C.surface, sw: 6, t0: .25, t1: .5}); T.shape(arm, rrD(-24, -196, 48, 40, 10), {fill: C.accent, stroke: C.ink, sw: 2.5, t0: .4, t1: .6, f0: .45});
    return {anchor: [540, 830], tick: t => { const a = Math.sin((t - .5) * Math.PI * 2 / 1.1) * 26 * ease(span(t, .4, .4)); put(arm, 0, 150, 1, a); }};
  },
  // a tear-off calendar; tomorrow circled in gold
  calendar(T, g, ev) {
    calendar(T, g);
    const loop = T.shape(g, 'M-6 -20C70 -24 96 20 86 64C76 110 -64 116 -84 68C-102 22 -60 -16 4 -22L30 -30', {stroke: C.accent, sw: 8, t0: ev.ring, t1: ev.ring + .4});
    return {anchor: [540, 820], tick: () => loop};
  },
  // the same calendar: the pages blow away on "suddenly", a blank page and a question mark on "don't"
  'calendar-blank'(T, g, ev) {
    const page = calendar(T, g, {draw: false}), blank = g.insert('g', () => page.node());
    blank.append('path').attr('d', rrD(-150, -112, 300, 300, 22)).attr('fill', C.surface);
    const q = text(g, 0, 120, '?', {font: F.italic, size: 210, color: C.accent, anchor: 'middle', opacity: 0});
    const leaves = [0, 1, 2].map(k => { const l = g.append('g'); l.append('path').attr('d', rrD(-150, -112, 300, 300, 22)).attr('fill', C.stone).attr('stroke', C.surface).attr('stroke-width', 2); l.attr('opacity', 0); return l; });
    return {cont: true, anchor: [540, 820], tick: t => {
      const f = FALL(span(t, ev.fly, .55)); put(page, 380 * f, -260 * f, 1, 34 * f); page.attr('opacity', 1 - ease(span(t, ev.fly + .3, .25)));
      leaves.forEach((l, k) => { const u = FALL(span(t, ev.fly + .08 + k * .08, .55)); put(l, 420 * u - k * 30 * u, -300 * u + k * 40 * u, 1 - .3 * u, 50 * u + k * 20 * u); l.attr('opacity', u > 0 && u < 1 ? .9 * (1 - u) : 0); });
      const k = Math.max(0, POP(span(t, ev.q, .35), 1.4)); q.attr('opacity', clamp(k * 2)).attr('transform', `translate(0 ${((1 - clamp(k)) * 30).toFixed(1)})`);
    }};
  },
  // three birthday-candle numbers, lit on their words
  candles(T, g, ev) {
    T.shape(g, 'M-290 172H290', {stroke: C.line, sw: HAIR + 1, t0: .02, t1: .3});
    const ns = [['40', -172, ev.a], ['50', 0, ev.b], ['60', 172, ev.c]].map(([s, x, at], i) => {
      const n = g.append('g').attr('opacity', 0); text(n, 0, 0, s, {font: F.head, size: 160, color: C.surface, anchor: 'middle'});
      n.append('path').attr('d', 'M0 -124V-180').attr('stroke', C.stone).attr('stroke-width', 4);
      const fl = n.append('path').attr('d', 'M0 -232C16 -212 18 -196 0 -184C-18 -196 -16 -212 0 -232Z').attr('fill', i === 2 ? C.accent : C.glow);
      return {n, x, at, fl, i};
    });
    return {anchor: [540, 800], tick: t => ns.forEach(({n, x, at, fl, i}) => {
      const k = Math.max(0, POP(span(t, at - .05, .35), 1.5)), next = ns[i + 1]?.at, dim = next != null ? ease(span(t, next - .05, .3)) * .6 : 0;
      put(n, x, 166 + (1 - clamp(k)) * 30, .88 + .12 * clamp(k)); n.attr('opacity', (clamp(k * 2) * (1 - dim)).toFixed(3));
      fl.attr('transform', `translate(0 -208) scale(${(1 + .1 * Math.sin(t * 13 + i * 2)).toFixed(3)} ${(1 + .14 * Math.sin(t * 9 + i)).toFixed(3)}) translate(0 208)`);
    })};
  },
  // an hourglass; the last grains fall on "over"
  hourglass(T, g, ev) {
    const glass = 'M-92 -100C-92 -14 -12 -4 -12 30C-12 64 -92 76 -92 160H92C92 76 12 64 12 30C12 -4 92 -14 92 -100Z', clip = T.clip(glass);
    const sand = g.append('g').attr('clip-path', clip), top = sand.append('rect').attr('x', -100).attr('width', 200).attr('fill', C.accent).attr('opacity', 0), pile = sand.append('path').attr('fill', C.accent).attr('opacity', 0);
    const stream = g.append('path').attr('stroke', C.accent).attr('stroke-width', 4).attr('opacity', 0);
    T.shape(g, glass, {stroke: C.surface, sw: 4, t0: .05, t1: .45});
    [-124, 160].forEach((y, i) => T.shape(g, rrD(-124, y, 248, 26, 12), {fill: C.wine, reg: REG, t0: .02 + i * .05, t1: .35 + i * .05, f0: .2}));
    T.shape(g, 'M-108 -98V160M108 -98V160', {stroke: C.umber, sw: 8, t0: .2, t1: .45});
    return {anchor: [540, 840], tick: t => {
      const u = MAIN(span(t, 0, ev.last + .25)), on = ease(span(t, .35, .3)), ly = lerp(-22, 30, u), h = lerp(48, 96, u);
      top.attr('y', ly).attr('height', Math.max(0, 30 - ly)).attr('opacity', on); pile.attr('d', `M-92 160Q0 ${(160 - h * 1.6).toFixed(1)} 92 160Z`).attr('opacity', on);
      stream.attr('d', `M0 30V${(160 - h * .8).toFixed(1)}`).attr('opacity', (on * (1 - ease(span(t, ev.last + .2, .2)))).toFixed(3));
    }};
  },
  // a signpost whose arrows spin, then stop pointing every way at once
  signpost(T, g, ev) {
    T.shape(g, rrD(-10, -130, 20, 320, 9), {fill: C.stone, reg: REG, t0: .02, t1: .4, f0: .2});
    T.shape(g, 'M-120 190H120', {stroke: C.line, sw: HAIR + 1, t0: .05, t1: .35});
    const boards = [-104, -40, 24, 88].map((y, i) => { const b = g.append('g'), s = b.append('g');
      T.shape(s, poly([[0, -24], [150, -24], [184, 0], [150, 24], [0, 24]]), {fill: [C.surface, C.accent, C.rose, C.stone][i], stroke: C.ink, sw: 2.5, t0: .15 + i * .07, t1: .45 + i * .07, f0: .3 + i * .07});
      return {b, s, y, i}; });
    return {anchor: [540, 800], tick: t => boards.forEach(({b, s, y, i}) => {
      const run = span(t, ev.spin, ev.stop - ev.spin + .3), ang = (i % 2 ? 1 : -1) * (i * 40 + 900 * (1 - Math.pow(1 - run, 3))) * Math.PI / 180 + (i % 2 ? Math.PI : 0);
      put(b, 0, y); s.attr('transform', `scale(${Math.cos(ang).toFixed(3)} 1) translate(14 0)`);
    })};
  },
  // a to-do card: lawyer, new place, bank account, each ticked; a stamp on "logistics"
  checklist(T, g, ev) {
    T.shape(g, rrD(-206, -118, 412, 312, 22), {fill: C.surface, reg: REG, t0: .02, t1: .4, f0: .2});
    T.fade(text(g, -166, -70, 'TO DO', {font: F.mono, size: 26, weight: 500, track: .2, color: C.wine, opacity: 0}), .25, .2);
    ['Lawyer', 'New place', 'Bank account'].forEach((s, i) => { const y = -12 + i * 66;
      T.shape(g, rrD(-166, y - 24, 42, 42, 9), {stroke: C.ink, sw: 3, t0: .2 + i * .06, t1: .4 + i * .06});
      T.fade(text(g, -104, y + 10, s, {font: F.head, size: 42, color: C.ink, opacity: 0}), .25 + i * .06, .25);
      T.shape(g, `M${-160} ${y - 4}L${-146} ${y + 10}L${-118} ${y - 30}`, {stroke: C.wine, sw: 7, t0: [ev.a, ev.b, ev.c][i], t1: [ev.a, ev.b, ev.c][i] + .2}); });
    const st = g.append('g'); st.append('path').attr('d', rrD(-150, -30, 300, 60, 16)).attr('fill', C.accent);
    text(st, 0, 11, 'THE EASY PART', {font: F.mono, size: 28, weight: 500, track: .12, color: C.ink, anchor: 'middle'});
    return {anchor: [540, 830], tick: t => { const k = POP(span(t, ev.d + .05, .3), 1.4); put(st, 70, 168, lerp(1.6, 1, clamp(k)), -7); st.attr('opacity', clamp(span(t, ev.d + .05, .1) * 3)); }};
  },
  // a fingerprint drawing itself ring by ring, its core in gold, on "identity"
  fingerprint(T, g, ev) {
    const loop = (rx, ry, k) => { let d = ''; const N = 48, a0 = -Math.PI * .5 + .5 + k * .3, a1 = a0 + Math.PI * 2 - .9; for (let j = 0; j <= N; j++) { const a = lerp(a0, a1, j / N), wv = 1 + .04 * Math.sin(a * 3 + k); d += (j ? 'L' : 'M') + (Math.cos(a) * rx * wv).toFixed(1) + ' ' + (30 + Math.sin(a) * ry * wv).toFixed(1); } return d; };
    const at = ev.draw - .35;
    for (let k = 0; k < 9; k++) T.shape(g, loop(18 + k * 15, 24 + k * 17.5, k), {stroke: k < 2 ? C.accent : C.surface, sw: 6, t0: at + k * .06, t1: at + k * .06 + .45});
    const sps = [[-150, -80], [150, -40], [-120, 150]].map(([x, y]) => spark(g, x, y, C.surface, 14));
    return {anchor: [540, 830], tick: t => twinkle(sps, t, ev.draw + .55)};
  },
  // a blank notepad headed "I want…" with a blinking cursor and a pen coming in on "want"
  notepad(T, g, ev) {
    T.shape(g, rrD(-180, -112, 360, 304, 18), {fill: C.surface, reg: REG, t0: .02, t1: .4, f0: .2});
    for (let k = 0; k < 7; k++) T.shape(g, circD(-138 + k * 46, -112, 10), {stroke: C.ink, sw: 4, t0: .2 + k * .03, t1: .35 + k * .03});
    T.fade(text(g, -136, -44, 'I want…', {font: F.italic, size: 58, color: C.wine, opacity: 0}), .3, .3);
    [20, 76, 132].forEach((y, k) => T.shape(g, `M-140 ${y}H140`, {stroke: C.line, sw: 2, t0: .3 + k * .05, t1: .5 + k * .05}));
    const cur = g.append('rect').attr('x', -136).attr('y', -12).attr('width', 6).attr('height', 26).attr('rx', 3).attr('fill', C.accent).attr('opacity', 0);
    const pen = g.append('g'); pen.append('path').attr('d', 'M0 0L-10 -24V-170H10V-24Z').attr('fill', C.accent).attr('stroke', C.ink).attr('stroke-width', 3).attr('stroke-linejoin', 'round');
    pen.append('path').attr('d', 'M0 0L-10 -24H10Z').attr('fill', C.ink);
    return {anchor: [540, 830], tick: t => { cur.attr('opacity', ease(span(t, .5, .1)) * (Math.floor(t * 2.4) % 2 ? .2 : 1));
      const e = MAIN(span(t, ev.type - .1, .5)); put(pen, lerp(330, -112, e), lerp(170, 16, e), 1, lerp(150, 125, e)); pen.attr('opacity', ease(span(t, ev.type - .1, .2))); }};
  },
  // a plain gift box tied with string; the lid lifts and light spills out on "gift"
  gift(T, g, ev) {
    const rays = g.append('g'); [-60, -35, -12, 12, 35, 60].forEach((a, i) => rays.append('path').attr('d', 'M0 0V-190').attr('stroke', C.glow).attr('stroke-width', 8).attr('stroke-linecap', 'round').attr('transform', `translate(0 10) rotate(${a})`).attr('opacity', .6).datum(i));
    T.shape(g, rrD(-126, 10, 252, 178, 14), {fill: C.clay, reg: REG, t0: .02, t1: .4, f0: .2});
    T.shape(g, 'M0 10V188', {stroke: C.surface, sw: 5, t0: .3, t1: .5});
    const lid = g.append('g'); T.shape(lid, rrD(-142, -40, 284, 52, 12), {fill: C.clay, stroke: C.surface, sw: 3, t0: .1, t1: .45, f0: .25});
    T.shape(lid, 'M0 -40V12', {stroke: C.surface, sw: 5, t0: .35, t1: .5}); T.shape(lid, 'M0 -40C-50 -90 -76 -40 0 -40C76 -40 50 -90 0 -40', {stroke: C.surface, sw: 5, t0: .45, t1: .7});
    return {anchor: [540, 860], tick: t => { const o = MAIN(span(t, ev.open, .45)); put(lid, -40 * o, -110 * o, 1, -18 * o);
      rays.attr('opacity', ease(span(t, ev.open + .1, .4))); rays.selectAll('path').attr('d', (i) => `M0 0V${(-120 - 70 * ease(span(t, ev.open + .1 + i * .03, .5)) - 10 * Math.sin(t * 3 + i)).toFixed(1)}`); }};
  },
  // the slate full of old scribbles, wiped clean by an eraser
  'slate-wipe'(T, g, ev) {
    slate(T, g); const lc = T.liveClip(), words = g.append('g').attr('clip-path', lc.url);
    [['us', -150, -10, 74, C.surface], ['Sunday dinners', -40, 50, 46, C.rose], ['our plans', -170, 128, 52, C.surface], ['+ 1', 120, -30, 54, C.accent]].forEach(([s, x, y, sz, col], i) =>
      T.fade(text(words, x, y, s, {font: F.italic, size: sz, color: col, opacity: 0}), .3 + i * .1, .3, .85));
    T.shape(words, 'M-174 8C-130 30 -90 24 -60 -2', {stroke: C.surface, sw: 3, t0: .6, t1: .9, sop: .7});
    const smear = g.append('path').attr('fill', C.surface).attr('opacity', 0), er = g.append('g');
    er.append('path').attr('d', rrD(-54, -30, 108, 60, 12)).attr('fill', C.wine).attr('stroke', C.surface).attr('stroke-width', 3); er.append('path').attr('d', rrD(-54, 10, 108, 20, 8)).attr('fill', C.stone);
    return {anchor: [540, 800], tick: t => { const u = MAIN(span(t, ev.wipe, .7)), x = lerp(-300, 300, u), y = 40 + Math.sin(u * Math.PI * 3) * 70;
      lc.path.attr('d', `M${Math.min(236, x).toFixed(1)} -92H236V174H${Math.min(236, x).toFixed(1)}Z`); put(er, x, y, 1, -8); er.attr('opacity', u > 0 && u < 1 ? 1 : 0);
      smear.attr('d', `M-236 -92H${Math.min(236, x).toFixed(1)}V174H-236Z`).attr('opacity', (u > 0 ? .06 : 0)); }};
  },
  // cards dealt face up on a table: home, work, love, joy
  table(T, g, ev) {
    T.shape(g, poly([[-290, 130], [290, 130], [236, -50], [-236, -50]]), {fill: C.umber, reg: REG, t0: .02, t1: .4, f0: .2});
    T.shape(g, 'M-250 130V190M250 130V190', {stroke: C.surface, sw: 6, t0: .2, t1: .4});
    const icons = {
      HOME: p => p.append('path').attr('d', 'M-26 6L0 -18L26 6V30H-26Z').attr('fill', 'none').attr('stroke', C.wine).attr('stroke-width', 4).attr('stroke-linejoin', 'round'),
      WORK: p => p.append('path').attr('d', rrD(-28, -10, 56, 40, 6) + 'M-10 -10V-20H10V-10').attr('fill', 'none').attr('stroke', C.wine).attr('stroke-width', 4),
      LOVE: p => p.append('path').attr('d', 'M0 30C-40 4 -30 -26 0 -8C30 -26 40 4 0 30Z').attr('fill', C.rose).attr('stroke', C.wine).attr('stroke-width', 3),
      JOY: p => p.append('path').attr('d', sp4(30)).attr('fill', C.accent).attr('stroke', C.wine).attr('stroke-width', 3)};
    const cards = Object.keys(icons).map((s, i) => { const c = g.append('g'), f = c.append('g');
      f.append('path').attr('d', rrD(-56, -74, 112, 148, 14)).attr('fill', C.surface).attr('stroke', C.ink).attr('stroke-width', 2.5);
      const ic = f.append('g').attr('transform', 'translate(0 -18)'); icons[s](ic);
      text(f, 0, 50, s, {font: F.mono, size: 24, weight: 500, track: .14, color: C.ink, anchor: 'middle'}); c.attr('opacity', 0); return {c, f, i}; });
    return {anchor: [540, 820], tick: t => cards.forEach(({c, f, i}) => { const at = ev.deal + i * .16, e = MAIN(span(t, at, .4)), x = -186 + i * 124, rot = [-6, 3, -3, 6][i];
      put(c, lerp(0, x, e), lerp(150, 30, e), 1, rot * e); c.attr('opacity', clamp(span(t, at, .1) * 4)); f.attr('transform', `scale(${Math.max(.02, Math.cos((1 - e) * Math.PI * .5)).toFixed(3)} 1)`); })};
  },
  // the clean slate; a stick of chalk lifts and writes "Chapter two."
  'slate-write'(T, g, ev) {
    slate(T, g, {draw: false}); const lc = T.liveClip(), hand = g.append('g').attr('clip-path', lc.url);
    const s = 'Chapter two.', sz = Math.min(84, 84 * 400 / measure(s, 84, {font: F.italic})), W = measure(s, sz, {font: F.italic}); text(hand, -200, 64, s, {font: F.italic, size: sz, color: C.surface});
    T.shape(g, 'M-196 92Q-40 110 160 88', {stroke: C.accent, sw: 5, t0: ev.write + .9, t1: ev.write + 1.2});
    const ch = chalk(g);
    return {cont: true, anchor: [540, 800], tick: t => {
      const lift = MAIN(span(t, ev.lift, .45)), u = span(t, ev.write, .9), x = -200 + W * u;
      lc.path.attr('d', `M-236 -92H${x.toFixed(1)}V174H-236Z`);
      if (u <= 0) put(ch, lerp(150, -190, lift), lerp(186, 40, lift), 1, lerp(0, -38, lift));
      else put(ch, x + 10, 40 + Math.sin(u * 40) * 14 - (u >= 1 ? 30 * ease(span(t, ev.write + .9, .3)) : 0), 1, -38);
    }};
  },
  // the chalk lying still beside an empty slate
  'chalk-down'(T, g) {
    slate(T, g, {draw: false}); const ch = chalk(g); put(ch, 150, 186, 1, 0);
    const dust = [0, 1, 2, 3].map(k => g.append('circle').attr('r', 3).attr('fill', C.surface).datum(k));
    return {cont: true, anchor: [540, 800], tick: t => dust.forEach(n => { const k = n.datum(), q = ((t * .25 + k * .25) % 1); n.attr('cx', 120 + k * 22 + Math.sin(t + k) * 6).attr('cy', 176 - 40 * q).attr('opacity', (.35 * Math.sin(Math.PI * q)).toFixed(3)); })};
  },
  // a door opening onto gold light on "choose", then the handle with a Follow chip
  door(T, g, ev, p) {
    const room = g.append('g');
    T.shape(room, rrD(-112, -128, 224, 314, 12), {fill: C.deep, stroke: C.surface, sw: 4, t0: .02, t1: .4, f0: .15});
    const light = room.append('path').attr('d', rrD(-104, -120, 208, 298, 8)).attr('fill', C.glow).attr('opacity', 0);
    const spill = room.append('path').attr('d', 'M-104 186L104 186L190 260L-190 260Z').attr('fill', C.glow).attr('opacity', 0);
    const leaf = room.append('path').attr('fill', C.wine).attr('stroke', C.surface).attr('stroke-width', 3).attr('stroke-linejoin', 'round');
    const knob = room.append('circle').attr('r', 9).attr('fill', C.accent);
    const end = g.append('g').attr('opacity', 0), at = p.dur - 2.3;
    end.append('path').attr('d', rrD(-232, -40, 464, 80, 40)).attr('fill', C.surface);
    text(end, -200, 12, '@' + p.handle, {font: F.mono, size: 30, weight: 500, color: C.ink});
    end.append('path').attr('d', rrD(70, -28, 146, 56, 28)).attr('fill', C.accent);
    text(end, 143, 10, 'Follow', {font: F.mono, size: 28, weight: 500, color: C.ink, anchor: 'middle'});
    return {anchor: [540, 820], tick: t => {
      const o = MAIN(span(t, ev.open, .7)), w = lerp(208, 44, o), sk = 26 * o;
      leaf.attr('d', `M-104 -120L${(-104 + w).toFixed(1)} ${(-120 - sk).toFixed(1)}L${(-104 + w).toFixed(1)} ${(178 + sk).toFixed(1)}L-104 178Z`).attr('opacity', ease(span(t, .1, .3)));
      knob.attr('cx', -104 + w - 22 * (1 - o)).attr('cy', 30).attr('opacity', ease(span(t, .3, .2)) * (1 - o));
      light.attr('opacity', (.95 * ease(span(t, ev.open, .5))).toFixed(3)); spill.attr('opacity', (.3 * ease(span(t, ev.open + .1, .6))).toFixed(3));
      const e = MAIN(span(t, at, .6)); put(room, 0, -60 * e, 1 - .28 * e); const k = Math.max(0, POP(span(t, at + .25, .4), 1.3)); put(end, 0, 150, .9 + .1 * clamp(k)); end.attr('opacity', clamp(k * 2));
    }};
  },
};

export function mount(el, props = defaults) {
  const p = {...defaults, ...props}, T = tool(el, {dur: p.dur}), g = T.obj, notes = T.st.root.append('g');
  const ev = {crack: .8, roll: .6, wipe: .5, off: .9, two: .3, gone: 1.2, fade: .8, back: .4, shine: 1.2, ring: .7, fly: .3, q: .9, a: .3, b: .7, c: 1.1, d: 1.4,
    last: 1, spin: .4, stop: 1.4, draw: .3, type: .6, open: .7, deal: .2, lift: .3, write: 1, ...p.ev};
  const B = (BEATS[p.beat] ?? BEATS.ring)(T, g, ev, p), fl = `FIG. ${String(p.n).padStart(2, '0')}`;
  T.shape(notes, `M436 ${LABEL_Y - 42}H644`, {stroke: C.line, sw: HAIR, t0: B.cont ? 0 : .3, t1: B.cont ? .01 : .6});
  T.fade(label(notes, 540, LABEL_Y, fl, {font: F.mono, size: 28, weight: 500, track: .22, caps: false, anchor: 'middle', color: C.rose, opacity: 0}), B.cont ? 0 : .45, B.cont ? .01 : .25);
  return {seek(t) {
    T.apply(t);
    const enter = B.cont ? 1 : ease(span(t, 0, .3)), sc = B.sc ?? p.sc;
    put(g, 540, CY + (1 - enter) * 14, sc * (.96 + .04 * enter)); g.attr('opacity', clamp(enter * 2.5).toFixed(3));
    B.tick?.(t);
  }};
}
