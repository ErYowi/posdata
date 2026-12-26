/* ---------- Mapa de ideas ---------- */
const Mapa = {
  N: [], L: [], z: 1, ox: 0, oy: 0, a: 0, raf: 0, sel: null, cv: null, viejas: new Map(),
  monta(p) {
    if (!$('canvas', p)) {
      p.innerHTML = `<canvas aria-label="Mapa de ideas"></canvas><header class="cab"><span class="g">Mapa</span><span class="sp"></span><button class="ico" data-act="mapaAj" aria-label="Ver todo">${ICO.ojo.replace('M4 4l16 16', '')}</button></header><div id="mMira"></div><p class="vacio" hidden></p>`;
      $('[data-act=mapaAj]', p).innerHTML = I('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'); Mapa.cv = $('canvas', p); Mapa.gestos(); Mapa.datos(); Mapa.encaja = true;
    } else Mapa.datos();
    const v = $('.vacio', p); v.hidden = Mapa.N.some((n) => n.t === 'n'); v.textContent = 'Cuando apuntes cosas saldrán aquí, unidas a su carpeta y a sus #etiquetas.'; Mapa.anda();
  },
  para() { cancelAnimationFrame(Mapa.raf); Mapa.raf = 0; Mapa.sel = null; },
  datos() {
    for (const n of Mapa.N) Mapa.viejas.set(n.id, [n.x, n.y]); const vs = visibles().sort(porFecha).slice(0, 450), N = [], L = [], ix = new Map(), W = innerWidth;
    const mete = (o, cx, cy, r) => { const v = Mapa.viejas.get(o.id), an = Math.random() * 6.28; o.x = v ? v[0] : cx + Math.cos(an) * r * (0.4 + Math.random()); o.y = v ? v[1] : cy + Math.sin(an) * r * (0.4 + Math.random()); o.vx = o.vy = 0; N.push(o); ix.set(o.id, o); return o; };
    const cs = carpetasVis(); cs.forEach((f, i) => { const an = i / cs.length * 6.283 - 1.2, R = 60 + cs.length * 26; mete({ id: 'c' + f.id, t: 'c', txt: f.name, col: f.tinta, r: 24, f }, Math.cos(an) * R, Math.sin(an) * R, 1); });
    const tg = new Map(); for (const n of vs) for (const t of tagsDe(n)) tg.set(t, (tg.get(t) || 0) + 1);
    for (const n of vs) { const f = carpeta(n.folder), h = f && ix.get('c' + f.id), l = textoDe(n).length + n.blocks.filter((b) => b.f).length * 120; const o = mete({ id: n.id, t: 'n', n, txt: titulo(n), col: f ? f.tinta : look().texto, r: 5 + Math.min(5, Math.sqrt(l) / 5), fin: terminada(n) }, h ? h.x : 0, h ? h.y : 0, h ? 80 : 150); if (h) L.push([o, h, 92]); }
    for (const [t, nt] of tg) { if (nt < 2) continue; const ns = vs.filter((n) => tagsDe(n).includes(t)).map((n) => ix.get(n.id)), c = ns.reduce((a, o) => [a[0] + o.x / ns.length, a[1] + o.y / ns.length], [0, 0]), o = mete({ id: '#' + t, t: 't', txt: '#' + t, r: 12 }, c[0], c[1], 20); for (const q of ns) L.push([o, q, 84]); }
    for (const n of vs) for (const id of n.links) if (id > n.id && ix.has(id)) L.push([ix.get(n.id), ix.get(id), 78, 1]);
    for (const o of N) o.gr = 0; for (const l of L) { l[0].gr++; l[1].gr++; } Mapa.rep = 1900 * Math.min(1, 7 / Math.sqrt(N.length || 1)); Mapa.N = N; Mapa.L = L; Mapa.a = 1; const e = getComputedStyle(document.documentElement), L1 = look(); Mapa.C = Object.fromEntries([['tinta', '--tinta'], ['agua', '--agua'], ['linea', '--linea'], ['papel', '--papel'], ['marca', '--marca'], ['marcaT', '--marca-t'], ['boli', '--boli'], ['ft', '--ft'], ['fc', '--fc'], ['peso', '--peso']].map(([k, v]) => [k, e.getPropertyValue(v).trim()])); for (const o of N) if (o.col) o.hex = tintaHex(o.col, detras(L1));
    if (Mapa.sel) Mapa.sel = ix.get(Mapa.sel.id) || null; if (!Mapa.sel && $('#mMira')) $('#mMira').innerHTML = '';
  },
  paso() {
    const { N, L } = Mapa, a = Mapa.a, l = N.length;
    for (let i = 0; i < l; i++) { const p = N[i], ep = p.t === 'c' ? 2.6 : 1; for (let j = i + 1; j < l; j++) { const q = N[j], dx = p.x - q.x, dy = p.y - q.y, d2 = dx * dx + dy * dy + 0.01; if (d2 > 160000) continue; const f = Math.min(7, Mapa.rep * ep * (q.t === 'c' ? 2.6 : 1) / d2) * a / Math.sqrt(d2), fx = dx * f, fy = dy * f; p.vx += fx; p.vy += fy; q.vx -= fx; q.vy -= fy; } p.vx -= p.x * 0.0085 * a; p.vy -= p.y * 0.0028 * a; }
    for (const [p, q, L0] of L) { const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, f = (d - L0) / d * 0.07 * a; const a1 = 2.2 / Math.max(2, p.gr), b1 = 2.2 / Math.max(2, q.gr); p.vx += dx * f * a1; p.vy += dy * f * a1; q.vx -= dx * f * b1; q.vy -= dy * f * b1; }
    for (const p of N) { if (p === Mapa.coge) { p.vx = p.vy = 0; continue; } p.vx = clamp(p.vx * 0.82, -30, 30); p.vy = clamp(p.vy * 0.82, -30, 30); p.x += p.vx; p.y += p.vy; } Mapa.a *= 0.986;
  },
  ajusta(suave) {
    const N = Mapa.N; if (!N.length) return; const xs = N.map((n) => n.x), ys = N.map((n) => n.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), r = Mapa.cv.getBoundingClientRect(), al = r.height - 250, z = clamp(Math.min((r.width - 130) / (x1 - x0 || 1), (al - 40) / (y1 - y0 || 1)), 0.25, 1.5), k = suave ? 0.12 : 1;
    Mapa.z += (z - Mapa.z) * k; Mapa.ox += (r.width / 2 - (x0 + x1) / 2 * Mapa.z - Mapa.ox) * k; Mapa.oy += (110 + al / 2 - (y0 + y1) / 2 * Mapa.z - Mapa.oy) * k;
  },
  anda() { if (Mapa.raf) return; if (quieto()) { for (let i = 0; i < 300; i++) Mapa.paso(); Mapa.a = 0; } let pr = Mapa.encaja; if (pr) { for (let i = 0; i < 40; i++) Mapa.paso(); Mapa.ajusta(); }
    const f = () => { Mapa.raf = 0; if (S.tab !== 'mapa' || !Mapa.cv.isConnected) return; if (Mapa.a > 0.02) Mapa.paso(); if (Mapa.encaja) Mapa.ajusta(true); Mapa.dibuja(); if (Mapa.a > 0.02 || Mapa.coge || Mapa.sucio) { Mapa.sucio = false; Mapa.raf = requestAnimationFrame(f); } }; Mapa.raf = requestAnimationFrame(f); },
  pide() { Mapa.sucio = true; Mapa.anda(); },
  dibuja() {
    const cv = Mapa.cv, w = cv.clientWidth, h = cv.clientHeight, d = Math.min(3, devicePixelRatio || 1); if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    const x = cv.getContext('2d'), { z, ox, oy, C, sel } = Mapa, X = (n) => n.x * z + ox, Y = (n) => n.y * z + oy; x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h);
    const vec = sel && new Set([sel, ...Mapa.L.filter((l) => l[0] === sel || l[1] === sel).flatMap((l) => [l[0], l[1]])]);
    for (const [p, q, , u] of Mapa.L) { const on = sel && (p === sel || q === sel); x.strokeStyle = on || u ? C.boli : C.linea; x.lineWidth = on || u ? 1.8 : 1.2; x.globalAlpha = sel && !on ? 0.35 : 1; x.beginPath(); x.moveTo(X(p), Y(p)); x.lineTo(X(q), Y(q)); x.stroke(); }
    if (Mapa.coge && Mapa.sobre) { x.globalAlpha = 1; x.strokeStyle = C.boli; x.setLineDash([4, 5]); x.lineWidth = 2; x.beginPath(); x.arc(X(Mapa.sobre), Y(Mapa.sobre), Mapa.sobre.r + 14, 0, 7); x.stroke(); x.setLineDash([]); }
    for (const n of Mapa.N) if (n.t === 'n') { x.globalAlpha = sel && !vec.has(n) ? 0.25 : 1; const r = n.r * clamp(z, 0.45, 1.3); x.beginPath(); x.arc(X(n), Y(n), r + 2 * Math.min(1, z), 0, 7); x.fillStyle = C.papel; x.fill(); x.beginPath(); x.arc(X(n), Y(n), r, 0, 7); if (n.fin) { x.strokeStyle = n.hex; x.lineWidth = 1.8; x.stroke(); } else { x.fillStyle = n.hex; x.fill(); } }
    const oc = [], cabe = (a) => !oc.some((b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]); x.textAlign = 'center'; x.textBaseline = 'middle';
    for (const n of Mapa.N) if (n.t === 'n') oc.push([X(n) - n.r, Y(n) - n.r, X(n) + n.r, Y(n) + n.r]);
    for (const n of Mapa.N) if (n.t === 'c') { const s = clamp(23 * z, 15, 34); x.font = `${C.peso} ${s}px ${C.ft}`; const tw = x.measureText(n.txt).width / 2; oc.push([X(n) - tw, Y(n) - s * 0.6, X(n) + tw, Y(n) + s * 0.6]); x.globalAlpha = sel && !vec.has(n) ? 0.3 : 1; x.lineWidth = 7; x.strokeStyle = C.papel; x.lineJoin = 'round'; x.strokeText(n.txt, X(n), Y(n)); x.fillStyle = n.hex; x.fillText(n.txt, X(n), Y(n)); }
    const rot = Mapa.N.filter((n) => n.t !== 'c').sort((a, b) => (b === sel) - (a === sel) || (vec ? vec.has(b) - vec.has(a) : 0) || (b.t === 't') - (a.t === 't') || b.r - a.r);
    for (const n of rot) { if (z < 0.42 && n !== sel) continue; const t = n.txt.length > 24 ? n.txt.slice(0, 22).trimEnd() + '…' : n.txt, et = n.t === 't', s = et ? 14 : 13.5; if (X(n) < -20 || X(n) > w + 20 || Y(n) < -20 || Y(n) > h + 20) continue; x.font = `${n === sel ? 600 : 450} ${s}px ${C.fc}`;
      const tw = x.measureText(t).width / 2 + 3, q = n.r + 4, ops = (et ? [[0, 0]] : [[0, q + 10], [0, -q - 10], [q + tw, 0], [-q - tw, 0]]).map(([dx, dy]) => { const cx = dx ? X(n) + dx : clamp(X(n), tw + 4, Math.max(tw + 4, w - tw - 4)); return [cx - tw, Y(n) + dy - 9, cx + tw, Y(n) + dy + 9]; }), b = ops.find((o) => o[0] >= 0 && o[2] <= w && cabe(o)) || (n === sel ? ops[0] : null); if (!b) continue; const px = (b[0] + b[2]) / 2, yy = b[1] + 9; oc.push(b); x.globalAlpha = sel && !vec.has(n) ? 0.25 : 1;
      if (n === sel) { x.fillStyle = C.marca; x.fillRect(b[0] - 2, b[1] - 1, tw * 2 + 4, 20); x.fillStyle = C.marcaT; } else { x.lineWidth = 4; x.strokeStyle = C.papel; x.strokeText(t, px, yy); x.fillStyle = et ? C.boli : C.agua; } x.fillText(t, px, yy); } x.globalAlpha = 1;
  },
  cerca(px, py, menos, rad = 30) { let m = null, md = rad; for (const n of Mapa.N) { if (n === menos) continue; const d = Math.hypot(n.x * Mapa.z + Mapa.ox - px, n.y * Mapa.z + Mapa.oy - py) - (n.t === 'c' ? 14 : 0); if (d < md) { md = d; m = n; } } return m; },
  gestos() {
    const cv = Mapa.cv, d = new Map(); let p0 = null, mov = false;
    cv.addEventListener('pointerdown', (e) => { try { cv.setPointerCapture(e.pointerId); } catch (x) {} const r = cv.getBoundingClientRect(); d.set(e.pointerId, [e.clientX - r.left, e.clientY - r.top]); const v = [...d.values()]; mov = false; p0 = { v: v.map((q) => [...q]), z: Mapa.z, ox: Mapa.ox, oy: Mapa.oy, n: v.length === 1 ? Mapa.cerca(v[0][0], v[0][1]) : null }; if (v.length > 1) { Mapa.coge = null; Mapa.sobre = null; } });
    cv.addEventListener('pointermove', (e) => { if (!d.has(e.pointerId)) return; const r = cv.getBoundingClientRect(); d.set(e.pointerId, [e.clientX - r.left, e.clientY - r.top]); const v = [...d.values()], o = p0.v; if (!mov && Math.hypot(v[0][0] - o[0][0], v[0][1] - o[0][1]) < 7 && v.length === 1) return; mov = true; Mapa.encaja = false;
      if (v.length > 1 && o.length > 1) { const k = Math.hypot(v[0][0] - v[1][0], v[0][1] - v[1][1]) / Math.max(1, Math.hypot(o[0][0] - o[1][0], o[0][1] - o[1][1])), z = clamp(p0.z * k, 0.2, 4), q = z / p0.z, m0 = [(o[0][0] + o[1][0]) / 2, (o[0][1] + o[1][1]) / 2], m = [(v[0][0] + v[1][0]) / 2, (v[0][1] + v[1][1]) / 2]; Mapa.z = z; Mapa.ox = m[0] - (m0[0] - p0.ox) * q; Mapa.oy = m[1] - (m0[1] - p0.oy) * q; }
      else if (p0.n) { const n = Mapa.coge = p0.n; n.x = (v[0][0] - Mapa.ox) / Mapa.z; n.y = (v[0][1] - Mapa.oy) / Mapa.z; Mapa.a = Math.max(Mapa.a, 0.25); const s = n.t === 'n' ? Mapa.cerca(v[0][0], v[0][1], n, 24) : null; Mapa.sobre = s && s.t !== 't' ? s : null; }
      else { Mapa.ox = p0.ox + v[0][0] - o[0][0]; Mapa.oy = p0.oy + v[0][1] - o[0][1]; } Mapa.pide(); });
    const fin = (e) => { if (!d.delete(e.pointerId)) return; if (d.size) { p0 = { v: [...d.values()].map((q) => [...q]), z: Mapa.z, ox: Mapa.ox, oy: Mapa.oy, n: null }; return; } const c = Mapa.coge, s = Mapa.sobre; Mapa.coge = Mapa.sobre = null;
      if (c && s && e.type === 'pointerup') { if (s.t === 'c') { const a = c.n.folder; meteEn(c.n, s.f.id); if (a !== s.f.id) aviso(`Movida a ${s.f.name}`, 'Deshacer', () => { c.n.folder = a; guarda(c.n, true); repinta(); }); } else une(c.n, s.n); Mapa.datos(); Mapa.a = 0.5; }
      else if (!mov && p0 && e.type === 'pointerup') Mapa.elige(p0.n); Mapa.pide(); };
    cv.addEventListener('pointerup', fin); cv.addEventListener('pointercancel', fin);
    cv.addEventListener('wheel', (e) => { e.preventDefault(); Mapa.encaja = false; const r = cv.getBoundingClientRect(), z = clamp(Mapa.z * Math.exp(-e.deltaY / 300), 0.2, 4), q = z / Mapa.z, mx = e.clientX - r.left, my = e.clientY - r.top; Mapa.ox = mx - (mx - Mapa.ox) * q; Mapa.oy = my - (my - Mapa.oy) * q; Mapa.z = z; Mapa.pide(); }, { passive: false });
  },
  elige(n) {
    if (n && n === Mapa.sel) { if (n.t === 'n') return abreNota(n.n); if (n.t === 'c') return abreCarpeta(n.f.id); } Mapa.sel = n; const m = $('#mMira'); if (!n) { m.innerHTML = ''; return; }
    if (n.t === 'n') { m.innerHTML = `<div class="mira">${fila(n.n, { lista: 1 })}</div>`; pintaImgs(m); } else { const c = Mapa.L.filter((l) => l[0] === n || l[1] === n).length; m.innerHTML = `<div class="mira"><button class="fila" ${n.t === 'c' ? `data-act="carpeta" data-id="${n.f.id}"` : `data-act="buscaTag" data-t="${esc(n.txt)}"`}><div class="c"><div class="t">${esc(n.txt)}</div><div class="m"><span>${plural(c, 'nota', 'notas')}</span></div></div></button></div>`; }
  },
};
ACT.mapaAj = () => { Mapa.encaja = true; Mapa.sel = null; $('#mMira').innerHTML = ''; Mapa.a = Math.max(Mapa.a, 0.3); Mapa.pide(); };
