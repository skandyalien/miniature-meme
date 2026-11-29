// Auto-generated MCQs and flashcards from the app's own data.
const pick = a => a[(Math.random() * a.length) | 0];
const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [b[i], b[j]] = [b[j], b[i]]; } return b; };
const first = s => s.split(/[.;]\s|—/)[0].replace(/[.;]\s*$/, '').trim();
const vague = s => /no specific|less well established|not well defined|^—/i.test(s);

export function makeExam({ SYSL, MEDS, TG, ACT, CATL }) {
  const paths = SYSL.flatMap(s => Object.values(s.pathways).map(P => ({ P, s })));
  const recs = SYSL.flatMap(s => (s.receptors || []).map(r => ({ r, s })));
  const tlabel = t => `${TG[t.c][0]} ${t.w ? 'weak ' : ''}${ACT[t.a][0]}`;
  const parseT = s => s.split(',').map(t => { const [c, a] = t.split(':'); return { c, a: a[0], w: a.endsWith('w') }; });
  const opts = (correct, pool) => {
    const out = [correct]; for (const x of shuffle(pool)) { if (out.length === 4) break; if (x && !out.includes(x)) out.push(x); }
    return out.length === 4 ? shuffle(out) : null;
  };
  const G = {
    origin() {
      const { P, s } = pick(paths.filter(x => !x.P.minor));
      const o = opts(P.from, paths.filter(x => x.P.from !== P.from).map(x => x.P.from));
      return o && { topic: 'path', q: `Where does the ${P.name} pathway (${s.name}) begin?`, o, a: P.from, ex: `${P.name}: ${P.from} → ${P.to}.`, hl: { sys: s.id, p: P.id } };
    },
    deficit() {
      const { P, s } = pick(paths.filter(x => !vague(x.P.dn)));
      const o = opts(`${P.name} (${s.name})`, paths.filter(x => x.P !== P).map(x => `${x.P.name} (${x.s.name})`));
      return o && { topic: 'path', q: `Too little signalling in which pathway causes: “${first(P.dn)}”?`, o, a: `${P.name} (${s.name})`, ex: P.dn, hl: { sys: s.id, p: P.id } };
    },
    excess() {
      const { P, s } = pick(paths.filter(x => !vague(x.P.up)));
      const o = opts(`${P.name} (${s.name})`, paths.filter(x => x.P !== P).map(x => `${x.P.name} (${x.s.name})`));
      return o && { topic: 'path', q: `Too much signalling in which pathway causes: “${first(P.up)}”?`, o, a: `${P.name} (${s.name})`, ex: P.up, hl: { sys: s.id, p: P.id } };
    },
    state() {
      const s = pick(SYSL), sts = Object.values(s.states).filter(x => Object.keys(x.n).length);
      if (!sts.length) return null; const st = pick(sts), id = pick(Object.keys(st.n)), P = s.pathways[id];
      const o = opts(P.name, Object.values(s.pathways).map(x => x.name).concat(paths.map(x => x.P.name)));
      return o && { topic: 'path', q: `In ${st.name} (${s.name}), which pathway shows: “${first(st.n[id])}”?`, o, a: P.name, ex: st.sum, hl: { sys: s.id, p: id } };
    },
    receptor() {
      const { r, s } = pick(recs.filter(x => !/Enzyme|Transporter/.test(x.r[1])));
      const o = opts(r[1], recs.filter(x => x.r[1] !== r[1]).map(x => x.r[1]));
      return o && { topic: 'rec', q: `How does the ${r[0]} receptor (${s.name}) signal?`, o, a: r[1], ex: `${r[0]}: ${r[1]} · ${r[2]}. ${r[3]}.` };
    },
    recSite() {
      const { r, s } = pick(recs);
      const o = opts(r[3], recs.filter(x => x.r !== r).map(x => x.r[3]));
      return o && { topic: 'rec', q: `Which clinical note fits ${r[0]} (${s.name})?`, o, a: r[3], ex: `${r[0]} — ${r[1]}, found in ${r[2]}.` };
    },
    mech() {
      const m = pick(MEDS), t = parseT(m[3])[0], a = tlabel(t);
      const o = opts(a, MEDS.filter(x => x !== m).map(x => tlabel(parseT(x[3])[0])));
      return o && { topic: 'drug', q: `What is the main mechanism of ${m[0]}?`, o, a, ex: m[5], med: m };
    },
    cls() {
      const m = pick(MEDS);
      const o = opts(m[2], MEDS.filter(x => x[1] !== m[1]).map(x => x[2]));
      return o && { topic: 'drug', q: `${m[0]} is best described as…`, o, a: m[2], ex: `${CATL[m[1]]}. Used for: ${m[4]}.`, med: m };
    },
    se() {
      const m = pick(MEDS.filter(x => first(x[6]).length > 22)), clue = first(m[6]);
      const o = opts(m[0], MEDS.filter(x => x[1] !== m[1]).map(x => x[0]));
      return o && { topic: 'drug', q: `Which drug is most associated with: “${clue}”?`, o, a: m[0], ex: `${m[0]} — ${m[6]}`, med: m };
    },
    use() {
      const m = pick(MEDS);
      const o = opts(m[0], MEDS.filter(x => x[1] !== m[1]).map(x => x[0]));
      return o && { topic: 'drug', q: `Which drug is used for: ${first(m[4])}?`, o, a: m[0], ex: `${m[0]}: ${m[4]}.`, med: m };
    }
  };
  const BY = { path: ['origin', 'deficit', 'excess', 'state'], rec: ['receptor', 'recSite'], drug: ['mech', 'cls', 'se', 'use'] };
  function quiz(n, topic) {
    const kinds = topic === 'all' ? Object.values(BY).flat() : BY[topic], out = [], seen = new Set();
    let guard = 0;
    while (out.length < n && guard++ < 400) { const q = G[pick(kinds)](); if (q && !seen.has(q.q)) { seen.add(q.q); out.push(q); } }
    return out;
  }
  function cards(deck) {
    if (deck === 'path') return shuffle(paths).map(({ P, s }) => ({ f: P.name, sub: s.name, b: [['Route', `${P.from} → ${P.to}`], ['Function', P.fn], ['Too little', P.dn], ['Drugs', P.rx]], hl: { sys: s.id, p: P.id } }));
    if (deck === 'rec') return shuffle(recs).map(({ r, s }) => ({ f: r[0], sub: s.name, b: [['Signalling', r[1]], ['Sites', r[2]], ['Clinical', r[3]]] }));
    return shuffle(MEDS).map(m => ({ f: m[0], sub: CATL[m[1]], b: [['Class', m[2]], ['Mechanism', m[5]], ['Uses', m[4]], ['Side effects', m[6]]], med: m }));
  }
  return { quiz, cards };
}
