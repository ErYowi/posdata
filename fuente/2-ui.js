/* ---------- Toques: data-act="nombre" ---------- */
const ACT = {}; let ultLargo = 0;
document.addEventListener('click', (e) => { const b = e.target.closest('[data-act]'); if (!b) return; if (Date.now() - ultLargo < 350) { e.preventDefault(); return; } const f = ACT[b.dataset.act]; if (f) f(b, e); });
document.addEventListener('mousedown', (e) => { if (e.target.closest('.herr')) e.preventDefault(); }); // no cerrar el teclado
{ let t = 0, x = 0, y = 0, hecho = false; const quita = () => { clearTimeout(t); t = 0; }; // mantener pulsado
  document.addEventListener('pointerdown', (e) => { hecho = false; const b = e.target.closest('[data-largo]'); if (!b) return; x = e.clientX; y = e.clientY; quita(); t = setTimeout(() => { t = 0; hecho = true; const f = ACT[b.dataset.largo]; if (f) f(b, e); }, 480); });
  document.addEventListener('pointermove', (e) => { if (t && Math.hypot(e.clientX - x, e.clientY - y) > 8) quita(); });
  for (const ev of ['pointerup', 'pointercancel']) document.addEventListener(ev, () => { quita(); if (hecho) { ultLargo = Date.now(); hecho = false; } }, true);
  document.addEventListener('scroll', quita, true); document.addEventListener('contextmenu', (e) => { if (!e.target.closest('input,textarea,a')) e.preventDefault(); }); }
function mide() { // el teclado del iPhone
  const v = window.visualViewport, R = document.documentElement; if (!v) return; const abre = innerHeight - v.height > 120, kb = Math.max(0, Math.round(innerHeight - v.height - v.offsetTop));
  R.style.setProperty('--vh', Math.round(v.height) + 'px'); R.style.setProperty('--vt', Math.round(v.offsetTop) + 'px'); R.style.setProperty('--kb', (abre ? kb : 0) + 'px'); document.body.classList.toggle('teclado', abre);
}
if (window.visualViewport) { visualViewport.addEventListener('resize', mide); visualViewport.addEventListener('scroll', mide); } addEventListener('resize', mide);

let avT = 0, avFn = null;
function aviso(txt, boton, fn) { const a = $('#aviso'); if (!a) return; a.innerHTML = `<span>${esc(txt)}</span>${boton ? `<button data-act="avisoB">${esc(boton)}</button>` : ''}`; avFn = fn; a.classList.add('on'); clearTimeout(avT); avT = setTimeout(() => a.classList.remove('on'), boton ? 5000 : 2800); }
ACT.avisoB = () => { $('#aviso').classList.remove('on'); const f = avFn; avFn = null; if (f) f(); };

/* ---------- Colores ---------- */
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), aHex = (c) => '#' + c.map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
const mez = (a, b, t) => { const x = rgb(a), y = rgb(b); return aHex(x.map((v, i) => v + (y[i] - v) * t)); };
const luz = (h) => { const c = rgb(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const contraste = (a, b) => { const x = luz(a), y = luz(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const oscuro = () => AJ.modo === 'oscuro' || (AJ.modo === 'auto' && matchMedia('(prefers-color-scheme:dark)').matches);
const peor = (c, fs) => Math.min(...fs.map((f) => contraste(c, f)));
function legible(c, min, fs) { fs = fs || FON.card; const a = peor('#FFFFFF', fs) > peor('#000000', fs) ? '#FFFFFF' : '#000000'; for (let t = 0; t < 1; t += 0.05) { const m = mez(c, a, t); if (peor(m, fs) >= min) return m; } return a; }
const mejor = (fs) => (peor('#FFFFFF', fs) >= peor('#111114', fs) ? '#FFFFFF' : '#111114');
const alfa = (h, a) => `rgba(${rgb(h).join(',')},${a})`;
const tintaHex = (t) => (HEX.test(t) ? t : (TINTAS.find((q) => q[0] === t) || TINTAS[0])[2]);
const colorDe = (t, fs) => `--c:${legible(tintaHex(t), 3, fs)}`;
// Mezcla en OKLab: del azul al rojo se pasa por morado, no por gris
const okl = (h) => { const [r, g, b] = rgb(h).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }), l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0515 * b), m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b), s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.6300 * b); return [0.2105 * l + 0.7936 * m - 0.0041 * s, 1.978 * l - 2.4286 * m + 0.4506 * s, 0.0259 * l + 0.7828 * m - 0.8087 * s]; };
const deOkl = ([L, a, b]) => { const l = (L + 0.3963 * a + 0.2158 * b) ** 3, m = (L - 0.1056 * a - 0.0639 * b) ** 3, s = (L - 0.0895 * a - 1.2915 * b) ** 3; return aHex([4.0767 * l - 3.3077 * m + 0.2310 * s, -1.2685 * l + 2.6098 * m - 0.3413 * s, -0.0042 * l - 0.7034 * m + 1.7076 * s].map((v) => 255 * (v <= 0.0031308 ? 12.92 * Math.max(0, v) : 1.055 * v ** (1 / 2.4) - 0.055))); };
function pasos(cs, n = 9) { if (cs.length < 2) return [cs[0]]; const ks = cs.map(okl); return Array.from({ length: n }, (_, i) => { const x = i / (n - 1) * (ks.length - 1), j = Math.min(ks.length - 2, Math.floor(x)), t = x - j; return t === 0 ? cs[j] : t === 1 ? cs[j + 1] : deOkl(ks[j].map((v, q) => v + (ks[j + 1][q] - v) * t)); }); }

