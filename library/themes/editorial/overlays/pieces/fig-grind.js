import {C, F, text, label, span, clamp, ease, POP, MAIN, FALL, hash} from '../../kit.js';
import {tool, rrD, circD, put, REG, HAIR} from './_tool.js';
import {sp4} from './_obj.js';
import {lerp} from './_dense.js';

// One printed illustration per phrase of a "show up every day" (consistency) talk, in the editorial hand (cream outline drawn stroke by stroke, flat
// fills offset against it, one gold spot on the focal part), over the shared ground (reset-ground with figure.set 'grind'). props.beat picks the
// drawing; props.ev = seconds into the shot at which the spoken words land; props.n = figure number. Drawn in a local box centred on (540, 1000) at
// 1.6x, x within +-300, y within -125..195; the FIG. label sits at y 1386. Pure in t. No real figures are drawn as data: the bars in 'stats' are
// unlabelled shapes. Beats: chain, date, live, year, perday, fanfare, gone, stuck, plant, stopwatch, hoop, feed, stats, stop, lane, twodays,
// bricks, steps.
export const meta = {duration: 2.5, live: true};
export const defaults = {beat: 'chain', ev: {}, n: 1, dur: 2.5, sc: 1.6, date: ['MAR', '15', '2025'], label: true};
const CY = 1000, LABEL_Y = 1386;
const poly = pts => 'M' + pts.map(q => q[0] + ' ' + q[1]).join('L') + 'Z';
const spark = (g, x, y, col = C.accent, r = 20) => g.append('path').attr('d', sp4(r)).attr('fill', col).attr('opacity', 0).datum({x, y});
const twinkle = (sps, t, at, step = .08) => sps.forEach((n, i) => { const k = Math.max(0, POP(span(t, at + i * step, .3), 1.6)), d = n.datum(); put(n, d.x, d.y, k * (1 + .08 * Math.sin(t * 6 + i))); n.attr('opacity', clamp(k * 2)); });
const dashed = (it, on) => it.stroke.attr('stroke-dasharray', on ? '.012 .018' : '1 3').attr('stroke-dashoffset', on ? 0 : null);
const pop = (n, t, at, x = 0, y = 0, s = 1, rot = 0) => { const k = Math.max(0, POP(span(t, at, .32), 1.5)); put(n, x, y, s * k, rot); n.attr('opacity', clamp(k * 2)); return k; };

// a tear-off calendar page: month band, the day, the year
function page(T, g, [mon, day, year], {t0 = 0} = {}) {
  T.shape(g, rrD(-150, -112, 300, 300, 22), {fill: C.stone, reg: REG, t0: t0 + .02, t1: t0 + .4, f0: t0 + .2});
  const p = g.append('g');
  T.shape(p, rrD(-150, -112, 300, 300, 22), {fill: C.surface, t0: t0 + .05, t1: t0 + .4, f0: t0 + .25});
  T.shape(p, 'M-150 -50V-90A22 22 0 0 1 -128 -112H128A22 22 0 0 1 150 -90V-50Z', {fill: C.wine, stroke: null, t0: t0 + .25, f0: t0 + .25});
  T.fade(text(p, 0, -68, mon, {font: F.mono, size: 30, weight: 500, track: .24, color: C.surface, anchor: 'middle', opacity: 0}), t0 + .3, .2);
  T.fade(text(p, 0, 96, day, {font: F.head, size: 160, color: C.ink, anchor: 'middle', opacity: 0}), t0 + .3, .3);
  T.fade(text(p, 0, 158, year, {font: F.mono, size: 30, weight: 500, track: .2, color: C.muted, anchor: 'middle', opacity: 0}), t0 + .4, .25);
  [-112, 112].forEach(x => T.shape(g, rrD(x - 9, -134, 18, 44, 9), {fill: C.fog, t0: t0 + .1, t1: t0 + .35, f0: t0 + .2}));
  return p;
}
// the year grid: 52 weeks x 7 days of small cells, filled left to right by `fill` (0..1)
function grid(g) {
  const cells = []; for (let c = 0; c < 26; c++) for (let r = 0; r < 14; r++) cells.push(g.append('rect').attr('x', -260 + c * 20).attr('y', -96 + r * 20).attr('width', 15).attr('height', 15).attr('rx', 4).attr('fill', C.umber).datum({c, r}));
  return cells;
}

