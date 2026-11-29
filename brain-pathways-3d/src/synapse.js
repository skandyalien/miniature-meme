// Animated synapse close-up drawn on a 2D canvas with soft 3D shading.
export const SYN = {
  dopamine: { tx: 'Dopamine', rec: ['D1', 'D2'], tr: 'DAT', enz: 'MAO · COMT', auto: 'D2 auto' },
  acetylcholine: { tx: 'ACh', rec: ['nACh', 'M1'], tr: 'Choline (CHT)', enz: 'AChE', auto: 'M2 auto', cleftEnz: 1 },
  serotonin: { tx: '5-HT', rec: ['5-HT2A', '5-HT1A'], tr: 'SERT', enz: 'MAO-A', auto: '5-HT1B auto' },
  noradrenaline: { tx: 'NE', rec: ['α1', 'β1'], tr: 'NET', enz: 'MAO · COMT', auto: 'α2 auto' },
  gaba: { tx: 'GABA', rec: ['GABA-A', 'GABA-B'], tr: 'GAT-1', enz: 'GABA-T', auto: 'GABA-B auto' },
  glutamate: { tx: 'Glutamate', rec: ['AMPA', 'NMDA'], tr: 'EAAT (glia)', enz: 'Glutamine cycle', auto: 'mGlu2/3' },
  histamine: { tx: 'Histamine', rec: ['H1', 'H2'], tr: null, enz: 'HNMT', auto: 'H3 auto' },
  orexin: { tx: 'Orexin', rec: ['OX1R', 'OX2R'], tr: null, enz: 'Peptidases', pep: 1 },
  opioid: { tx: 'β-endorphin', rec: ['μ', 'δ'], tr: null, enz: 'Peptidases', pep: 1 },
  endocannabinoid: { tx: '2-AG / anandamide', rec: ['CB1'], tr: null, enz: 'FAAH · MAGL', retro: 1 },
  oxyvaso: { tx: 'Oxytocin', rec: ['OTR', 'V1a'], tr: null, enz: 'Peptidases', pep: 1 },
  glycine: { tx: 'Glycine', rec: ['GlyR', 'GlyR'], tr: 'GlyT2', enz: 'GlyT1 (glia)', auto: null },
  hpa: { tx: 'CRH', rec: ['CRH-R1', 'V1b'], tr: null, enz: 'Peptidases', pep: 1 }
};