/* ---------- Fondos ---------- */
const FORMAS = { v: 'Vertical', d: 'Diagonal', r: 'Círculo', m: 'Manchas' };
const DIFS = [['Azul y rojo', ['#1E4BFF', '#E5254B']], ['Neón', ['#FF2FB9', '#5B2BFF', '#14B8F0'], 'm'], ['Atardecer', ['#2B1B6B', '#D93A7C', '#FF9A3C']], ['Aurora', ['#0B1E4D', '#0C8C93', '#6FE8A8']], ['Océano', ['#03256C', '#1FA5D9']], ['Fuego', ['#E3262E', '#FFB52E']], ['Uva', ['#4B1D95', '#C65BF5']], ['Galaxia', ['#12072B', '#6A1FB0', '#FF5FA2'], 'm'], ['Algodón', ['#FFC1E3', '#B9C9FF', '#BDF3FF'], 'm'], ['Caramelo', ['#FF8FC7', '#FFC46B'], 'd'], ['Sirena', ['#1BC8C8', '#8E5BFF'], 'd'], ['Tropical', ['#00B8A9', '#F8E16C', '#FF7B6B']], ['Menta', ['#C6F7E2', '#4FC9B0']], ['Limón', ['#F7F06B', '#7BD66A'], 'd'], ['Melocotón', ['#FFE0CC', '#FF9A8B']], ['Cielo', ['#6DBBFF', '#EAF6FF']], ['Rosa palo', ['#FBE3E9', '#DE92AC'], 'r'], ['Hielo', ['#F1F9FF', '#9CC9F5'], 'd'], ['Bosque', ['#0D3B2E', '#5FAF55']], ['Lava', ['#1A0508', '#C4221C', '#FF9A3C']], ['Medianoche', ['#050714', '#28337E']], ['Tormenta', ['#1F2937', '#7C8CA3'], 'd'], ['Café', ['#2B1A12', '#B07A4B']], ['Carbón', ['#0F0F11', '#4B4B52'], 'r'], ['Arcoíris', ['#FF5A5A', '#FFB52E', '#3CCB6C', '#2F9BFF', '#9B4DFF'], 'd']];
const LISOS = ['#FFFFFF', '#F6E7C8', '#FFE66D', '#FFC24B', '#FF9A4D', '#FF6B5E', '#E5383B', '#A3162E', '#FFB3CF', '#F2569B', '#B0278F', '#C9B6FF', '#8A4FE0', '#4B1D95', '#A9D3FF', '#2F6BFF', '#17338F', '#7FE3E0', '#0E9AA7', '#0B4F5C', '#A8E6A1', '#22A35A', '#0F5132', '#8D6748', '#4A3222', '#C9CCD6', '#73737D', '#2A2A30'];
const hayFondo = () => AJ.fondo.t !== 'no' && !(AJ.fondo.t === 'foto' && !AJ.fondoF);
const FON = { card: ['#FFFFFF'], nota: ['#FFFFFF'], fondo: ['#F2F2F7'], cs: [] }; // colores que quedan detrás del texto en cada sitio
function aplica() {
  const R = document.documentElement, o = oscuro(), B = o ? { p: '#000000', h: '#1C1C1E', n: '#000000', t: '#F5F5F7', a: '#9A9AA2' } : { p: '#F2F2F7', h: '#FFFFFF', n: '#FFFFFF', t: '#111114', a: '#6A6A72' }, hay = hayFondo(), color = hay && AJ.fondo.t !== 'foto', V = {};
  let cs = color ? (AJ.fondo.t === 'liso' ? [AJ.fondo.c[0]] : AJ.fondo.c) : [B.p], F = pasos(cs), tf = color ? mejor(F) : B.t;
  if (color) { const hacia = tf === '#FFFFFF' ? '#000000' : '#FFFFFF'; for (let i = 0; i < 9 && peor(tf, F) < 4; i++) { cs = cs.map((c) => mez(c, hacia, 0.08)); F = pasos(cs); } } // se oscurece o aclara lo justo para que se lea
  FON.cs = cs; FON.fondo = F; FON.nota = color ? F.map((c) => mez(c, B.n, o ? 0.7 : 0.76)) : [B.n]; FON.csN = cs.map((c) => mez(c, B.n, o ? 0.7 : 0.76)); const Tj = AJ.tarj, med = F[Math.floor(F.length / 2)], claroT = tf === '#FFFFFF' || (!color && o);
  let hb, tt; if (HEX.test(Tj)) { FON.card = [Tj]; hb = Tj; tt = mejor([Tj]); } else if (Tj === 'cristal') { const v = claroT ? '#000000' : '#FFFFFF', q = claroT ? (color ? 0.26 : 0.4) : 0.46; FON.card = !color && o ? [B.h] : F.map((c) => mez(c, v, q)); hb = !color && o ? alfa('#FFFFFF', 0.1) : alfa(v, q); tt = tf; } else { FON.card = color ? F.map((c) => mez(B.h, c, 0.1)) : [B.h]; hb = hay ? alfa(B.h, 0.9) : B.h; tt = B.t; }
  const lin = (t, a) => alfa(t, a); Object.assign(V, { '--papel': B.p, '--hoja': B.h, '--nota': B.n, '--mt': B.t, '--ma': B.a, '--mb': legible(AJ.tinta, 3.4, [o ? '#2C2C2E' : '#F2F2F7']), '--tf': tf, '--af': color ? legible(mez(tf, med, 0.16), 4, F) : hay ? mez(B.t, B.p, 0.2) : B.a, '--bf': legible(AJ.tinta, 3.2, F), '--hb': hb, '--mov': HEX.test(Tj) ? Tj : FON.card[Math.floor(FON.card.length / 2)], '--tt': tt, '--ta': legible(mez(tt, FON.card[0], 0.34), 4.5, FON.card), '--tb': legible(AJ.tinta, 3.4, FON.card), '--tl': lin(tt, 0.15), '--tr': legible('#D92D2B', 4, FON.card), '--na': color ? legible(B.a, 4.5, FON.nota) : hay ? mez(B.t, B.n, 0.25) : B.a, '--nb': legible(AJ.tinta, 3.4, FON.nota), '--cb': color ? F[0] : B.p, '--cn': FON.nota[0], '--lleno': AJ.tinta, '--sobre': contraste('#FFFFFF', AJ.tinta) >= 3 ? '#FFFFFF' : '#1B1300', '--k': AJ.k, '--tapa': AJ.velo });
  for (const k in V) R.style.setProperty(k, V[k]); R.dataset.modo = o ? 'oscuro' : 'claro'; R.dataset.tarj = HEX.test(Tj) ? 'color' : Tj; document.body.classList.toggle('confondo', hay); $('meta[name=theme-color]').content = F[0]; R.style.background = F[0]; try { localStorage.setItem('posdata-fondo', o ? '#000000' : '#F2F2F7'); } catch (e) {}
  for (const el of [$('#raiz'), ...capas.map((c) => c.el)]) if (el) ponFondo(el);
}
function cssFondo(cs, f) { const P = pasos(cs, 5 + 4 * (cs.length - 1)); return cs.length < 2 ? cs[0] : f === 'r' ? `radial-gradient(circle at 50% 30%,${P.join(',')})` : f === 'm' ? cs[0] : `linear-gradient(${f === 'd' ? 145 : 180}deg,${P.join(',')})`; }
const MAN = [[78, 12, 62], [12, 52, 66], [82, 88, 70], [22, 100, 58]];
const manchas = (cs) => MAN.map(([x, y, r], i) => { const c = cs[(i + 1) % cs.length]; return `radial-gradient(circle at ${x}% ${y}%,${c},${alfa(c, 0)} ${r}%)`; }).join(',');
function ponFondo(el) {
  let f = [...el.children].find((x) => x.classList.contains('fondo')); if (!hayFondo()) { if (f) f.remove(); return; } if (!f) { f = document.createElement('div'); f.className = 'fondo'; el.prepend(f); }
  const nota = el.classList.contains('nota'), F = AJ.fondo, cs = nota ? FON.csN : FON.cs, mv = F.mov && F.t === 'dif' && !quieto(), firma = F.t === 'foto' ? AJ.fondoF : [cs, F.f, mv].join(); if (f.dataset.id === firma) return; f.dataset.id = firma;
  if (F.t === 'foto') { f.innerHTML = ''; f.style.background = ''; urlDe(AJ.fondoF).then((u) => { if (f.dataset.id === firma && u) f.innerHTML = `<img alt="" src="${u}"><i></i>`; }).catch(() => {}); return; }
  f.style.background = cs[0]; const t = -(performance.now() / 1000); f.innerHTML = F.t === 'liso' ? '' : F.f === 'm' ? MAN.map(([x, y, r], i) => { const c = cs[(i + 1) % cs.length]; return `<b class="${mv ? 'mv' + (i % 3) : ''}" style="background:radial-gradient(circle at ${x}% ${y}%,${c},${alfa(c, 0)} ${r}%);animation-delay:${t}s"></b>`; }).join('') : `<b class="${mv ? 'mv3' : ''}" style="background:${cssFondo(cs, F.f)};animation-delay:${t}s"></b>`;
}
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', () => { aplica(); repinta(); });