const BEATS = {
  // consistent this time: chain links snap together one by one
  chain(T, g, ev) {
    const links = [-210, -105, 0, 105, 210].map((x, i) => { const l = g.append('g'); T.shape(l, rrD(-62, -36, 124, 72, 36), {stroke: i === 2 ? C.accent : C.surface, sw: 14, t0: .05 + i * .08, t1: .4 + i * .08}); return {l, x, i}; });
    return {anchor: [540, 840], tick: t => links.forEach(({l, x, i}) => { const e = MAIN(span(t, ev.snap - .3 + i * .07, .35)); l.attr('transform', `translate(${(x * (1.5 - .5 * e)).toFixed(1)} 30) scale(${i % 2 ? '1 .72' : '1 1'})`); })};
  },
  // March 15, 2025: a calendar page
  date(T, g, ev, p) { page(T, g, p.date); return {anchor: [540, 820]}; },
  // live every single day: an ON AIR light that switches on, and a day counter ticking up
  live(T, g, ev) {
    T.shape(g, rrD(-200, -100, 400, 140, 28), {fill: C.ink, reg: REG, t0: .02, t1: .35, f0: .15});
    const lamp = g.append('path').attr('d', rrD(-188, -88, 376, 116, 20)).attr('fill', C.alert).attr('opacity', 0);
    const dot = g.append('circle').attr('cx', -120).attr('cy', -30).attr('r', 20).attr('fill', C.surface);
    text(g, 30, -6, 'LIVE', {font: F.mono, size: 76, weight: 500, track: .2, color: C.surface, anchor: 'middle'});
    T.shape(g, rrD(-130, 80, 260, 100, 20), {fill: C.surface, reg: REG, t0: .2, t1: .5, f0: .3});
    T.fade(text(g, -104, 120, 'DAY', {font: F.mono, size: 26, weight: 500, track: .2, color: C.muted, opacity: 0}), .35, .2);
    const n = text(g, 100, 156, '1', {font: F.head, size: 84, color: C.ink, anchor: 'end', opacity: 0});
    return {anchor: [540, 820], tick: t => { const on = ease(span(t, ev.on, .15)); lamp.attr('opacity', (on * (.82 + .18 * Math.sin(t * 7))).toFixed(3)); dot.attr('opacity', .4 + .6 * (Math.floor(t * 2.2) % 2));
      const q = MAIN(span(t, ev.on, ev.end - ev.on)); n.text(String(Math.max(1, Math.round(1 + 364 * q)))).attr('opacity', ease(span(t, .4, .2))); }};
  },
  // one whole year: the grid of days fills left to right
  year(T, g, ev) {
    T.shape(g, rrD(-284, -120, 568, 330, 24), {fill: C.deep, stroke: C.line, sw: 2.5, t0: .02, t1: .4, f0: .2});
    const cells = grid(g), tag = g.append('g'); tag.append('path').attr('d', rrD(-96, -30, 192, 60, 30)).attr('fill', C.accent); text(tag, 0, 12, '365 DAYS', {font: F.mono, size: 28, weight: 500, track: .12, color: C.ink, anchor: 'middle'});
    return {anchor: [540, 820], tick: t => { const q = MAIN(span(t, .2, ev.full - .2)); cells.forEach(n => { const {c, r} = n.datum(), k = (c * 14 + r) / 364; n.attr('fill', k <= q ? (r % 7 === 3 ? C.glow : C.accent) : C.umber).attr('opacity', ease(span(t, .1 + c * .01, .2))); });
      pop(tag, t, ev.full, 0, 176); }};
  },
  // once a day at least, usually twice: the full grid, every cell doubling to two dots
  perday(T, g, ev) {
    T.shape(g, rrD(-284, -120, 568, 330, 24), {fill: C.deep, stroke: C.line, sw: 2.5, t0: -1, t1: -.9, f0: -1});
    const cells = grid(g), chip1 = g.append('g'), chip2 = g.append('g');
    [[chip1, '1x A DAY', C.surface], [chip2, '2x A DAY', C.accent]].forEach(([c, s, col]) => { c.append('path').attr('d', rrD(-100, -30, 200, 60, 30)).attr('fill', col); text(c, 0, 12, s, {font: F.mono, size: 28, weight: 500, track: .1, color: C.ink, anchor: 'middle'}); });
    return {cont: true, anchor: [540, 820], tick: t => { const d = ease(span(t, ev.two, .5)); cells.forEach(n => { const {c, r} = n.datum(); n.attr('fill', r % 7 === 3 ? C.glow : C.accent).attr('height', lerp(15, 6.5, d)); });
      pop(chip1, t, ev.one, -120, 176); pop(chip2, t, ev.two, 120, 176); }};
  },
  // all the fanfare for one week: a party horn blows confetti over a WEEK 1 banner
  fanfare(T, g, ev) {
    T.shape(g, rrD(-150, 90, 300, 74, 18), {fill: C.wine, reg: REG, t0: .05, t1: .35, f0: .15});
    T.fade(text(g, 0, 140, 'WEEK 1', {font: F.mono, size: 36, weight: 500, track: .24, color: C.surface, anchor: 'middle', opacity: 0}), .25, .2);
    const horn = g.append('g'); T.shape(horn, poly([[-40, -14], [120, -60], [120, 60], [-40, 14]]), {fill: C.accent, stroke: C.surface, sw: 3, t0: .05, t1: .35, f0: .2});
    T.shape(horn, 'M-40 -14H-90V14H-40', {stroke: C.surface, sw: 6, t0: .2, t1: .35});
    const bits = Array.from({length: 26}, (_, i) => g.append('path').attr('d', i % 3 ? rrD(-8, -4, 16, 8, 3) : sp4(10)).attr('fill', [C.accent, C.rose, C.surface, C.glow][i % 4]).attr('opacity', 0).datum(i));
    return {anchor: [540, 820], tick: t => { put(horn, -150, -20, 1, -14 + 4 * Math.sin(t * 9) * ease(span(t, ev.blow, .2)));
      bits.forEach(n => { const i = n.datum(), q = span(t, ev.blow + (i % 6) * .05, 1.4), a = -.9 + hash(i) * 1.5, v = 360 + hash(i, 2) * 240;
        const x = -40 + Math.cos(a) * v * q, y = -20 + Math.sin(a) * v * q * .7 + 260 * q * q; put(n, x, y, 1, t * 300 * (hash(i, 3) - .5)); n.attr('opacity', q > 0 && q < 1 ? (1 - q * q).toFixed(3) : 0); }); }};
  },
  // and disappear: the banner and horn left behind, a figure walks off and fades to dots
  gone(T, g, ev) {
    T.shape(g, rrD(-150, 90, 300, 74, 18), {fill: C.wine, t0: -1, t1: -.9, f0: -1});
    text(g, 0, 140, 'WEEK 1', {font: F.mono, size: 36, weight: 500, track: .24, color: C.surface, anchor: 'middle'});
    const horn = g.append('g'); horn.append('path').attr('d', poly([[-40, -14], [120, -60], [120, 60], [-40, 14]])).attr('fill', C.accent); put(horn, -150, 60, .7, 80);
    const man = g.append('g'), parts = [T.shape(man, circD(0, -86, 26), {fill: C.surface, t0: .05, t1: .3, f0: .15}), T.shape(man, 'M0 -58V20M0 20L-30 76M0 20L30 76M0 -36L-34 4M0 -36L34 4', {stroke: C.surface, sw: 8, t0: .1, t1: .4})];
    return {anchor: [540, 820], tick: t => { const e = MAIN(span(t, ev.gone - .3, 1)), f = ease(span(t, ev.gone, .6)); put(man, lerp(80, 250, e), 0, 1, Math.sin(t * 10) * 3 * (e > 0 && e < 1));
      parts.forEach(it => { if (f > 0) dashed(it, true); it.stroke.attr('opacity', 1 - .75 * f); if (it.fill) it.fill.attr('opacity', +it.fill.attr('opacity') * (1 - f)); }); }};
  },
  // the reward won't come like that: a progress bar crawling toward a trophy, stuck near the start
  stuck(T, g, ev) {
    T.shape(g, rrD(-270, 20, 420, 56, 28), {fill: C.deep, stroke: C.surface, sw: 3, t0: .02, t1: .35, f0: .15});
    const bar = g.append('path').attr('fill', C.accent);
    const cup = g.append('g'); T.shape(cup, 'M-46 -60H46V-20C46 20 22 40 0 40C-22 40 -46 20 -46 -20Z', {fill: C.accent, stroke: C.surface, sw: 3, t0: .1, t1: .4, f0: .25});
    T.shape(cup, 'M-46 -44C-80 -44 -80 4 -40 4M46 -44C80 -44 80 4 40 4M0 40V66M-30 70H30', {stroke: C.surface, sw: 6, t0: .2, t1: .45}); put(cup, 230, 30);
    const tag = g.append('g'); tag.append('path').attr('d', rrD(-90, -28, 180, 56, 28)).attr('fill', C.surface); text(tag, 0, 11, 'NOT YET', {font: F.mono, size: 28, weight: 500, track: .14, color: C.ink, anchor: 'middle'});
    return {anchor: [540, 840], tick: t => { const w = 30 + 34 * ease(span(t, .3, ev.no - .3)) + 3 * Math.sin(t * 5); bar.attr('d', rrD(-264, 26, w, 44, 22));
      pop(tag, t, ev.no, -150, 150, 1, -5); }};
  },
  // it comes over time: a seedling grows tall while a sun arcs across
  plant(T, g, ev) {
    T.shape(g, poly([[-80, 110], [80, 110], [62, 190], [-62, 190]]), {fill: C.umber, reg: REG, t0: .02, t1: .35, f0: .15});
    T.shape(g, 'M-96 110H96', {stroke: C.surface, sw: 5, t0: .1, t1: .3});
    const stem = g.append('path').attr('fill', 'none').attr('stroke', C.surface).attr('stroke-width', 6).attr('stroke-linecap', 'round');
    const leaves = [0, 1, 2, 3].map(i => g.append('path').attr('d', i % 2 ? 'M0 0C30 -26 62 -18 74 0C52 16 24 18 0 0Z' : 'M0 0C-30 -26 -62 -18 -74 0C-52 16 -24 18 0 0Z').attr('fill', i === 3 ? C.accent : C.rose).attr('opacity', 0).datum(i));
    const sun = g.append('circle').attr('r', 24).attr('fill', C.glow);
    return {anchor: [540, 830], tick: t => { const q = MAIN(span(t, ev.grow - .4, 1.3)), h = lerp(10, 250, q); stem.attr('d', `M0 110Q${(12 * Math.sin(q * 3)).toFixed(1)} ${(110 - h / 2).toFixed(1)} 0 ${(110 - h).toFixed(1)}`);
      leaves.forEach(n => { const i = n.datum(), y = 110 - h * (.3 + i * .2), k = clamp((q - .15 - i * .18) * 4); put(n, 0, y, k); n.attr('opacity', k > 0 ? 1 : 0); });
      const a = Math.PI * (1 - q); sun.attr('cx', (Math.cos(a) * 250).toFixed(1)).attr('cy', (40 - Math.sin(a) * 150).toFixed(1)).attr('opacity', ease(span(t, .2, .3))); }};
  },
  // not in seven days: a stopwatch whose face reads 7 DAYS, struck through
  stopwatch(T, g, ev) {
    T.shape(g, circD(0, 30, 150), {fill: C.surface, reg: REG, t0: .02, t1: .4, f0: .2});
    T.shape(g, rrD(-26, -150, 52, 36, 10), {fill: C.accent, stroke: C.surface, sw: 3, t0: .1, t1: .3, f0: .2});
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; T.shape(g, `M${(Math.sin(a) * 128).toFixed(1)} ${(30 - Math.cos(a) * 128).toFixed(1)}L${(Math.sin(a) * 112).toFixed(1)} ${(30 - Math.cos(a) * 112).toFixed(1)}`, {stroke: C.ink, sw: 4, t0: .2 + k * .02, t1: .35 + k * .02}); }
    T.fade(text(g, 0, 96, '7 DAYS', {font: F.mono, size: 34, weight: 500, track: .16, color: C.wine, anchor: 'middle', opacity: 0}), .3, .2);
    const hand = g.append('path').attr('d', 'M0 0V-104').attr('stroke', C.alert).attr('stroke-width', 6).attr('stroke-linecap', 'round');
    T.shape(g, 'M-170 -120L170 180', {stroke: C.alert, sw: 14, t0: ev.no, t1: ev.no + .25});
    return {anchor: [540, 820], tick: t => hand.attr('transform', `translate(0 30) rotate(${(t * 540).toFixed(1)})`)};
  },
  // not the greatest in seven days: a ball arcs at a hoop and bounces off the rim
  hoop(T, g, ev) {
    T.shape(g, rrD(60, -120, 200, 140, 12), {fill: C.surface, reg: REG, t0: .02, t1: .35, f0: .15});
    T.shape(g, rrD(120, -70, 80, 60, 6), {stroke: C.alert, sw: 4, t0: .2, t1: .4});
    T.shape(g, 'M110 6H230', {stroke: C.alert, sw: 8, t0: .25, t1: .4});
    T.shape(g, 'M116 6L130 70L150 6L170 70L190 6L210 70L224 6M130 70H210', {stroke: C.surface, sw: 2.5, t0: .3, t1: .5});
    T.shape(g, 'M250 20V190', {stroke: C.stone, sw: 12, t0: .05, t1: .3});
    const ball = g.append('g'); ball.append('circle').attr('r', 34).attr('fill', C.accent).attr('stroke', C.ink).attr('stroke-width', 3);
    ball.append('path').attr('d', 'M-34 0H34M0 -34V34M-24 -24Q0 0 -24 24M24 -24Q0 0 24 24').attr('stroke', C.ink).attr('stroke-width', 2.5).attr('fill', 'none');
    return {anchor: [540, 820], tick: t => { const s = ev.shot, q = span(t, s, .7), r = span(t, s + .7, .7);
      let x, y; if (q < 1) { x = lerp(-240, 120, q); y = lerp(150, -10, q) - Math.sin(Math.PI * q) * 220; } else { x = lerp(120, -80, r); y = -10 + 200 * r * r - Math.sin(Math.PI * r) * 90; }
      put(ball, x, Math.min(y, 156), 1, t * 400); ball.attr('opacity', ease(span(t, s - .2, .2))); }};
  },
  // watching too many other people: a phone feed of other profiles scrolling past
  feed(T, g, ev) {
    T.shape(g, rrD(-120, -124, 240, 318, 34), {fill: C.ink, stroke: C.surface, sw: 4, t0: .02, t1: .4, f0: .15});
    const scr = g.append('g').attr('clip-path', T.clip(rrD(-104, -104, 208, 280, 20))), rows = [];
    for (let k = 0; k < 9; k++) { const r = scr.append('g'); r.append('path').attr('d', rrD(-92, -36, 184, 72, 14)).attr('fill', k % 3 === 1 ? C.wine : C.umber);
      r.append('circle').attr('cx', -62).attr('cy', 0).attr('r', 20).attr('fill', [C.rose, C.accent, C.stone][k % 3]);
      [44, 70, 30].forEach((w, j) => r.append('path').attr('d', rrD(-30, -18 + j * 13, w + (k * 17) % 50, 7, 3)).attr('fill', C.surface).attr('opacity', .7)); rows.push({r, k}); }
    return {anchor: [540, 820], tick: t => { const off = (t * 150 * (1 + ease(span(t, ev.fast, .4)))) % 86; rows.forEach(({r, k}) => put(r, 0, -80 + k * 86 - off - 86)); }};
  },
  // compare yourself to their stats: their column tall, yours short (unlabelled shapes, no figures)
  stats(T, g, ev) {
    T.shape(g, 'M-220 170H220', {stroke: C.line, sw: HAIR + 1, t0: .02, t1: .3});
    const them = g.append('path').attr('fill', C.stone), you = g.append('path').attr('fill', C.accent);
    T.fade(text(g, -90, 206, 'THEM', {font: F.mono, size: 28, weight: 500, track: .2, color: C.surface, anchor: 'middle', opacity: 0}), .3, .2);
    T.fade(text(g, 90, 206, 'YOU', {font: F.mono, size: 28, weight: 500, track: .2, color: C.accent, anchor: 'middle', opacity: 0}), ev.you, .2);
    return {anchor: [540, 820], tick: t => { const a = MAIN(span(t, .2, ev.you - .2)) * 280, b = MAIN(span(t, ev.you, .5)) * 70;
      them.attr('d', a > 1 ? rrD(-150, 170 - a, 120, a, 14) : ''); you.attr('d', b > 1 ? rrD(30, 170 - b, 120, b, 14) : ''); }};
  },
  // Stop.: a stop sign slams down
  stop(T, g, ev) {
    const s = g.append('g'), oct = []; for (let k = 0; k < 8; k++) { const a = Math.PI / 8 + k * Math.PI / 4; oct.push([Math.cos(a) * 150, Math.sin(a) * 150]); }
    s.append('path').attr('d', poly(oct)).attr('fill', C.alert).attr('stroke', C.surface).attr('stroke-width', 8);
    text(s, 0, 30, 'STOP', {font: F.mono, size: 84, weight: 500, track: .08, color: C.surface, anchor: 'middle'});
    return {anchor: [540, 840], tick: t => { const k = POP(span(t, ev.slam - .08, .28), 1.2); put(s, 0, 30, lerp(1.8, 1, clamp(k)), lerp(-14, -4, clamp(k))); s.attr('opacity', clamp(span(t, ev.slam - .08, .06) * 6)); }};
  },
  // get in your own lane: a road of three lanes, a gold car holding the middle one while grey ones drift
  lane(T, g, ev) {
    T.shape(g, poly([[-90, -120], [90, -120], [300, 190], [-300, 190]]), {fill: C.deep, stroke: C.surface, sw: 3, t0: .02, t1: .4, f0: .15});
    const dashes = g.append('g'); for (let k = 0; k < 8; k++) dashes.append('path').attr('stroke', C.surface).attr('stroke-width', 5).attr('stroke-linecap', 'round').attr('opacity', .7).datum(k);
    const car = (col) => { const c = g.append('g'); c.append('path').attr('d', rrD(-40, -60, 80, 120, 20)).attr('fill', col).attr('stroke', C.ink).attr('stroke-width', 3); c.append('path').attr('d', rrD(-28, -36, 56, 32, 8)).attr('fill', C.ink).attr('opacity', .7); return c; };
    const others = [car(C.fog), car(C.fog)], me = car(C.accent), glow = g.insert('path', () => me.node()).attr('fill', C.glow).attr('opacity', 0);
    return {anchor: [540, 820], tick: t => {
      dashes.selectAll('path').attr('d', k => { const q = ((k / 8 + t * .6) % 1), y = lerp(-120, 190, q), xw = lerp(30, 100, q); return `M${-xw} ${y}L${(-xw * 1.02).toFixed(1)} ${(y + 14 * (1 + q)).toFixed(1)}M${xw} ${y}L${(xw * 1.02).toFixed(1)} ${(y + 14 * (1 + q)).toFixed(1)}`; });
      others.forEach((c, i) => { const q = ((t * .35 + i * .5) % 1), y = lerp(-80, 170, q), s = lerp(.45, 1.1, q); put(c, (i ? 1 : -1) * lerp(55, 190, q) + Math.sin(t * 3 + i) * 14, y, s); c.attr('opacity', Math.sin(Math.PI * q).toFixed(3)); });
      const e = MAIN(span(t, .1, .6)); put(me, 0, lerp(200, 110, e), 1); const k = ease(span(t, ev.own, .4)); glow.attr('d', poly([[-14, -120], [14, -120], [70, 190], [-70, 190]])).attr('opacity', (.35 * k).toFixed(3)); }};
  },
  // two days, then gone: a week row with two checks and five empty, dashed days
  twodays(T, g, ev) {
    T.shape(g, rrD(-276, -60, 552, 200, 22), {fill: C.surface, reg: REG, t0: .02, t1: .35, f0: .15});
    const cells = 'MTWTFSS'.split('').map((d, i) => { const x = -238 + i * 70;
      T.fade(text(g, x + 26, -20, d, {font: F.mono, size: 26, weight: 500, color: C.muted, anchor: 'middle', opacity: 0}), .2 + i * .03, .2);
      const box = T.shape(g, rrD(x, 10, 52, 90, 12), {fill: i < 2 ? C.wine : C.stone, stroke: C.ink, sw: 2.5, t0: .2 + i * .04, t1: .45 + i * .04, f0: .3 + i * .04});
      if (i < 2) T.shape(g, `M${x + 12} 56L${x + 22} 70L${x + 40} 40`, {stroke: C.surface, sw: 6, t0: [ev.a, ev.b][i], t1: [ev.a, ev.b][i] + .2});
      return {box, i}; });
    return {anchor: [540, 840], tick: t => cells.forEach(({box, i}) => { if (i < 2) return; const q = ease(span(t, ev.gone + (i - 2) * .06, .3)); box.fill.attr('opacity', +box.fill.attr('opacity') * (1 - q)); if (q > 0) dashed(box, true); })};
  },
  // put in the work: bricks stacking into a wall, one per beat
  bricks(T, g, ev) {
    T.shape(g, 'M-260 190H260', {stroke: C.line, sw: HAIR + 1, t0: .02, t1: .3});
    const bs = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 4 - r % 2; c++) { const x = -150 + c * 100 + (r % 2 ? 50 : 0), b = g.append('path').attr('d', rrD(-46, -22, 92, 44, 8)).attr('fill', (r + c) % 5 === 2 ? C.accent : C.rose).attr('stroke', C.ink).attr('stroke-width', 2.5).attr('opacity', 0); bs.push({b, x, y: 164 - r * 48, k: bs.length}); }
    return {anchor: [540, 840], tick: t => bs.forEach(({b, x, y, k}) => { const at = ev.start + k * ((ev.end - ev.start) / bs.length), q = FALL(span(t, at, .25)); put(b, x, lerp(y - 160, y, q), 1, (1 - q) * 8); b.attr('opacity', q > 0 ? 1 : 0); })};
  },
  // it'll turn into something: the bricks become steps and a gold flag is planted on top
  steps(T, g, ev) {
    T.shape(g, 'M-260 190H260', {stroke: C.line, sw: HAIR + 1, t0: -1, t1: -.9});
    [0, 1, 2, 3].forEach(k => g.append('path').attr('d', rrD(-220 + k * 100, 190 - (k + 1) * 64, 100 + (3 - k) * 0, (k + 1) * 64, 10)).attr('fill', k === 3 ? C.accent : C.rose).attr('stroke', C.ink).attr('stroke-width', 2.5));
    const flag = g.append('g'); T.shape(flag, 'M0 0V-130', {stroke: C.surface, sw: 6, t0: ev.flag, t1: ev.flag + .2}); T.shape(flag, poly([[0, -130], [90, -106], [0, -82]]), {fill: C.glow, stroke: C.surface, sw: 3, t0: ev.flag + .15, t1: ev.flag + .35, f0: ev.flag + .25});
    put(flag, 130, -66); const sps = [[60, -220], [250, -170], [-60, -120]].map(([x, y]) => spark(g, x, y));
    return {cont: true, anchor: [540, 820], tick: t => twinkle(sps, t, ev.flag + .35)};
  },
};

