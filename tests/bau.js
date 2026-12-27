// Prüft den Baukasten ohne Bildschirm: node tests/bau.js
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..') + path.sep;
const code = ['sim.js', 'bauen.js'].map(f => fs.readFileSync(R + f, 'utf8')).join('\n');
let n = 0, bad = 0; const ok = (t, v, i = '') => { n++; if (!v) { bad++; console.log('FALSCH', t, i); } };
const de = (v, d) => v.toFixed(d ?? 2), B = new Function('de', code + ';return BAU')(de), X = B.x, fail = r => r.filter(q => !q[1]).map(q => q[0]).join(' / ');
for (const p of B.PR.filter(p => !p.frei)) {
  X.lade(p, []); X.solution(); const W = X.W().filter(w => !w.fix).map(w => [w.a, w.b]);
  ok(p.id + ' Plan vollständig', X.naechste().fertig); let r = X.test(); ok(p.id + ' nach Plan bestanden', r.length > 2 && r.every(q => q[1]), fail(r));
  for (const w of W) for (const t of w) ok(p.id + ' Klemme überfüllt ' + t, X.W().filter(q => q.a === t || q.b === t).length <= (/^(X0|T1)/.test(t) ? 4 : 2));
  W.forEach((w, i) => { X.lade(p, W.filter((_, j) => j !== i)); ok(`${p.id} fehlt ${w} wird bemerkt`, X.test().some(q => !q[1])); const m = X.naechste(); ok(`${p.id} Führung nennt ${w}`, m.ges - m.da === 1 && m.next, JSON.stringify(m.next)); });
  X.lade(p, []); ok(p.id + ' leer fällt durch', X.test().some(q => !q[1]));
  // Reihenfolge der Adern egal
  X.lade(p, W.map(w => [w[1], w[0]]).reverse()); ok(p.id + ' umgekehrt angeklemmt', X.test().every(q => q[1]), fail(X.test()));
  // Jeder Fehler, der versteckt werden kann, fällt in der Prüfung auf oder wird nicht verwendet
  let c = 0; for (const f of X.kandidaten()) { X.fehler(f); if (X.test().some(q => !q[1])) c++; else if (!f.d) ok(p.id + ' Aderbruch unbemerkt ' + JSON.stringify(f), false); } X.fehler(null); ok(p.id + ' genug Fehler', c >= 4, c);
  for (let i = 0; i < 3; i++) { ok(p.id + ' versteckt', X.verstecke() && X.test().some(q => !q[1])); X.fehler(null); }
}
// Zufällige falsche Zusatzadern: rechnet immer sauber, nie NaN
{ let s = 7; const rnd = k => (s = s * 16807 % 2147483647) % k;
  for (const p of B.PR.filter(p => !p.frei)) { X.lade(p, []); X.solution(); const W = X.W().filter(w => !w.fix).map(w => [w.a, w.b]), T = Object.keys(X.C().ni).filter(t => !t.endsWith('*'));
    for (let i = 0; i < 12; i++) { const a = T[rnd(T.length)], b = T[rnd(T.length)]; if (a === b) continue; X.lade(p, [...W, [a, b]]); const z = X.frisch(); for (let j = 0; j < 12; j++) X.schritt(z, .1); ok(`${p.id} Zusatzader ${a}-${b}`, z.Vac.flat().every(Number.isFinite) && z.Vdc.flat().every(Number.isFinite)); ok('Prüfung läuft durch', X.test().length > 0); } } }
// Freier Aufbau: Kurzschlüsse, Überspannung, Drehrichtung, fehlende Phase
const frei = (d, w, t = 1.5, v = {}) => { X.lade(B.PR.find(p => p.frei), w, d); const z = X.frisch(); z.v = v; const ev = []; for (let i = 0; i < t * 10; i++) ev.push(...X.schritt(z, .1)); return { z, ev, u: X.uD(z, 'X0:N', 'X0:PE'), X }; };
const T = [['X0:L1', 'T1:L'], ['X0:N', 'T1:N']], M = (a, b, c) => [['X0:' + a, 'M1:U'], ['X0:' + b, 'M1:V'], ['X0:' + c, 'M1:W']], has = (r, t) => r.ev.some(e => e[1]?.includes(t));
ok('24 V kurz', has(frei(['X0', 'T1'], [...T, ['T1:+', 'T1:-']]), '24-V-Kreis')); ok('24 V an PE', has(frei(['X0', 'T1'], [...T, ['T1:+', 'X0:PE']]), '24-V-Kreis'));
for (const [a, b] of [['L1', 'L2'], ['L1', 'N'], ['L3', 'PE']]) ok(a + b + ' kurz', has(frei(['X0'], [['X0:' + a, 'X0:' + b]]), '400/230'));
ok('N-PE kein Kurzschluss', !frei(['X0'], [['X0:N', 'X0:PE']]).ev.length);
ok('Spule an 230 V', has(frei(['X0', 'K1'], [['X0:L1', 'K1:A1'], ['X0:N', 'K1:A2']]), 'Zu viel Spannung an K1')); ok('Netzteil an 400 V', has(frei(['X0', 'T1'], [['X0:L1', 'T1:L'], ['X0:L2', 'T1:N']]), 'Zu viel Spannung an T1')); ok('Lampe 400 V', has(frei(['X0', 'E1'], [['X0:L1', 'E1:L'], ['X0:L2', 'E1:N']]), 'E1'));
for (const [a, d] of [[['L1', 'L2', 'L3'], 1], [['L2', 'L3', 'L1'], 1], [['L2', 'L1', 'L3'], -1]]) { const r = frei(['X0', 'M1'], M(...a)), m = r.z.m.M1; ok('Drehrichtung ' + a, m.run && !m.asym && m.dir === d && m.n === 1); const i = X.iw(r.z, X.W()[0]); ok('Motorstrom 3,4 A', Math.abs(i - 3.4) < .1, i); }
ok('Zwei Phasen brummt', frei(['X0', 'M1'], M('L1', 'L2', 'L3').slice(0, 2)).z.m.M1.hum); ok('F1 löst aus', (r => r.z.v.F1 === 0 && r.z.on)(frei(['X0', 'F1'], [['X0:L1', 'F1:1'], ['F1:2', 'X0:N']])));
{ const Q = [['X0:L1', 'Q1:1'], ['X0:L2', 'Q1:3'], ['Q1:2', 'M1:U'], ['Q1:4', 'M1:V']]; ok('Blockiert: Q1 löst nach etwa 10 s aus', frei(['X0', 'Q1', 'M1'], Q, 7).z.v.Q1 !== 0 && frei(['X0', 'Q1', 'M1'], Q, 14).z.v.Q1 === 0); }
{ const r = frei(['X0', 'T1', 'K1'], [...T, ['T1:+', 'K1:21'], ['K1:22', 'K1:A1'], ['K1:A2', 'T1:-']], 3); ok('Schütz über eigenen Öffner klappert', r.ev.filter(e => e[0] === 'clack').length > 8); }
console.log('Prüfungen', n, 'Fehler', bad); process.exit(bad ? 1 : 0);