/* ---------- Hojas ---------- */
let hoja = null; const CV = 'cubic-bezier(.22,.8,.24,1)';
function abreHoja(html, al = {}) {
  cierraHoja(true); if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); cierraDesl();
  const v = document.createElement('div'), s = document.createElement('div'); v.className = 'velo'; s.className = 'sube'; s.setAttribute('role', 'dialog'); s.innerHTML = html; $('#app').append(v, s); hoja = { v, s, al }; v.addEventListener('click', () => { if (Date.now() - ultLargo > 400) cierraHoja(); });
  if (!quieto()) { s.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 340, easing: CV }); v.animate([{ opacity: 0 }, { opacity: 1 }], 200); }
  let y0 = 0, dy = 0, coge = false;
  s.addEventListener('touchstart', (e) => { coge = s.scrollTop <= 0 && !e.target.closest('input[type=range]'); y0 = e.touches[0].clientY; dy = 0; }, { passive: true });
  s.addEventListener('touchmove', (e) => { if (!coge) return; dy = e.touches[0].clientY - y0; if (dy > 0) { s.style.transform = `translateY(${dy}px)`; if (e.cancelable) e.preventDefault(); } else if (dy < -4) coge = false; }, { passive: false });
  s.addEventListener('touchend', () => { if (dy > 90) cierraHoja(); else if (dy > 0) { s.animate([{ transform: s.style.transform }, { transform: 'none' }], { duration: 200, easing: CV }); s.style.transform = ''; } dy = 0; }); pintaImgs(s); return s;
}
function cierraHoja(ya) {
  if (!hoja) return; const { v, s, al } = hoja; hoja = null; if (s.contains(document.activeElement)) document.activeElement.blur(); if (al.cierra) al.cierra(); s.style.pointerEvents = v.style.pointerEvents = 'none'; if (ya || quieto()) { v.remove(); s.remove(); return; }
  v.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 190, fill: 'forwards' }); s.animate([{ transform: s.style.transform || 'none' }, { transform: 'translateY(100%)' }], { duration: 220, easing: 'ease-in', fill: 'forwards' }); setTimeout(() => { v.remove(); s.remove(); }, 225);
}
ACT.cierraHoja = () => cierraHoja();
function pregunta(t, txt, si, fn, rojo) { abreHoja(`<h3>${esc(t)}</h3><p>${esc(txt)}</p><button class="lleno ${rojo ? 'r' : ''}" data-act="preSi">${esc(si)}</button><button class="nor" data-act="cierraHoja">Cancelar</button>`); ACT.preSi = () => { cierraHoja(); fn(); }; }
const op = (act, ico, txt, v = '', cl = '', da = '') => `<button class="op ${cl}" data-act="${act}" ${da}>${ico ? ICO[ico] : ''}<span>${txt}</span>${v ? `<span class="v">${v}</span>` : ''}</button>`;

/* ---------- Pantallas apiladas ---------- */
const capas = [], debajo = () => (capas.length > 1 ? capas[capas.length - 2].el : $('#raiz'));
function abreCapa(clase, html, o = {}) {
  $('#aviso').classList.remove('on'); cierraDesl(); const el = document.createElement('div'); el.className = 'capa ' + clase; el.innerHTML = html; $('#app').append(el); const c = { el, ...o }; capas.push(c); ponFondo(el);
  if (!quieto() && !o.ya) { el.animate([{ transform: 'translateX(100%)' }, { transform: 'none' }], { duration: 380, easing: CV }); debajo().animate([{ transform: 'none' }, { transform: 'translateX(-28%)' }], { duration: 380, easing: CV }); }
  const s = $('.scr', el); if (s) s.addEventListener('scroll', () => el.classList.toggle('baja', s.scrollTop > (o.tope || 34)), { passive: true }); el.addEventListener('touchstart', bordeIni, { passive: true }); return c;
}
function cierraCapa(c = capas[capas.length - 1], ya) {
  if (!c || c.cerrada) return; c.cerrada = true; const ab = debajo(), i = capas.indexOf(c); if (i >= 0) capas.splice(i, 1); if (c.el.contains(document.activeElement)) document.activeElement.blur(); if (c.cierra) c.cierra(); repinta(); c.el.style.pointerEvents = 'none'; if (ya || quieto()) { c.el.remove(); return; }
  const x = parseFloat((c.el.style.transform.match(/translateX\((.+?)px/) || [])[1] || 0), k = 1 - x / innerWidth; c.el.animate([{ transform: `translateX(${x}px)` }, { transform: 'translateX(100%)' }], { duration: 300, easing: CV, fill: 'forwards' }); if (ab) { ab.style.transform = ''; ab.animate([{ transform: `translateX(${-28 * k}%)` }, { transform: 'none' }], { duration: 300, easing: CV }); } setTimeout(() => c.el.remove(), 305);
}
ACT.atras = () => cierraCapa();
function bordeIni(e) { // volver arrastrando desde el borde
  const x0 = e.touches[0].clientX, c = capas[capas.length - 1]; if (x0 > 24 || !c || !c.el.contains(e.target) || e.touches.length > 1) return; const y0 = e.touches[0].clientY, el = c.el, ab = debajo(); let dx = 0, va = null;
  const mueve = (m) => { const a = m.touches[0].clientX - x0, b = m.touches[0].clientY - y0; if (va === null && Math.hypot(a, b) > 8) va = Math.abs(a) > Math.abs(b); if (va) { dx = Math.max(0, a); el.style.transform = `translateX(${dx}px)`; if (ab) ab.style.transform = `translateX(${-28 * (1 - dx / innerWidth)}%)`; if (m.cancelable) m.preventDefault(); } };
  const fin = () => { document.removeEventListener('touchmove', mueve); document.removeEventListener('touchend', fin); document.removeEventListener('touchcancel', fin); if (!va) return; if (dx > innerWidth * 0.3) cierraCapa(c); else { el.animate([{ transform: el.style.transform }, { transform: 'none' }], { duration: 200, easing: CV }); el.style.transform = ''; if (ab) ab.style.transform = ''; } };
  document.addEventListener('touchmove', mueve, { passive: false }); document.addEventListener('touchend', fin); document.addEventListener('touchcancel', fin);
}
document.addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (hoja) cierraHoja(); else { const b = $('.lienzo [data-act=dibX],.visor [data-act=visX]'); if (b) b.click(); else if (capas.length) cierraCapa(); } });
function repinta() { pintaRaiz(); for (const c of capas) if (c.pinta) c.pinta(); }