export function mount(el, props = defaults) {
  const p = {...defaults, ...props}, T = tool(el, {dur: p.dur}), g = T.obj, notes = T.st.root.append('g');
  const ev = {snap: .6, on: .3, end: 2, full: 1.4, one: .3, two: 1, blow: .3, gone: .6, no: 1.2, grow: .6, fast: .8, you: 1, slam: .1, own: .6, a: .3, b: .6, start: .2, flag: .4, shot: .3, ...p.ev};
  const B = (BEATS[p.beat] ?? BEATS.chain)(T, g, ev, p), fl = `FIG. ${String(p.n).padStart(2, '0')}`;
  if (p.label) T.shape(notes, `M436 ${LABEL_Y - 42}H644`, {stroke: C.line, sw: HAIR, t0: B.cont ? 0 : .3, t1: B.cont ? .01 : .6});
  if (p.label) T.fade(label(notes, 540, LABEL_Y, fl, {font: F.mono, size: 28, weight: 500, track: .22, caps: false, anchor: 'middle', color: C.rose, opacity: 0}), B.cont ? 0 : .45, B.cont ? .01 : .25);
  return {seek(t) {
    T.apply(t);
    const enter = B.cont ? 1 : ease(span(t, 0, .3)), sc = B.sc ?? p.sc;
    put(g, 540, CY + (1 - enter) * 14, sc * (.96 + .04 * enter)); g.attr('opacity', clamp(enter * 2.5).toFixed(3));
    B.tick?.(t);
  }};
}