export function mountSynapse(canvas, sysId, get) {
  const cfg = SYN[sysId], ctx = canvas.getContext('2d');
  let raf = 0, last = performance.now(), W = 0, H = 0, dpr = 1, spawn = 0;
  const parts = [], ves = [], flashes = [];
  const R = () => {
    dpr = Math.min(devicePixelRatio || 1, 2); W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  R(); const ro = new ResizeObserver(R); ro.observe(canvas);
  for (let i = 0; i < 9; i++) ves.push({ x: .32 + Math.random() * .36, y: .12 + Math.random() * .22, vx: 0, vy: 0, f: 0 });
  const recN = cfg.retro ? 0 : 6;
  const recX = i => .2 + (i / (recN - 1)) * .6;
  const hex = (c, a) => { const n = parseInt(c.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (!canvas.isConnected) return stop();
    const dt = Math.min((now - last) / 1000, .05); last = now;
    const s = get(), col = s.col, light = s.light, rate = s.rate, block = s.block;
    const ink = light ? '#1d1d1f' : '#f5f5f7', mute = light ? 'rgba(60,60,67,.65)' : 'rgba(235,235,245,.6)';
    const preY = H * .44, postY = H * .62, mx = W / 2;
    ctx.clearRect(0, 0, W, H);
    // presynaptic bouton
    let g = ctx.createRadialGradient(mx - W * .08, preY - H * .3, 10, mx, preY - H * .1, W * .42);
    g.addColorStop(0, light ? 'rgba(255,255,255,.95)' : 'rgba(90,96,130,.55)'); g.addColorStop(1, light ? 'rgba(205,210,225,.9)' : 'rgba(35,38,60,.75)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(W * .1, -10); ctx.bezierCurveTo(W * .1, preY * .6, W * .16, preY, W * .3, preY); ctx.lineTo(W * .7, preY);
    ctx.bezierCurveTo(W * .84, preY, W * .9, preY * .6, W * .9, -10); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = light ? 'rgba(0,0,0,.12)' : 'rgba(255,255,255,.18)'; ctx.lineWidth = 1.2; ctx.stroke();
    // postsynaptic
    g = ctx.createLinearGradient(0, postY, 0, H); g.addColorStop(0, light ? 'rgba(225,230,242,.95)' : 'rgba(60,64,92,.7)'); g.addColorStop(1, light ? 'rgba(240,242,248,.6)' : 'rgba(25,27,44,.4)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(W * .08, H + 10); ctx.lineTo(W * .08, postY + 14); ctx.quadraticCurveTo(W * .08, postY, W * .2, postY);
    ctx.lineTo(W * .8, postY); ctx.quadraticCurveTo(W * .92, postY, W * .92, postY + 14); ctx.lineTo(W * .92, H + 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    // labels
    ctx.font = '600 12px -apple-system,BlinkMacSystemFont,Inter,sans-serif'; ctx.fillStyle = mute; ctx.textAlign = 'left';
    ctx.fillText(cfg.retro ? 'Presynaptic terminal (CB1)' : 'Presynaptic terminal', W * .12, 18);
    ctx.fillText(cfg.retro ? 'Postsynaptic neuron (makes endocannabinoids)' : 'Postsynaptic neuron', W * .1, H - 10);
    // vesicles
    if (!cfg.retro) {
      spawn += dt * 1.1 * rate;
      for (const v of ves) {
        if (v.f > 0) { v.y += (.92 * preY / H - v.y) * dt * 4; v.f -= dt; if (v.f <= 0) { burst(v.x * W, preY); v.y = .12 + Math.random() * .1; v.x = .32 + Math.random() * .36; } }
        else { v.x += Math.sin(now / 900 + v.y * 20) * .0006; v.y += Math.cos(now / 1100 + v.x * 30) * .0005; }
        const x = v.x * W, y = v.y * H, r = cfg.pep ? 11 : 9;
        const vg = ctx.createRadialGradient(x - 3, y - 3, 1, x, y, r);
        vg.addColorStop(0, light ? '#fff' : 'rgba(255,255,255,.9)'); vg.addColorStop(.45, hex(col, .55)); vg.addColorStop(1, hex(col, .2));
        ctx.fillStyle = vg; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
        if (cfg.pep) { ctx.fillStyle = hex(col, .9); ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill(); }
      }
      if (spawn > 1) { spawn = 0; const v = ves[(Math.random() * ves.length) | 0]; if (v.f <= 0) v.f = .5; }
    } else {
      spawn += dt * 1.4 * rate;
      if (spawn > 1) { spawn = 0; const x = W * (.25 + Math.random() * .5); for (let i = 0; i < 5; i++) parts.push({ x: x + (Math.random() - .5) * 20, y: postY - 2, vx: (Math.random() - .5) * 20, vy: -30 - Math.random() * 25, life: 3, up: 1 }); }
    }
    function burst(x, y) { for (let i = 0; i < (cfg.pep ? 5 : 9); i++) parts.push({ x: x + (Math.random() - .5) * 14, y: y + 2, vx: (Math.random() - .5) * 40, vy: 25 + Math.random() * 30, life: 3 }); }
    // transporter + autoreceptor on presynaptic membrane
    if (cfg.tr && !cfg.retro) { pill(W * .76, preY - 2, 18, 14, light ? '#8E8E93' : '#AEB4D0', .9); label(cfg.tr, W * .76, preY - 16, 'center'); }
    if (cfg.auto) { pill(W * .26, preY - 2, 16, 12, col, .75); label(cfg.auto, W * .26, preY - 16, 'center'); }
    if (cfg.retro) for (let i = 0; i < 5; i++) { const x = W * (.24 + i * .13); pill(x, preY - 2, 16, 12, col, .85); if (i === 2) label('CB1', x, preY - 16, 'center'); if (block) cross(x, preY - 2); }
    // postsynaptic receptors
    for (let i = 0; i < recN; i++) {
      const x = recX(i) * W, act = flashes.filter(f => Math.abs(f.x - x) < 14).length;
      pill(x, postY + 2, 15, 18, col, .45 + Math.min(.5, act * .25));
      if (act && !block) { ctx.fillStyle = hex(col, .25); ctx.beginPath(); ctx.arc(x, postY + 2, 20, 0, 7); ctx.fill(); }
      if (block) cross(x, postY + 2);
    }
    if (recN) { label(cfg.rec[0], recX(0) * W, postY + 30, 'center'); label(cfg.rec[1] || cfg.rec[0], recX(recN - 1) * W, postY + 30, 'center'); }
    // enzyme
    const ex = cfg.cleftEnz ? W * .5 : W * .14, ey = cfg.cleftEnz ? (preY + postY) / 2 : preY - 40;
    ctx.fillStyle = light ? 'rgba(255,159,10,.85)' : 'rgba(255,190,90,.85)'; const mouth = .35 + .25 * Math.sin(now / 160);
    ctx.beginPath(); ctx.moveTo(ex, ey); ctx.arc(ex, ey, 9, mouth, Math.PI * 2 - mouth); ctx.closePath(); ctx.fill();
    label(cfg.enz, ex, ey - 14, 'center');
    // particles
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx += (Math.random() - .5) * 60 * dt;
      if (p.up) {
        if (p.y < preY + 2) { if (!block) flashes.push({ x: p.x, t: .4 }); parts.splice(i, 1); continue; }
      } else {
        if (p.y > postY - 2) {
          const hit = Array.from({ length: recN }, (_, k) => recX(k) * W).find(x => Math.abs(x - p.x) < 12);
          if (hit !== undefined && !block) { flashes.push({ x: hit, t: .45 }); parts.splice(i, 1); continue; }
          p.vy = -Math.abs(p.vy) * .6;
        }
        if (cfg.tr && p.y < preY + 6 && p.x > W * .7 && p.x < W * .82 && p.vy < 0) { parts.splice(i, 1); continue; }
        if (p.y < preY + 4) p.vy = Math.abs(p.vy);
      }
      if (p.life <= 0 || p.x < W * .06 || p.x > W * .94) { parts.splice(i, 1); continue; }
      ctx.fillStyle = hex(col, light ? .95 : .9); ctx.beginPath(); ctx.arc(p.x, p.y, 2.6, 0, 7); ctx.fill();
      if (!light) { ctx.fillStyle = hex(col, .18); ctx.beginPath(); ctx.arc(p.x, p.y, 6, 0, 7); ctx.fill(); }
    }
    for (let i = flashes.length - 1; i >= 0; i--) { flashes[i].t -= dt; if (flashes[i].t <= 0) flashes.splice(i, 1); }
    if (parts.length > 260) parts.splice(0, parts.length - 260);
    // legend
    ctx.textAlign = 'right'; ctx.fillStyle = ink; ctx.font = '600 13px -apple-system,BlinkMacSystemFont,Inter,sans-serif';
    ctx.fillText(cfg.tx, W - 14, 18); ctx.fillStyle = hex(col, 1); ctx.beginPath(); ctx.arc(W - 20 - ctx.measureText(cfg.tx).width, 14, 4, 0, 7); ctx.fill();
    if (block) { ctx.fillStyle = '#FF6B6B'; ctx.font = '600 12px -apple-system,BlinkMacSystemFont,Inter,sans-serif'; ctx.fillText('Receptors blocked', W - 14, 36); }

    function pill(x, y, w, h, c, a) {
      const gg = ctx.createLinearGradient(x - w / 2, y - h / 2, x + w / 2, y + h / 2); gg.addColorStop(0, hex(c, Math.min(1, a + .25))); gg.addColorStop(1, hex(c, a * .6));
      ctx.fillStyle = gg; ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, 5); ctx.fill();
    }
    function cross(x, y) { ctx.strokeStyle = '#FF6B6B'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x - 7, y - 7); ctx.lineTo(x + 7, y + 7); ctx.moveTo(x + 7, y - 7); ctx.lineTo(x - 7, y + 7); ctx.stroke(); ctx.lineWidth = 1.2; ctx.strokeStyle = light ? 'rgba(0,0,0,.12)' : 'rgba(255,255,255,.18)'; }
    function label(t, x, y, al) { ctx.textAlign = al; ctx.fillStyle = mute; ctx.font = '600 11.5px -apple-system,BlinkMacSystemFont,Inter,sans-serif'; ctx.fillText(t, x, y); }
  }
  function stop() { cancelAnimationFrame(raf); ro.disconnect(); }
  raf = requestAnimationFrame(frame);
  return stop;
}