/* ---------- Deslizar una nota: fijar, mover o eliminar ---------- */
let abierta = null;
function cierraDesl() { if (!abierta) return; const d = abierta, f = $('.fila', d); abierta = null; f.style.transition = 'transform .22s ' + CV; f.style.transform = ''; setTimeout(() => { if (abierta !== d) { d.classList.remove('mov'); f.style.transition = ''; } }, 230); }
document.addEventListener('touchstart', (e) => {
  if (abierta && !abierta.contains(e.target)) { cierraDesl(); } const d = e.target.closest('.desl'); if (!d || e.touches.length > 1 || e.touches[0].clientX < 24 || e.target.closest('.acc')) return; const f = $('.fila', d), x0 = e.touches[0].clientX, y0 = e.touches[0].clientY, ini = abierta === d ? parseFloat(f.dataset.x || 0) : 0; let va = null, x = ini;
  const mueve = (m) => { const a = m.touches[0].clientX - x0, b = m.touches[0].clientY - y0; if (va === null && Math.hypot(a, b) > 9) { va = Math.abs(a) > Math.abs(b) * 1.3; if (va) { d.classList.add('mov'); f.style.transition = ''; } } if (!va) return; if (m.cancelable) m.preventDefault(); x = clamp(ini + a, -innerWidth * 0.72, 130); f.style.transform = `translateX(${x}px)`; };
  const fin = () => {
    document.removeEventListener('touchmove', mueve); document.removeEventListener('touchend', fin); document.removeEventListener('touchcancel', fin); if (!va) { if (ini) { ultLargo = Date.now(); cierraDesl(); } return; } ultLargo = Date.now(); const n = S.notes.get(d.dataset.id); f.style.transition = 'transform .22s ' + CV;
    if (x < -innerWidth * 0.55 && n) { f.style.transform = 'translateX(-100%)'; setTimeout(() => tira(n), 170); return; } if (x < -60) { f.dataset.x = -148; f.style.transform = 'translateX(-148px)'; abierta = d; } else if (x > 66 && n) { abierta = d; cierraDesl(); setTimeout(() => fijar(n), 180); } else { abierta = d; cierraDesl(); }
  };
  document.addEventListener('touchmove', mueve, { passive: false }); document.addEventListener('touchend', fin); document.addEventListener('touchcancel', fin);
}, { passive: true });
ACT.dMueve = (b) => { const n = S.notes.get(b.dataset.id); cierraDesl(); eligeCarpeta(n); };
ACT.dTira = (b) => { const n = S.notes.get(b.dataset.id); abierta = null; tira(n); };
function fijar(n) { n.pin = !n.pin; guarda(n, true); if (Ed.n === n && Ed.c) Ed.pinta(); repinta(); aviso(n.pin ? 'Fijada arriba' : 'Ya no está fijada'); }
function tira(n) { abierta = null; n.trashed = Date.now(); guarda(n, true); repinta(); aviso('Nota eliminada', 'Deshacer', () => { n.trashed = 0; guarda(n, true); repinta(); }); }
function ponHecha(n, v) { const k = kindDe(n); if (k.st) n.data.st = v ? k.fin[0] : 0; n.done = v; toca(n); }

/* ---------- Pantalla de carpetas ---------- */
function pintaRaiz() {
  const r = $('#raiz .scr'); if (!r) return; const vs = visibles(), cs = carpetasVis(), n0 = vs.filter((n) => !n.folder).length, pap = enPapelera().length, fl = ICO.sig.replace('<svg', '<svg class="fl"'), cd = ICO.cand.replace('<svg', '<svg class="cd"');
  r.innerHTML = `<h1 data-largo="pinAbrir">Carpetas</h1><div class="grupo"><button class="carp" data-act="lista" data-id="todas">${ICO.todas}<span>Todas las notas</span><em>${vs.length}</em>${fl}</button>${cs.length && n0 ? `<button class="carp" data-act="lista" data-id="">${ICO.arch}<span>Sin carpeta</span><em>${n0}</em>${fl}</button>` : ''}</div>
  ${cs.length ? `<h2>Mis carpetas</h2><div class="grupo">${cs.map((f) => `<button class="carp" style="${colorDe(f.tinta)}" data-act="lista" data-largo="editaCarp" data-id="${f.id}">${ICO.carp}<span>${esc(f.name)}</span>${f.secret ? cd : ''}<em>${vs.filter((n) => n.folder === f.id).length}</em>${fl}</button>`).join('')}</div>` : ''}
  ${pap ? `<div class="grupo" style="margin-top:22px"><button class="carp" style="--c:var(--agua)" data-act="papelera">${ICO.tira}<span>Eliminadas</span><em>${pap}</em>${fl}</button></div>` : ''}
  ${S.libre ? `<button class="nor" data-act="ocultar" style="margin-top:14px;color:var(--boli)">Cerrar las carpetas secretas</button>` : ''}`;
}

/* ---------- Lista de notas ---------- */
const hora = (t) => { const d = difDias(t); if (d <= 0) return new Date(t).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }); if (d === 1) return 'Ayer'; if (d < 7) { const s = new Date(t).toLocaleDateString('es-ES', { weekday: 'long' }); return s[0].toUpperCase() + s.slice(1); } return new Date(t).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: '2-digit' }); };
function fila(n, o = {}) {
  const f = carpeta(n.folder), m = mediaDe(n), foto = n.cover || (m && m.f), k = kindDe(n), fin = terminada(n);
  const cont = `<div class="c"><div class="t">${o.t || esc(titulo(n))}</div><div class="s"><b>${hora(o.papelera ? n.trashed : n.updated)}</b>${o.s !== undefined ? o.s : esc([k.st ? k.st[n.data.st || 0] + (n.data.nota ? `, ${n.data.nota} de 5` : '') : '', resumen(n)].filter((x, i) => x && !(i && k.st && x === 'Sin más texto')).join('. '))}</div>${o.carp && f ? `<div class="d" style="${colorDe(f.tinta)}">${ICO.carp}${esc(f.name)}</div>` : ''}</div>${foto ? `<img class="f ${n.cover ? 'p' : ''}" alt="" data-f="${foto}" data-m="1">` : ''}`;
  if (o.suelta) return `<button class="fila" data-act="${o.act || 'abre'}" data-id="${n.id}">${cont}</button>`;
  return `<div class="desl" data-id="${n.id}"><div class="acc iz"><button style="background:var(--lleno);color:var(--sobre);width:130px;justify-items:start;padding-left:24px" tabindex="-1" aria-hidden="true">${ICO.fija}</button></div><div class="acc de"><button style="background:#5B6CFF" data-act="dMueve" data-id="${n.id}" aria-label="Mover" tabindex="-1">${ICO.carp}</button><button style="background:#E5383B" data-act="dTira" data-id="${n.id}" aria-label="Eliminar" tabindex="-1">${ICO.tira}</button></div><button class="fila ${fin ? 'hecha' : ''}" data-act="abre" data-largo="menuNota" data-id="${n.id}">${cont}</button></div>`;
}
function tesela(n, tres) {
  const m = mediaDe(n), foto = n.cover || (m && m.f), k = kindDe(n), f = carpeta(n.folder), tx = n.blocks.filter((b) => b.text).map((b) => (b.t === 'todo' ? (b.done ? '✓ ' : '○ ') : '') + b.text).join('\n').slice(0, 220);
  return `<button class="te ${terminada(n) ? 'hecha' : ''}" style="--c:${tintaHex(f ? f.tinta : 'negro')}" data-act="abre" data-largo="menuNota" data-id="${n.id}"><span class="v ${foto ? '' : 'li'}">${foto ? `<img alt="" data-f="${foto}" data-m="1">` : `<b>${esc(titulo(n).slice(0, 70))}</b>${tres ? '' : `<p>${esc(n.title ? tx : tx.split('\n').slice(1).join('\n'))}</p>`}`}</span><small>${esc(titulo(n))}</small><small>${k.st ? k.st[n.data.st || 0] : hora(n.updated)}</small></button>`;
}
const porFecha = (a, b) => b.updated - a.updated;
const POR = { edit: ['Última edición', (a, b) => b.updated - a.updated], crea: ['Fecha de creación', (a, b) => b.created - a.created], az: ['Título', (a, b) => titulo(a).localeCompare(titulo(b), 'es')] };
function grupos(ns) {
  const fj = ns.filter((n) => n.pin), re = ns.filter((n) => !n.pin), g = fj.length ? [['Fijadas', fj]] : []; if (AJ.por === 'az') { if (re.length) g.push([fj.length ? 'Notas' : '', re]); return g; }
  for (const n of re) { const t = AJ.por === 'crea' ? n.created : n.updated, d = difDias(t), x = new Date(t), mes = x.toLocaleDateString('es-ES', { month: 'long' }), nom = d <= 0 ? 'Hoy' : d === 1 ? 'Ayer' : d < 8 ? 'Últimos 7 días' : d < 31 ? 'Últimos 30 días' : x.getFullYear() === new Date().getFullYear() ? mes[0].toUpperCase() + mes.slice(1) : String(x.getFullYear()), u = g[g.length - 1]; if (u && u[0] === nom) u[1].push(n); else g.push([nom, [n]]); } return g;
}
ACT.lista = (b) => abreLista(b.dataset.id === '' ? null : b.dataset.id);
function abreLista(id, ya) {
  const todas = id === 'todas', c = abreCapa('lista', `<div class="scr"><h1></h1><div id="cu"></div></div><header class="cab"></header><div class="aba"><label class="bus">${ICO.busca}<input placeholder="Buscar" autocomplete="off" autocorrect="off" enterkeyhint="search" aria-label="Buscar"><button hidden aria-label="Borrar búsqueda">${ICO.x}</button></label><button class="bt ll nuevo" data-act="nueva" aria-label="Nota nueva">${ICO.escribe}</button></div>`, { lista: id, ya }); let st = 'todas'; const inp = $('.bus input', c.el), bx = $('.bus button', c.el), cu = $('#cu', c.el); cu.removeAttribute('id'); cu.className = 'cu';
  c.pinta = () => {
    const f = !todas && id ? carpeta(id) : null; if (!todas && id && (!f || (f.secret && !S.libre))) return; const nom = todas ? 'Todas las notas' : f ? f.name : 'Sin carpeta', q = inp.value.trim();
    $('h1', c.el).textContent = nom; $('.cab', c.el).innerHTML = `<button class="bt" data-act="atras" aria-label="Carpetas">${ICO.atras}</button><div class="tt">${esc(nom)}</div><button class="bt" aria-label="Opciones">${ICO.puntos}</button>`; $('.cab .bt:last-child', c.el).onclick = () => menuLista(c, f); bx.hidden = !q;
    const base = visibles().filter((n) => todas || (n.folder || null) === id), k = f && KINDS[f.kind] && KINDS[f.kind].st ? KINDS[f.kind] : null; $('h1', c.el).hidden = !!q;
    if (q) { const ps = norm(q).split(/\s+/).filter(Boolean), rs = buscaNotas(q, base); cu.innerHTML = rs.length ? `<h2>${plural(rs.length, 'resultado', 'resultados')}</h2><div class="grupo">${rs.slice(0, 80).map((n) => { const tx = textoDe(n).replace(/\s+/g, ' '), nt = norm(tx), p = ps.map((w) => nt.indexOf(w)).filter((i) => i >= 0).sort((a, b) => a - b)[0]; return fila(n, { carp: todas, t: marcaTxt(titulo(n), ps), s: marcaTxt(p > 24 ? '…' + tx.slice(p - 14, p + 80) : resumen(n), ps) }); }).join('')}</div>` : `<div class="vacio">${ICO.busca}No hay nada con «${esc(q)}»</div>`; pintaImgs(cu); return; }
    let ns = base.filter((n) => st === 'todas' || (n.kind === f.kind && (n.data.st || 0) === +st)).sort(POR[AJ.por][1]); const vista = f ? f.vista || (k ? 'rejilla' : AJ.vista) : AJ.vista; if (k) ns.sort((a, b) => terminada(a) - terminada(b));
    cu.innerHTML = `${k && base.length ? `<div class="seg"><button data-st="todas" class="${st === 'todas' ? 'on' : ''}">Todas</button>${k.st.map((s, i) => `<button data-st="${i}" class="${st === String(i) ? 'on' : ''}">${s}</button>`).join('')}</div>` : ''}${todas ? htmlRescate() : ''}` + (!ns.length ? `<div class="vacio">${ICO.todas}${base.length ? 'Nada por aquí todavía' : 'No hay notas. Toca el botón de abajo para escribir la primera.'}</div>` : vista === 'rejilla' ? (k ? `<div class="rej tres">${ns.map((n) => tesela(n, 1)).join('')}</div>` : grupos(ns).map(([g, x]) => `${g ? `<h2>${g}</h2>` : ''}<div class="rej">${x.map((n) => tesela(n)).join('')}</div>`).join('')) : (k ? [['', ns]] : grupos(ns)).map(([g, x]) => `${g ? `<h2>${g}</h2>` : ''}<div class="grupo">${x.map((n) => fila(n, { carp: todas })).join('')}</div>`).join(''))
      + (todas && base.length >= 10 && Date.now() - (AJ.copia || AJ.inicio) > 30 * DIA ? '<button class="nor" data-act="copia" style="margin-top:16px">Hace más de un mes de tu última copia. Guardar una</button>' : '');
    $$('[data-st]', cu).forEach((b) => { b.onclick = () => { st = b.dataset.st; c.pinta(); }; }); pintaImgs(cu);
  };
  inp.addEventListener('input', () => { $('.scr', c.el).scrollTop = 0; c.pinta(); PIN.prueba(inp); }); inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') inp.blur(); }); bx.onclick = (e) => { e.preventDefault(); inp.value = ''; inp.blur(); c.pinta(); }; c.pinta(); return c;
}
function menuLista(c, f) {
  const id = c.lista, k = f && KINDS[f.kind] && KINDS[f.kind].st, vista = f ? f.vista || (k ? 'rejilla' : AJ.vista) : AJ.vista;
  abreHoja(`<div class="grupo">${op('mlVista', vista === 'lista' ? 'rej' : 'lista', vista === 'lista' ? 'Ver como cuadrícula' : 'Ver como lista')}${f ? op('editaCarp', 'lapiz', 'Editar carpeta', '', '', `data-id="${f.id}"`) : ''}${op('ajustes', 'ajus', 'Ajustes')}</div><h3 style="font-size:17px">Ordenar por</h3><div class="grupo">${Object.entries(POR).map(([p, [t]]) => op('mlPor', '', t, AJ.por === p ? ICO.ok : '', '', `data-p="${p}"`)).join('')}</div>`);
  ACT.mlVista = () => { const v = vista === 'lista' ? 'rejilla' : 'lista'; if (f) { f.vista = v; guardaCarp(f); } else { AJ.vista = v; guardaAj(); } cierraHoja(); repinta(); }; ACT.mlPor = (b) => { AJ.por = b.dataset.p; guardaAj(); cierraHoja(); repinta(); };
}
ACT.papelera = () => {
  const c = abreCapa('lista', '<div class="scr"></div><header class="cab"></header>');
  c.pinta = () => { const ns = enPapelera(); $('.cab', c.el).innerHTML = `<button class="bt" data-act="atras" aria-label="Volver">${ICO.atras}</button><div class="tt">Eliminadas</div>${ns.length ? '<button class="bt tx" data-act="vaciar" style="color:var(--rojo)">Vaciar</button>' : '<span style="width:44px"></span>'}`; $('.scr', c.el).innerHTML = `<h1>Eliminadas</h1>${ns.length ? `<p class="agua" style="margin:-6px 4px 14px;font-size:15px">Se borran del todo a los 30 días.</p><div class="grupo">${ns.map((n) => `<div class="desl">${fila(n, { suelta: 1, act: 'deVuelta', papelera: 1 })}</div>`).join('')}</div>` : `<div class="vacio">${ICO.tira}Nada eliminado</div>`}`; pintaImgs(c.el); }; c.pinta();
};
ACT.vaciar = () => { const ns = enPapelera(); pregunta('Vaciar eliminadas', `Vas a borrar para siempre ${plural(ns.length, 'nota', 'notas')}. No se puede deshacer.`, 'Borrar para siempre', () => { for (const n of ns) { S.notes.delete(n.id); DB.del('notes', n.id).catch(falloGuardar); } repinta(); }, true); };
ACT.deVuelta = (b) => { const n = S.notes.get(b.dataset.id); abreHoja(`<h3>${esc(titulo(n))}</h3><div class="grupo">${op('dvSi', 'deshacer', 'Recuperar')}${op('dvNo', 'tira', 'Borrar para siempre', '', 'r')}</div>`); ACT.dvSi = () => { n.trashed = 0; guarda(n, true); cierraHoja(); repinta(); aviso('Recuperada'); }; ACT.dvNo = () => { cierraHoja(); S.notes.delete(n.id); DB.del('notes', n.id).catch(falloGuardar); repinta(); }; };

/* ---------- Buscar ---------- */
function lev1(a, b) { if (Math.abs(a.length - b.length) > 1) return false; let i = 0, j = 0, f = 0; while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; } else { if (f++) return false; if (a.length > b.length) i++; else if (a.length < b.length) j++; else { i++; j++; } } } return f + (a.length - i) + (b.length - j) <= 1; }
function buscaNotas(q, ns) { // sin tildes y perdonando una letra mal
  const ps = norm(q).split(/\s+/).filter(Boolean);
  return ns.map((n) => { const T = norm(titulo(n)), f = carpeta(n.folder), B = norm([textoDe(n), f ? f.name : '', n.kind === 'nota' ? '' : kindDe(n).n, ...Object.values(n.data).filter((v) => typeof v === 'string'), ...n.blocks.map((b) => b.name || '')].join(' ')); let pts = 0; for (const p of ps) { if (T.startsWith(p)) pts += 9; else if (T.includes(p)) pts += 6; else if (B.includes(p)) pts += 3; else if (p.length > 4 && (T + ' ' + B).split(/[^\p{L}\p{N}]+/u).some((w) => w.length > 3 && lev1(p, w.length > p.length + 1 ? w.slice(0, p.length) : w))) pts += 1; else return null; } return { n, pts }; }).filter(Boolean).sort((a, b) => b.pts - a.pts || b.n.updated - a.n.updated).map((x) => x.n);
}
function marcaTxt(t, ps) { const c = [...t], m = c.map((x) => norm(x) || ' '); let pl = '', ix = []; m.forEach((s, i) => { for (const ch of s) { pl += ch; ix.push(i); } }); const on = new Set(); for (const p of ps) for (let i = pl.indexOf(p); i >= 0; i = pl.indexOf(p, i + 1)) for (let k = 0; k < p.length; k++) on.add(ix[i + k]); let o = '', d = false; c.forEach((x, i) => { if (on.has(i) !== d) { d = !d; o += d ? '<mark>' : '</mark>'; } o += esc(x); }); return o + (d ? '</mark>' : ''); }

/* ---------- Rescate: una nota antigua al día ---------- */
const PLAZOS = [7, 21, 60, 120, 240]; let RE = { dia: '', id: '', hecho: 0 };
function deRescate() {
  const now = Date.now(), hoy = hoyKey(), cand = visibles().filter((n) => !terminada(n) && !vacia(n)), cita = cand.find((n) => n.resc.cita && dias0(n.resc.at) <= now); if (cita) return cita; if (!AJ.rescate) return null; if (RE.dia !== hoy) RE = { dia: hoy, id: '', hecho: 0 }; if (RE.hecho) return null;
  let n = cand.find((x) => x.id === RE.id && !x.resc.cita); if (!n) { n = cand.filter((x) => !x.resc.cita && now >= (x.resc.at || x.created + 4 * DIA) && now - x.updated > 3 * DIA).sort((a, b) => a.updated - b.updated)[0]; RE.id = n ? n.id : ''; } return n || null;
}
function htmlRescate() {
  const n = deRescate(); if (!n) return ''; const d = difDias(n.created), k = kindDe(n), t = n.resc.cita ? 'Me pediste recordártela hoy' : `¿Te acuerdas? Es de hace ${d < 14 ? d + ' días' : d < 60 ? Math.round(d / 7) + ' semanas' : Math.round(d / 30) + ' meses'}`;
  return `<section class="resc"><div class="q">${ICO.reloj}${t}</div><button class="t" data-act="abre" data-id="${n.id}">${esc(titulo(n))}</button><div class="bs"><button data-act="resGuarda" data-id="${n.id}">Guardar</button><button data-act="resHecha" data-id="${n.id}">${k.st ? k.st[k.fin[0]] : 'Hecha'}</button><button class="r" data-act="resTira" data-id="${n.id}">Eliminar</button></div></section>`;
}
function sigueRescate(n) { if (!n.resc.cita) RE.hecho = 1; delete n.resc.cita; n.resc.at = Date.now() + PLAZOS[Math.min(n.resc.n || 0, PLAZOS.length - 1)] * DIA; n.resc.n = (n.resc.n || 0) + 1; guarda(n, true); DB.put('meta', RE, 'rescate').catch(() => {}); const e = $('.resc'); if (e) e.classList.add('fuera'); setTimeout(repinta, quieto() ? 0 : 230); }
ACT.resGuarda = (b) => { const n = S.notes.get(b.dataset.id); sigueRescate(n); aviso(`Te la enseñaré otra vez el ${fecha(n.resc.at)}`); };
ACT.resHecha = (b) => { const n = S.notes.get(b.dataset.id); ponHecha(n, true); sigueRescate(n); };
ACT.resTira = (b) => { const n = S.notes.get(b.dataset.id); sigueRescate(n); tira(n); };

/* ---------- Menú de una nota ---------- */
let menuN = null;
ACT.menuNota = (b) => {
  const n = menuN = S.notes.get(b.dataset.id) || (Ed.n && Ed.n.id === b.dataset.id ? Ed.n : null); if (!n) return; const f = carpeta(n.folder), k = kindDe(n);
  abreHoja(`<h3 style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(titulo(n))}</h3><div class="trio"><button data-act="mFija">${ICO.fija}${n.pin ? 'No fijar' : 'Fijar'}</button><button data-act="mComparte">${ICO.comp}Compartir</button><button class="r" data-act="mTira">${ICO.tira}Eliminar</button></div>
  <div class="grupo">${op('mMueve', 'carp', 'Carpeta', f ? esc(f.name) : 'Ninguna')}${op('mTipo', 'ficha', 'Ficha con portada', n.kind === 'nota' ? 'Ninguna' : k.n)}${op('mHecha', 'ok', terminada(n) ? 'Volver a pendiente' : k.st ? `Marcar como ${k.st[k.fin[0]].toLowerCase()}` : 'Marcar como hecha')}${op('mVuelve', 'reloj', 'Recordármela otro día', n.resc.cita ? fecha(n.resc.at) : '')}</div>`);
};
const trasMenu = () => { cierraHoja(); if (Ed.n === menuN && Ed.c) Ed.pinta(); repinta(); };
ACT.mFija = () => { cierraHoja(); fijar(menuN); }; ACT.mHecha = () => { ponHecha(menuN, !terminada(menuN)); trasMenu(); }; ACT.mMueve = () => eligeCarpeta(menuN);
ACT.mTira = () => { const n = menuN; cierraHoja(); if (Ed.n === n && Ed.c) cierraCapa(Ed.c); if (S.notes.has(n.id)) tira(n); };
ACT.mTipo = () => abreHoja(`<h3>Ficha con portada</h3><div class="grupo">${Object.entries(KINDS).map(([k, v]) => op('ponTipo', '', k === 'nota' ? 'Ninguna' : v.n, menuN.kind === k ? ICO.ok : '', '', `data-k="${k}"`)).join('')}</div>`);
ACT.ponTipo = (b) => { menuN.kind = b.dataset.k; menuN.data.st = 0; toca(menuN); trasMenu(); };
ACT.mVuelve = () => {
  const d = new Date(), finde = (6 - d.getDay() + 7) % 7 || 7, man = hoyKey(Date.now() + DIA); abreHoja(`<h3>Recordármela</h3><p>Ese día saldrá la primera en «Todas las notas». La app no puede mandarte notificaciones.</p><div class="grupo">${[[1, 'Mañana'], [finde, 'El sábado'], [7, 'En una semana'], [30, 'En un mes']].map(([x, t]) => op('vuelve', '', t, fecha(Date.now() + x * DIA), '', `data-d="${x}"`)).join('')}<label class="op">Otro día<input class="v" type="date" id="vF" min="${man}" style="min-width:150px;height:40px;text-align:right"></label></div>${menuN.resc.cita ? `<div class="grupo">${op('noVuelve', 'x', 'Quitar recordatorio', '', 'r')}</div>` : ''}`);
  $('#vF').addEventListener('change', (e) => { if (e.target.value >= man) ponCita(new Date(e.target.value + 'T00:00').getTime()); });
};
function ponCita(t) { menuN.resc.cita = true; menuN.resc.at = dias0(t); guarda(menuN, true); trasMenu(); aviso(`Volverá el ${fecha(t)}`); }
ACT.vuelve = (b) => ponCita(Date.now() + b.dataset.d * DIA); ACT.noVuelve = () => { delete menuN.resc.cita; menuN.resc.at = Date.now() + 7 * DIA; guarda(menuN, true); trasMenu(); };
ACT.mComparte = async () => {
  const n = menuN, ls = [titulo(n)]; let salto = !(n.title || '').trim(); for (const b of n.blocks) if (b.text) { let t = b.text; if (salto) { t = t.replace(/^\s*[^\n]*\n?/, ''); salto = false; if (!t.trim()) continue; } ls.push(b.t === 'todo' ? `${b.done ? '☑' : '☐'} ${t}` : t); }
  const files = []; cierraHoja(); for (const b of n.blocks) if (b.f && files.length < 10) { const r = await DB.get('files', b.f); if (r) files.push(new File([r.buf], r.name || (b.t === 'audio' ? 'audio.m4a' : 'foto.jpg'), { type: r.type })); } comparte({ text: ls.join('\n'), files });
};
async function comparte({ text, files }) { const d = {}; if (text) d.text = text; if (files && files.length && navigator.canShare && navigator.canShare({ files })) d.files = files; try { if (navigator.share) return await navigator.share(d); throw new Error('sin share'); } catch (e) { if (e && e.name === 'AbortError') return; try { await navigator.clipboard.writeText(text || ''); aviso('Texto copiado'); } catch (x) { aviso('Este navegador no deja compartir'); } } }

/* ---------- Elegir y editar carpetas ---------- */
function eligeCarpeta(n) {
  menuN = n; abreHoja(`<h3>Mover a…</h3><div class="grupo">${carpetasVis().map((f) => op('ponCarp', 'carp', esc(f.name), n.folder === f.id ? ICO.ok : '', '', `data-id="${f.id}" style="${colorDe(f.tinta, ['#FFFFFF', '#2C2C2E'].slice(oscuro() ? 1 : 0, oscuro() ? 2 : 1))}"`)).join('')}${op('ponCarp', 'arch', 'Sin carpeta', n.folder ? '' : ICO.ok, '', 'data-id=""')}</div><div class="grupo">${op('nuevaCarpN', 'carpM', 'Carpeta nueva')}</div>`);
  ACT.ponCarp = (b) => { meteEn(n, b.dataset.id || null); trasMenu(); }; ACT.nuevaCarpN = () => editaCarpeta(null, (f) => { meteEn(n, f.id); if (Ed.n === n && Ed.c) Ed.pinta(); repinta(); });
}
function meteEn(n, id) { n.folder = id; const f = carpeta(id); if (f && KINDS[f.kind] && f.kind !== 'nota' && n.kind === 'nota') { n.kind = f.kind; n.data.st = n.done ? KINDS[f.kind].fin[0] : 0; } guarda(n, true); }
ACT.nuevaCarp = () => editaCarpeta(null); ACT.editaCarp = (b) => { const f = carpeta(b.dataset.id); if (f) editaCarpeta(f); };
function editaCarpeta(f, alCrear) {
  const usa = S.folders.map((x) => x.tinta), e = f ? { ...f } : { name: '', tinta: (TINTAS.find((t) => !usa.includes(t[0])) || TINTAS[0])[0], kind: '', secret: false }, libre = HEX.test(e.tinta);
  abreHoja(`<h3>${f ? 'Editar carpeta' : 'Carpeta nueva'}</h3><input class="linea" id="cNom" placeholder="Nombre" maxlength="40" autocomplete="off" enterkeyhint="done" value="${esc(e.name)}"><div class="grupo"><div class="aju"><div class="tintas" id="cTin">${TINTAS.map(([t, n, h]) => `<button data-t="${t}" class="${e.tinta === t ? 'on' : ''}" aria-label="${n}" style="--c:${h}"><i></i></button>`).join('')}</div></div>
  <label class="aju"><span>Qué guardas aquí</span><select id="cKind" class="v" style="-webkit-appearance:none;appearance:none;color:var(--boli);font-weight:600;height:44px;text-align-last:right">${Object.entries(KINDS).map(([k, v]) => `<option value="${k}" ${(e.kind || 'nota') === k ? 'selected' : ''}>${v.pl}</option>`).join('')}</select></label>
  <button class="aju ${e.secret ? 'on' : ''}" id="cSec"><span>Secreta<small>Solo se ve con tu PIN</small></span><span class="inter"></span></button>${f ? `<div class="aju"><span>Posición</span><span class="sp"></span><button class="ico" id="cS" aria-label="Subir">${ICO.sube}</button><button class="ico" id="cB" aria-label="Bajar">${ICO.baja}</button></div>` : ''}</div>
  <button class="lleno" id="cOk">${f ? 'Guardar' : 'Crear carpeta'}</button>${f ? '<button class="nor" id="cDel" style="color:var(--rojo)">Borrar carpeta</button>' : ''}`);
  const nom = $('#cNom'); if (!f) nom.focus(); if (libre) e.tinta = f.tinta; $('#cTin').onclick = (ev) => { const b = ev.target.closest('button'); if (!b) return; e.tinta = b.dataset.t; $$('#cTin button').forEach((x) => x.classList.toggle('on', x === b)); }; $('#cKind').onchange = (ev) => { e.kind = ev.target.value === 'nota' ? '' : ev.target.value; }; $('#cSec').onclick = () => { e.secret = !e.secret; $('#cSec').classList.toggle('on', e.secret); };
  if (f) {
    const mueve = (d) => { const cs = carpetasVis(), i = cs.findIndex((x) => x.id === f.id), j = i + d; if (j < 0 || j >= cs.length) return; [cs[i], cs[j]] = [cs[j], cs[i]]; const os = cs.map((x) => x.orden).sort((a, b) => a - b); cs.forEach((x, q) => { x.orden = os[q]; guardaCarp(x); }); e.orden = f.orden; repinta(); }; $('#cS').onclick = () => mueve(-1); $('#cB').onclick = () => mueve(1);
    $('#cDel').onclick = () => { const ns = [...S.notes.values()].filter((n) => n.folder === f.id), vivas = ns.filter((n) => !n.trashed).length, borra = (tirar) => { cierraHoja(); for (const n of ns) { if (tirar && !n.trashed) n.trashed = Date.now(); n.folder = null; guarda(n, true); } S.folders = S.folders.filter((x) => x.id !== f.id); DB.del('folders', f.id).catch(falloGuardar); const c = capas.find((x) => x.lista === f.id); if (c) cierraCapa(c); repinta(); }; if (!vivas) return borra(false);
      abreHoja(`<h3>Borrar «${esc(f.name)}»</h3><p>Dentro hay ${plural(vivas, 'nota', 'notas')}.${f.secret ? ' Al borrar la carpeta dejarán de ser secretas.' : ''}</p><div class="grupo">${op('bcQ', 'carp', 'Quedarme las notas')}${op('bcT', 'tira', 'Borrar también las notas', '', 'r')}</div>`); ACT.bcQ = () => borra(false); ACT.bcT = () => borra(true); };
  }
  const acaba = async () => {
    e.name = nom.value.trim(); if (!e.name) { nom.focus(); return aviso('Ponle un nombre'); } const era = !!(f && f.secret); if (e.secret && !era && !PIN.reg) { nom.blur(); if (!(await PIN.crea())) { aviso('Sin PIN no puede ser secreta'); e.secret = false; } } if (e.secret && !era) S.libre = true;
    let g = f; if (f) Object.assign(f, e); else { g = { ...e, id: uid(), orden: Math.max(0, ...S.folders.map((x) => x.orden)) + 1 }; S.folders.push(g); } delete g.est; guardaCarp(g); cierraHoja(); if (alCrear) alCrear(g); repinta(); if (e.secret && !era) aviso('Para verla, escribe tu PIN en Buscar');
  };
  $('#cOk').onclick = acaba; nom.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') acaba(); });
}
