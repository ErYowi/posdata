/* ---------- Acciones: data-act="nombre" ---------- */
const ACT = {}; let ultLargo = 0;
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  if (Date.now() - ultLargo < 350) { e.preventDefault(); return; }
  const f = ACT[b.dataset.act]; if (f) { f(b, e); }
});
document.addEventListener('mousedown', (e) => { if (e.target.closest('.barra,.cinta')) e.preventDefault(); }); // no cerrar el teclado
// Mantener pulsado
{ let t = 0, x = 0, y = 0, hecho = false;
  const quita = () => { clearTimeout(t); t = 0; };
  document.addEventListener('pointerdown', (e) => {
    hecho = false; const b = e.target.closest('[data-largo]'); if (!b) return; x = e.clientX; y = e.clientY; quita();
    t = setTimeout(() => { t = 0; hecho = true; const f = ACT[b.dataset.largo]; if (f) f(b, e); }, 480);
  });
  document.addEventListener('pointermove', (e) => { if (t && Math.hypot(e.clientX - x, e.clientY - y) > 9) quita(); });
  for (const ev of ['pointerup', 'pointercancel']) document.addEventListener(ev, () => { quita(); if (hecho) { ultLargo = Date.now(); hecho = false; } }, true);
  document.addEventListener('scroll', quita, true);
  document.addEventListener('contextmenu', (e) => { if (!e.target.closest('input,textarea,a')) e.preventDefault(); });
}

/* ---------- Teclado del iPhone ---------- */
function mide() {
  const v = window.visualViewport, R = document.documentElement; if (!v) return;
  const kb = Math.max(0, Math.round(innerHeight - v.height - v.offsetTop)), abre = innerHeight - v.height > 120;
  R.style.setProperty('--vh', Math.round(v.height) + 'px'); R.style.setProperty('--vt', Math.round(v.offsetTop) + 'px'); R.style.setProperty('--kb', (abre ? kb : 0) + 'px');
  document.body.classList.toggle('teclado', abre);
}
if (window.visualViewport) { visualViewport.addEventListener('resize', mide); visualViewport.addEventListener('scroll', mide); } addEventListener('resize', mide);

/* ---------- Aviso con deshacer ---------- */
let avT = 0, avFn = null;
function aviso(txt, boton, fn) {
  let a = $('#aviso'); if (!a) return; a.innerHTML = `<span>${esc(txt)}</span>${boton ? `<button data-act="avisoB">${esc(boton)}</button>` : ''}`;
  avFn = fn; a.classList.add('on'); clearTimeout(avT); avT = setTimeout(() => a.classList.remove('on'), boton ? 5500 : 3200);
}
ACT.avisoB = () => { $('#aviso').classList.remove('on'); const f = avFn; avFn = null; if (f) f(); };

/* ---------- Hojas que suben desde abajo ---------- */
let hoja = null;
const animar = (el, kf, o) => { const a = el.animate(kf, { duration: quieto() ? 1 : 340, easing: 'cubic-bezier(.22,.8,.24,1)', fill: 'both', ...o }); return a.finished.catch(() => {}).then(() => { try { a.commitStyles(); } catch (e) {} a.cancel(); }); };
function abreHoja(html, al = {}) {
  cierraHoja(true); if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
  const v = document.createElement('div'), s = document.createElement('div'); v.className = 'velo'; s.className = 'sube'; s.setAttribute('role', 'dialog'); s.innerHTML = html;
  const cp = capas[capas.length - 1]; if (cp && cp.look) { viste(v, cp.look(), false); viste(s, cp.look(), false); } $('#app').append(v, s); hoja = { v, s, al }; v.addEventListener('click', () => { if (Date.now() - ultLargo > 400) cierraHoja(); });
  if (quieto()) { /* sin movimiento */ } else { s.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.22,.8,.24,1)' }); v.animate([{ opacity: 0 }, { opacity: 1 }], 220); }
  let y0 = 0, dy = 0, coge = false;
  s.addEventListener('touchstart', (e) => { coge = s.scrollTop <= 0 && !e.target.closest('input[type=range],.est,.chips'); y0 = e.touches[0].clientY; dy = 0; }, { passive: true });
  s.addEventListener('touchmove', (e) => { if (!coge) return; dy = e.touches[0].clientY - y0; if (dy > 0) { s.style.transform = `translateY(${dy}px)`; if (e.cancelable) e.preventDefault(); } else if (dy < -4) coge = false; }, { passive: false });
  s.addEventListener('touchend', () => { if (dy > 90) cierraHoja(); else if (dy > 0) animar(s, [{ transform: s.style.transform }, { transform: 'none' }], { duration: 220 }).then(() => { s.style.transform = ''; }); dy = 0; });
  pintaImgs(s); return s;
}
function cierraHoja(ya) {
  if (!hoja) return; const { v, s, al } = hoja; hoja = null; if (document.activeElement && s.contains(document.activeElement)) document.activeElement.blur();
  if (al.cierra) al.cierra(); s.style.pointerEvents = v.style.pointerEvents = 'none';
  if (ya || quieto()) { v.remove(); s.remove(); return; }
  v.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' });
  s.animate([{ transform: s.style.transform || 'none' }, { transform: 'translateY(100%)' }], { duration: 240, easing: 'ease-in', fill: 'forwards' }).onfinish = () => { v.remove(); s.remove(); };
  setTimeout(() => { v.remove(); s.remove(); }, 400);
}
ACT.cierraHoja = () => cierraHoja();
function pregunta(t, txt, si, fn, rojo) {
  abreHoja(`<h3 class="g">${esc(t)}</h3><p>${esc(txt)}</p><button class="lleno" data-act="preSi" ${rojo ? 'style="background:var(--rojo);color:var(--papel)"' : ''}>${esc(si)}</button><button class="op" data-act="cierraHoja" style="justify-content:center">Cancelar</button>`);
  ACT.preSi = () => { cierraHoja(); fn(); };
}

/* ---------- Capas (nota, carpeta, buscar, ajustes) ---------- */
const capas = [];
function abreCapa(clase, html, o = {}) {
  $('#aviso').classList.remove('on');
  const el = document.createElement('div'); el.className = 'capa ' + clase; el.innerHTML = html; $('#app').append(el);
  const c = { el, look: look, ...o }; capas.push(c); viste(el, c.look());
  if (!quieto()) {
    el.animate(o.sube ? [{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }] : [{ transform: 'translateX(100%)' }, { transform: 'none' }], { duration: o.sube ? 240 : 360, easing: 'cubic-bezier(.22,.8,.24,1)' });
  }
  el.addEventListener('touchstart', bordeIni, { passive: true }); return c;
}
function cierraCapa(c = capas[capas.length - 1], ya) {
  if (!c || c.cerrada) return; c.cerrada = true; const i = capas.indexOf(c); if (i >= 0) capas.splice(i, 1);
  if (c.el.contains(document.activeElement)) document.activeElement.blur();
  if (c.cierra) c.cierra(); repinta(); c.el.style.pointerEvents = 'none';
  if (ya || quieto()) { c.el.remove(); return; }
  c.el.animate(c.sube ? [{ opacity: 1 }, { transform: 'translateY(40px)', opacity: 0 }] : [{ transform: c.el.style.transform || 'none' }, { transform: 'translateX(100%)' }], { duration: 260, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' });
  setTimeout(() => c.el.remove(), quieto() ? 0 : 265);
}
ACT.atras = () => cierraCapa();
// Volver arrastrando desde el borde izquierdo, como en cualquier app del iPhone
function bordeIni(e) {
  const x0 = e.touches[0].clientX, c = capas[capas.length - 1]; if (x0 > 26 || !c || !c.el.contains(e.target) || e.touches.length > 1) return;
  const y0 = e.touches[0].clientY, el = c.el; let dx = 0, va = null;
  const mueve = (m) => { const a = m.touches[0].clientX - x0, b = m.touches[0].clientY - y0; if (va === null && Math.hypot(a, b) > 8) va = Math.abs(a) > Math.abs(b); if (va) { dx = Math.max(0, a); el.style.transform = `translateX(${dx}px)`; if (m.cancelable) m.preventDefault(); } };
  const fin = () => { document.removeEventListener('touchmove', mueve); document.removeEventListener('touchend', fin); document.removeEventListener('touchcancel', fin); if (!va) return; if (dx > innerWidth * 0.3) { c.sube = false; cierraCapa(c); } else animar(el, [{ transform: el.style.transform }, { transform: 'none' }], { duration: 200 }).then(() => { el.style.transform = ''; }); };
  document.addEventListener('touchmove', mueve, { passive: false }); document.addEventListener('touchend', fin); document.addEventListener('touchcancel', fin);
}
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (hoja) cierraHoja(); else if ($('.lienzo,.visor')) { const b = $('.lienzo [data-act=dibX],.visor [data-act=visX]'); if (b) b.click(); } else if (capas.length) cierraCapa(); } });

/* ---------- Piezas ---------- */
function fila(n, o = {}) {
  const e = o.e || look(); if (e.vista === 'mosaico' && !o.lista) return tesela(n, e, o); const f = carpeta(n.folder), k = kindDe(n), m = mediaDe(n), foto = n.cover || (m && m.t === 'img' && m.f), r = o.s !== undefined ? o.s : esc(resumen(n)), fin = terminada(n);
  const meta = [f && !o.sinCarp ? `<b>${esc(f.name)}</b>` : '', k.st ? `<span>${k.st[n.data.st || 0]}</span>` : '', n.data.nota ? `<span>${n.data.nota} de 5</span>` : '', n.blocks.some((b) => b.t === 'audio') ? '<span>con voz</span>' : '', `<span>${hace(n.updated)}</span>`].join('');
  return `<button style="${f ? colorDe(f.tinta, e, 1) : ''}" class="fila ${fin ? 'hecha' : ''}" data-act="abre" data-largo="menuNota" data-id="${n.id}"><div class="c"><div class="t"><span class="${fin ? 'tach' : ''}">${o.t || esc(titulo(n))}</span></div>${r ? `<div class="s">${r}</div>` : ''}<div class="m">${meta}</div></div>${foto ? `<img class="f ${n.cover ? 'p' : ''}" alt="" data-f="${foto}" data-m="1">` : ''}</button>`;
}
function tesela(n, e, o) {
  const f = carpeta(n.folder), k = kindDe(n), m = mediaDe(n), foto = n.cover || (m && m.t === 'img' && m.f), fin = terminada(n), td = n.blocks.filter((b) => b.t === 'todo' && b.text).slice(0, 4), r = td.length ? '' : esc(resumen(n));
  return `<button style="${f ? colorDe(f.tinta, e, 1) : ''}" class="fila tes ${fin ? 'hecha' : ''}" data-act="abre" data-largo="menuNota" data-id="${n.id}">${foto ? `<img class="tf" alt="" data-f="${foto}" data-m="1">` : ''}<div class="t"><span class="${fin ? 'tach' : ''}">${o.t || esc(titulo(n))}</span></div>${td.map((b) => `<div class="s td ${b.done ? 'si' : ''}">${esc(b.text)}</div>`).join('')}${r ? `<div class="s">${r}</div>` : ''}<div class="m">${f && !o.sinCarp ? `<b>${esc(f.name)}</b>` : k.st ? `<span>${k.st[n.data.st || 0]}</span>` : `<span>${hace(n.updated)}</span>`}</div></button>`;
}
function filas(ns, o = {}) {
  if ((o.e || look()).vista !== 'mosaico') return ns.map((n) => fila(n, o)).join('');
  const col = [[], []], h = [0, 0]; for (const n of ns) { const i = h[0] <= h[1] ? 0 : 1, m = mediaDe(n); h[i] += 90 + (n.cover ? 220 : m ? 170 : 0) + Math.min(3, Math.ceil(titulo(n).length / 15)) * 24 + (n.blocks.some((b) => b.t === 'todo') ? 80 : Math.min(3, Math.ceil(resumen(n).length / 20)) * 21); col[i].push(fila(n, o)); }
  return `<div class="mosa"><div>${col[0].join('')}</div><div>${col[1].join('')}</div></div>`;
}
const porFecha = (a, b) => b.updated - a.updated;

/* ---------- Pantallas ---------- */
const PANT = {};
function repinta() { const p = $('#pant'); if (!p) return; const y = p.scrollTop; for (const c of capas) if (c.pinta) c.pinta(); if (S.tab !== 'mapa') { PANT[S.tab](p); p.scrollTop = y; pintaImgs(p); } else if (typeof Mapa !== 'undefined') Mapa.monta(p); }
function vaA(tab) {
  if (S.tab === 'mapa' && tab !== 'mapa') Mapa.para();
  S.tab = tab; const p = $('#pant'); p.className = 'pant' + (tab === 'mapa' ? ' mapa' : '');
  $$('#nav .tab').forEach((b) => { b.classList.toggle('on', b.dataset.t === tab); b.setAttribute('aria-current', b.dataset.t === tab ? 'page' : 'false'); });
  p.scrollTop = 0; repinta(); if (tab !== 'mapa' && !quieto()) p.animate([{ opacity: 0 }, { opacity: 1 }], 180);
}
ACT.tab = (b) => { if (S.tab === b.dataset.t) $('#pant').scrollTo({ top: 0, behavior: 'smooth' }); else vaA(b.dataset.t); };

PANT.inicio = (p) => {
  const vs = visibles(), fij = vs.filter((n) => n.pin).sort(porFecha), ult = vs.filter((n) => !n.pin).sort(porFecha).slice(0, AJ.ini.cuantas), I0 = AJ.ini;
  const Z = {
    frase: () => `<button class="pide g" data-act="nueva">${esc(I0.frase || 'Escribe')}<i></i></button>`,
    rapidos: () => (I0.raps.length ? `<div class="rap">${I0.raps.map((r) => `<button data-act="${RAPS[r][2]}">${ICO[RAPS[r][1]]}${RAPS[r][0]}</button>`).join('')}</div>` : ''),
    rescate: () => `<div id="resc">${htmlRescate()}</div>`,
    fijadas: () => (fij.length ? `<h2>Fijadas</h2>${filas(fij)}` : ''),
    ultimas: () => (ult.length ? `<h2>Últimas</h2>${filas(ult)}` : fij.length ? '' : '<p class="vacio">Aquí irá saliendo lo que apuntes. Toca el + y escribe lo primero que tengas en la cabeza.</p>'),
  };
  p.innerHTML = `<header class="cab"><span class="g">${esc(I0.nombre)}</span><span class="sp"></span><button class="ico" data-act="buscar" aria-label="Buscar">${ICO.busca}</button><button class="ico" data-act="ajustes" aria-label="Ajustes">${ICO.ajus}</button></header>
  ${I0.orden.filter((x) => !I0.fuera.includes(x)).map((x) => Z[x]()).join('')}
  ${vs.length >= 10 && Date.now() - (AJ.copia || AJ.inicio) > 30 * DIA ? '<button class="txt m" data-act="copia" style="margin-top:20px">Hace más de un mes de tu última copia. Guardar una</button>' : ''}`;
};
PANT.carpetas = (p) => {
  const vs = visibles(), cs = carpetasVis(), n0 = vs.filter((n) => !n.folder).length, pap = [...S.notes.values()].filter((n) => n.trashed && seVe(n)).length;
  p.innerHTML = `<header class="cab"><span class="g" data-largo="pinAbrir" style="padding:10px 40px 10px 0">Carpetas</span><span class="sp"></span>${S.libre ? `<button class="txt" data-act="ocultar" style="padding-right:10px">${ICO.ojo}Ocultar</button>` : ''}<button class="ico" data-act="buscar" aria-label="Buscar">${ICO.busca}</button></header><div style="height:18px"></div>
  ${look().carpetas === 'tarjetas' ? `<div class="caj">${cs.map((f) => { const ns = vs.filter((n) => n.folder === f.id).sort(porFecha); return `<button class="cj" style="${colorDe(f.tinta, look(), 2)}" data-act="carpeta" data-largo="editaCarp" data-id="${f.id}"><span class="g">${esc(f.name)}</span><small>${ns.length ? esc(ns.slice(0, 2).map(titulo).join(', ')) : 'Vacía'}</small><span class="n">${ns.length}${f.secret ? ICO.cand : ''}</span></button>`; }).join('')}</div>` : cs.map((f) => `<button class="nom" style="${colorDe(f.tinta)}" data-act="carpeta" data-largo="editaCarp" data-id="${f.id}"><span class="g">${esc(f.name)}</span>${f.secret ? ICO.cand : ''}<span class="n">${vs.filter((n) => n.folder === f.id).length}</span></button>`).join('')}
  ${n0 ? `<button class="nom otra" data-act="carpeta" data-id=""><span class="g">Sin carpeta</span><span class="n">${n0}</span></button>` : ''}
  <button class="txt" data-act="nuevaCarp" style="margin-top:18px">${ICO.mas}Nueva carpeta</button><br>
  ${pap ? `<button class="txt m" data-act="papelera">${ICO.tira}Papelera (${pap})</button>` : ''}`;
};

/* ---------- Rescate de ideas ---------- */
const PLAZOS = [7, 21, 60, 120, 240];
let RE = { dia: '', ids: [], hechos: 0 };
function colaRescate() {
  if (!AJ.rescate) return [];
  const now = Date.now(), hoy = hoyKey();
  const cand = visibles().filter((n) => !terminada(n) && !vacia(n));
  const citas = cand.filter((n) => n.resc.cita && dias0(n.resc.at) <= now);
  if (RE.dia !== hoy) RE = { dia: hoy, ids: [], hechos: 0 };
  RE.ids = RE.ids.filter((id) => cand.some((n) => n.id === id && !n.resc.cita));
  const faltan = AJ.rescate - RE.hechos - RE.ids.length;
  if (faltan > 0) cand.filter((n) => !n.resc.cita && !RE.ids.includes(n.id) && now >= (n.resc.at || n.created + 3 * DIA) && now - n.updated > 2 * DIA).sort((a, b) => a.updated - b.updated).slice(0, faltan).forEach((n) => RE.ids.push(n.id));
  return [...citas, ...RE.ids.map((id) => S.notes.get(id))];
}
let rescVisto = '';
function htmlRescate() {
  const q = colaRescate(), n = q[0]; if (!n) { rescVisto = ''; return ''; }
  const anda = rescVisto !== n.id; rescVisto = n.id; const d = difDias(n.created), k = kindDe(n);
  const cuando = n.resc.cita ? 'Me pediste que te lo recordara hoy' : d < 14 ? `Lo apuntaste hace ${d} días. ¿Sigue en pie?` : d < 60 ? `Lo apuntaste hace ${Math.round(d / 7)} semanas. ¿Sigue en pie?` : `Lo apuntaste hace ${Math.round(d / 30)} meses. ¿Sigue en pie?`;
  return `<section class="resc" data-id="${n.id}"><div class="q">${cuando}</div><button class="t g" data-act="abre" data-id="${n.id}"><span class="sub ${anda ? 'anda' : ''}">${esc(titulo(n))}</span></button><div class="bs"><button class="txt" data-act="resGuarda" data-id="${n.id}">La guardo</button><button class="txt" data-act="resHecha" data-id="${n.id}">${k.st ? k.st[k.fin[0]] : 'Hecha'}</button><button class="txt m" data-act="resTira" data-id="${n.id}">La tiro</button></div></section>`;
}
function sigueRescate(n) {
  if (!n.resc.cita) RE.hechos++; RE.ids = RE.ids.filter((i) => i !== n.id); delete n.resc.cita;
  n.resc.at = Date.now() + PLAZOS[Math.min(n.resc.n || 0, PLAZOS.length - 1)] * DIA; n.resc.n = (n.resc.n || 0) + 1; guarda(n, true); DB.put('meta', RE, 'rescate').catch(() => {});
  const el = $('.resc'); if (el) el.classList.add('fuera'); setTimeout(repinta, quieto() ? 0 : 230);
}
ACT.resGuarda = (b) => { const n = S.notes.get(b.dataset.id); sigueRescate(n); aviso(`Guardada. Volverá el ${fecha(n.resc.at)}.`); };
ACT.resHecha = (b) => { const n = S.notes.get(b.dataset.id); ponHecha(n, true); sigueRescate(n); };
ACT.resTira = (b) => { const n = S.notes.get(b.dataset.id); sigueRescate(n); tira(n); };
function ponHecha(n, v) { const k = kindDe(n); if (k.st) n.data.st = v ? k.fin[0] : 0; n.done = v; toca(n); }
function tira(n) { n.trashed = Date.now(); guarda(n, true); repinta(); aviso('En la papelera', 'Deshacer', () => { n.trashed = 0; guarda(n, true); repinta(); }); }

/* ---------- Menú de una nota ---------- */
let menuN = null;
ACT.menuNota = (b) => {
  const n = menuN = S.notes.get(b.dataset.id) || (Ed.n && Ed.n.id === b.dataset.id ? Ed.n : null); if (!n) return; const f = carpeta(n.folder);
  if (n.trashed) return menuPapelera(n);
  abreHoja(`<h3 class="g" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(titulo(n))}</h3>
  <button class="op" data-act="mFija">${ICO.fija}${n.pin ? 'Quitar de fijadas' : 'Fijar arriba'}</button>
  <button class="op" data-act="mMueve">${ICO.carp}Carpeta<span class="v">${f ? esc(f.name) : 'Sin carpeta'}</span></button>
  <button class="op" data-act="mTipo">${ICO.ficha}Tipo de ficha<span class="v">${kindDe(n).n}</span></button>
  <button class="op" data-act="mHecha">${ICO.ok}${terminada(n) ? 'Volver a pendiente' : kindDe(n).st ? `Marcar como ${kindDe(n).st[kindDe(n).fin[0]].toLowerCase()}` : 'Marcar como hecha'}</button>
  <button class="op" data-act="mVuelve">${ICO.reloj}Que vuelva otro día${n.resc.cita ? `<span class="v">${fecha(n.resc.at)}</span>` : ''}</button>
  <button class="op" data-act="mComparte">${ICO.comp}Compartir</button>
  <button class="op r" data-act="mTira">${ICO.tira}Tirar a la papelera</button>`);
};
const trasMenu = () => { cierraHoja(); if (Ed.n === menuN && Ed.c) Ed.pinta(); repinta(); };
ACT.mFija = () => { menuN.pin = !menuN.pin; guarda(menuN, true); trasMenu(); };
ACT.mHecha = () => { ponHecha(menuN, !terminada(menuN)); trasMenu(); };
ACT.mTira = () => { const n = menuN; cierraHoja(); if (Ed.n === n && Ed.c) cierraCapa(Ed.c); if (S.notes.has(n.id)) tira(n); };
ACT.mMueve = () => eligeCarpeta(menuN);
ACT.mTipo = () => abreHoja(`<h3 class="g">Tipo de ficha</h3>${Object.entries(KINDS).map(([k, v]) => `<button class="op" data-act="ponTipo" data-k="${k}">${ICO[v.ico]}${v.n}${menuN.kind === k ? `<span class="v">${ICO.ok}</span>` : ''}</button>`).join('')}`);
ACT.ponTipo = (b) => { menuN.kind = b.dataset.k; menuN.data.st = 0; toca(menuN); trasMenu(); };
ACT.mVuelve = () => {
  const d = new Date(), finde = (6 - d.getDay() + 7) % 7 || 7, manana = hoyKey(Date.now() + DIA);
  abreHoja(`<h3 class="g">¿Cuándo quieres que vuelva?</h3><p>Ese día te la encontrarás en Inicio, subrayada. La app no puede mandarte notificaciones.</p>
  ${[[1, 'Mañana'], [finde, 'El sábado'], [7, 'En una semana'], [30, 'En un mes'], [90, 'En tres meses']].map(([x, t]) => `<button class="op" data-act="vuelve" data-d="${x}">${t}<span class="v">${fecha(Date.now() + x * DIA)}</span></button>`).join('')}
  <label class="op">Otro día<input class="v" type="date" id="vFecha" min="${manana}" style="min-width:150px;height:48px;text-align:right"></label>
  ${menuN.resc.cita ? `<button class="op r" data-act="noVuelve">${ICO.x}Quitar el recordatorio</button>` : ''}`);
  $('#vFecha').addEventListener('change', (e) => { if (e.target.value >= manana) ponCita(new Date(e.target.value + 'T00:00').getTime()); });
};
function ponCita(t) { menuN.resc.cita = true; menuN.resc.at = dias0(t); guarda(menuN, true); trasMenu(); aviso(`Volverá el ${fecha(t)}`); }
ACT.vuelve = (b) => ponCita(Date.now() + b.dataset.d * DIA);
ACT.noVuelve = () => { delete menuN.resc.cita; menuN.resc.at = Date.now() + 7 * DIA; guarda(menuN, true); trasMenu(); };
ACT.mComparte = async () => {
  const n = menuN, k = kindDe(n), ls = [titulo(n)]; if (k.st) ls.push(`${k.n}, ${k.st[n.data.st || 0].toLowerCase()}`);
  for (const [id, lab] of k.f || []) if (n.data[id]) ls.push(`${lab}: ${n.data[id]}${id === 'nota' ? ' de 5' : ''}`);
  const sinT = !(n.title || '').trim(); let salto = sinT;
  for (const b of n.blocks) if (b.text) { let t = b.text; if (salto) { t = t.replace(/^\s*[^\n]*\n?/, ''); salto = false; if (!t.trim()) continue; } ls.push(b.t === 'todo' ? `${b.done ? '☑' : '☐'} ${t}` : t); }
  const files = []; cierraHoja();
  for (const b of n.blocks) if (b.f && files.length < 10) { const r = await DB.get('files', b.f); if (r) files.push(new File([r.buf], r.name || (b.t === 'audio' ? 'voz.m4a' : 'foto.jpg'), { type: r.type })); }
  comparte({ text: ls.join('\n'), files });
};
async function comparte({ text, files }) {
  const d = {}; if (text) d.text = text; if (files && files.length && navigator.canShare && navigator.canShare({ files })) d.files = files;
  try { if (navigator.share) return await navigator.share(d); throw new Error('sin share'); }
  catch (e) { if (e && e.name === 'AbortError') return; try { await navigator.clipboard.writeText(text || ''); aviso('Texto copiado'); } catch (x) { aviso('Este navegador no deja compartir'); } }
}
function menuPapelera(n) {
  abreHoja(`<h3 class="g">${esc(titulo(n))}</h3><p>Se borrará del todo el ${fecha(n.trashed + 30 * DIA)}.</p><button class="op" data-act="recupera">${ICO.deshacer}Recuperar</button><button class="op r" data-act="borraYa">${ICO.tira}Borrar para siempre</button>`);
  ACT.recupera = () => { n.trashed = 0; guarda(n, true); cierraHoja(); repinta(); aviso('Recuperada'); };
  ACT.borraYa = () => { cierraHoja(); S.notes.delete(n.id); DB.del('notes', n.id).catch(falloGuardar); repinta(); };
}

/* ---------- Carpetas ---------- */
function eligeCarpeta(n, luego) {
  menuN = n;
  abreHoja(`<h3 class="g">¿En qué carpeta?</h3>${carpetasVis().map((f) => `<button class="op c" style="${colorDe(f.tinta)}" data-act="ponCarp" data-id="${f.id}">${esc(f.name)}${n.folder === f.id ? `<span class="v">${ICO.ok}</span>` : ''}</button>`).join('')}<button class="op" data-act="ponCarp" data-id="">Sin carpeta</button><button class="op" data-act="nuevaCarpN">${ICO.mas}Nueva carpeta</button>`);
  ACT.ponCarp = (b) => { meteEn(n, b.dataset.id || null); cierraHoja(); if (Ed.n === n && Ed.c) Ed.pinta(); repinta(); if (luego) luego(); };
  ACT.nuevaCarpN = () => editaCarpeta(null, (f) => { meteEn(n, f.id); if (Ed.n === n && Ed.c) Ed.pinta(); repinta(); });
}
function meteEn(n, id) { n.folder = id; const f = carpeta(id); if (f && f.kind && n.kind === 'nota') { n.kind = f.kind; n.data.st = n.done ? KINDS[f.kind].fin[0] : 0; } guarda(n, true); }
ACT.nuevaCarp = () => editaCarpeta(null);
ACT.editaCarp = (b) => { const f = carpeta(b.dataset.id); if (f) editaCarpeta(f); };
function editaCarpeta(f, alCrear) {
  const usa = S.folders.map((x) => x.tinta), e = f ? { ...f } : { name: '', tinta: (TINTAS.find((t) => !usa.includes(t[0])) || TINTAS[0])[0], kind: '', secret: false };
  const s = abreHoja(`<h3 class="g">${f ? 'Editar carpeta' : 'Nueva carpeta'}</h3><input class="linea" id="cNom" placeholder="Nombre" maxlength="40" autocomplete="off" enterkeyhint="done" value="${esc(e.name)}">
  <div class="tintas" id="cTin" style="margin-top:16px">${TINTAS.map(([t, n]) => `<button data-t="${t}" class="${e.tinta === t ? 'on' : ''}" aria-label="${n}" style="${colorDe(t)}"><i></i></button>`).join('')}</div>
  <label class="aju">Otro color<input type="color" id="cCol" value="${HEX.test(e.tinta) ? e.tinta : TINTAS.find((t) => t[0] === e.tinta)[2].toLowerCase()}"></label>
  <div class="agua" style="font-size:16px;margin-top:8px">Lo que apuntes aquí será</div><div class="chips" id="cKind">${Object.entries(KINDS).map(([k, v]) => `<button class="chip ${(e.kind || 'nota') === k ? 'on' : ''}" data-k="${k}">${v.n}</button>`).join('')}</div>
  <button class="aju ${e.secret ? 'on' : ''}" id="cSec"><span>Secreta<small>No sale en ningún sitio hasta poner tu PIN</small></span><span class="inter"></span></button>
  ${f ? `<button class="aju" data-act="estetica" data-id="${f.id}" id="cEst"><span>Estética de esta carpeta<small>${f.est ? 'Tiene la suya' : 'Igual que el resto de la app'}</small></span><span class="sp"></span>${ICO.pincel}</button><div class="aju"><span>Posición</span><span class="sp"></span><button class="ico" id="cSube" aria-label="Subir">${ICO.sube}</button><button class="ico" id="cBaja" aria-label="Bajar">${ICO.baja}</button></div>` : ''}
  <button class="lleno" id="cOk">${f ? 'Guardar cambios' : 'Crear carpeta'}</button>${f ? `<button class="op r" id="cDel" style="margin-top:6px">${ICO.tira}Borrar carpeta</button>` : ''}`);
  const nom = $('#cNom'); if (!f) nom.focus();
  const elige1 = (caja, fn) => $(caja).addEventListener('click', (ev) => { const b = ev.target.closest('button'); if (!b) return; $$('button', $(caja)).forEach((x) => x.classList.toggle('on', x === b)); fn(b); });
  $('#cCol').addEventListener('input', (ev) => { e.tinta = ev.target.value; $$('#cTin button').forEach((x) => x.classList.remove('on')); });
  elige1('#cTin', (b) => { e.tinta = b.dataset.t; }); elige1('#cKind', (b) => { e.kind = b.dataset.k === 'nota' ? '' : b.dataset.k; });
  $('#cSec').addEventListener('click', () => { e.secret = !e.secret; $('#cSec').classList.toggle('on', e.secret); });
  if (f) {
    const mueve = (d) => { const cs = carpetasVis(), i = cs.findIndex((x) => x.id === f.id), j = i + d; if (j < 0 || j >= cs.length) return; [cs[i], cs[j]] = [cs[j], cs[i]]; const os = cs.map((x) => x.orden).sort((a, b) => a - b); cs.forEach((x, q) => { x.orden = os[q]; guardaCarp(x); }); e.orden = f.orden; repinta(); };
    $('#cSube').addEventListener('click', () => mueve(-1)); $('#cBaja').addEventListener('click', () => mueve(1));
    $('#cDel').addEventListener('click', () => { const ns = [...S.notes.values()].filter((n) => n.folder === f.id);
      const borra = (tirar) => { cierraHoja(); for (const n of ns) { if (tirar && !n.trashed) n.trashed = Date.now(); n.folder = null; guarda(n, true); } S.folders = S.folders.filter((x) => x.id !== f.id); DB.del('folders', f.id).catch(falloGuardar); const c = capas.find((x) => x.carp === f.id); if (c) cierraCapa(c); repinta(); };
      const vivas = ns.filter((n) => !n.trashed).length; if (!vivas) return borra(false);
      abreHoja(`<h3 class="g">Borrar «${esc(f.name)}»</h3><p>Dentro hay ${plural(vivas, 'nota', 'notas')}.${f.secret ? ' Al borrar la carpeta dejarán de ser secretas.' : ''}</p><button class="op" id="dQ">${ICO.carp}Borrar la carpeta y quedarme las notas</button><button class="op r" id="dT">${ICO.tira}Borrar todo (las notas van a la papelera)</button>`);
      $('#dQ').addEventListener('click', () => borra(false)); $('#dT').addEventListener('click', () => borra(true)); });
  }
  const acaba = async () => {
    e.name = nom.value.trim(); if (!e.name) { nom.focus(); aviso('Ponle un nombre a la carpeta'); return; }
    if (e.secret && !(f && f.secret) && !PIN.reg) { nom.blur(); const ok = await PIN.crea(); if (!ok) { aviso('Sin PIN no puede ser secreta'); e.secret = false; } }
    if (e.secret && !(f && f.secret)) S.libre = true;
    let g = f; if (f) Object.assign(f, e); else { g = { ...e, id: uid(), orden: Math.max(0, ...S.folders.map((x) => x.orden)) + 1 }; S.folders.push(g); }
    guardaCarp(g); cierraHoja(); if (alCrear) alCrear(g); repinta();
    if (e.secret && !(f && f.antes)) { g.antes = 1; guardaCarp(g); aviso('Para verla: Carpetas, y mantén pulsado el título «Carpetas».'); }
  };
  $('#cOk').addEventListener('click', acaba); nom.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') acaba(); }); return s;
}
ACT.carpeta = (b) => abreCarpeta(b.dataset.id || null);
function abreCarpeta(id) {
  const c = abreCapa('dentro', '<header class="cab"></header><div class="scr"></div>', { carp: id, look: () => lookCarp(id) }); let st = 'todas', comp = false;
  c.pinta = () => {
    const f = id ? carpeta(id) : { name: 'Sin carpeta', tinta: 'negro', kind: '' }; if (!f) return;
    const todas = visibles().filter((n) => (n.folder || null) === id), k = f.kind && KINDS[f.kind].st ? KINDS[f.kind] : null, o = AJ.orden[id || '-'] || {}, scr = $('.scr', c.el), y = scr.scrollTop;
    const neg = todas.filter((n) => n.kind === 'negocio' && n.data.pot && n.data.esf && n.data.st !== 3), reja = k && k.portada && !o.lista;
    let ns = todas.filter((n) => st === 'todas' || (n.kind === f.kind && (n.data.st || 0) === +st));
    ns.sort((a, b2) => (b2.pin - a.pin) || (terminada(a) - terminada(b2)) || (o.por === 'az' ? titulo(a).localeCompare(titulo(b2), 'es') : o.por === 'nota' ? (b2.data.nota || 0) - (a.data.nota || 0) || porFecha(a, b2) : porFecha(a, b2)));
    $('.cab', c.el).innerHTML = `<button class="ico" data-act="atras" aria-label="Volver">${ICO.atras}</button><span class="sp"></span><button class="ico" id="cMenu" aria-label="Opciones">${ICO.puntos}</button>`;
    $('#cMenu', c.el).onclick = () => {
      abreHoja(`<h3 class="g">${esc(f.name)}</h3>${[['rec', 'Lo último primero'], ['az', 'De la A a la Z'], ['nota', 'Mejor nota primero']].map(([v, t]) => `<button class="op" data-o="${v}">${t}${(o.por || 'rec') === v ? `<span class="v">${ICO.ok}</span>` : ''}</button>`).join('')}${k && k.portada ? `<button class="op" data-o="vista">${reja ? ICO.lista + 'Ver como lista' : ICO.foto + 'Ver portadas'}</button>` : ''}${id ? `<button class="op" data-act="estetica" data-id="${id}">${ICO.pincel}Estética de esta carpeta</button><button class="op" data-act="editaCarp" data-id="${id}">${ICO.lapiz}Editar carpeta</button>` : ''}`);
      $$('[data-o]', hoja.s).forEach((b) => { b.onclick = () => { if (b.dataset.o === 'vista') o.lista = !!reja; else o.por = b.dataset.o; AJ.orden[id || '-'] = o; guardaAj(); cierraHoja(); c.pinta(); }; });
    };
    const L = c.look(), hf = tintaHex(f.tinta, L.papel, 1.7); scr.style.cssText = `${colorDe(f.tinta, L)};--cf:${hf};--cfs:${sobreColor(hf)}`;
    scr.innerHTML = `<h1 class="g gran" style="color:var(--c)">${esc(f.name)}</h1>
    ${k && todas.length ? `<div class="est" style="--boli:var(--c);margin-top:-12px"><button data-st="todas" class="${st === 'todas' && !comp ? 'on' : ''}">Todas</button>${k.st.map((s, i) => `<button data-st="${i}" class="${st === String(i) && !comp ? 'on' : ''}">${s} ${todas.filter((n) => n.kind === f.kind && (n.data.st || 0) === i).length || ''}</button>`).join('')}${neg.length > 1 ? `<button data-st="comp" class="${comp ? 'on' : ''}">Comparar</button>` : ''}</div>` : ''}
    ${comp && neg.length > 1 ? htmlComparar(neg) : !ns.length ? `<p class="vacio">${todas.length ? 'Nada por aquí todavía.' : 'Está vacía. Toca el + para apuntar lo primero.'}</p>` : reja ? `<div class="rej">${ns.map((n) => portada(n)).join('')}</div>` : filas(ns, { sinCarp: 1, e: L })}`;
    $$('[data-st]', scr).forEach((b) => { b.onclick = () => { comp = b.dataset.st === 'comp'; if (!comp) st = b.dataset.st; const x = $('.est', scr).scrollLeft; c.pinta(); $('.est', scr).scrollLeft = x; }; });
    if (!$('.flota', c.el)) { const m = document.createElement('button'); m.className = 'flota mas'; m.dataset.act = 'nuevaEn'; m.dataset.id = id || ''; m.setAttribute('aria-label', 'Nueva nota aquí'); m.innerHTML = ICO.mas; m.style.cssText = 'position:absolute;bottom:calc(var(--zb) + 14px);z-index:2'; c.el.append(m); }
    { const m = $('.flota', c.el), h = f.est || !id ? '' : tintaHex(f.tinta, L.papel, 2); m.style.background = h; m.style.color = h ? sobreColor(h) : ''; m.style[L.lado === 'izq' ? 'left' : 'right'] = '24px'; m.style[L.lado === 'izq' ? 'right' : 'left'] = 'auto'; }
    scr.scrollTop = y; pintaImgs(scr);
  };
  c.pinta();
}
function portada(n) {
  const m = n.cover || (mediaDe(n) && mediaDe(n).t === 'img' && mediaDe(n).f), k = kindDe(n);
  return `<button data-act="abre" data-largo="menuNota" data-id="${n.id}" class="${terminada(n) ? 'hecha' : ''}"><span class="cv g">${m ? `<img alt="" data-f="${m}" data-m="1">` : esc(titulo(n).slice(0, 60))}</span><small>${m ? esc(titulo(n)) : k.st ? k.st[n.data.st || 0] : hace(n.updated)}</small></button>`;
}
function htmlComparar(ns) {
  const usados = {};
  return `<p class="agua" style="margin-top:14px">Arriba a la izquierda está lo que más puede dar con menos esfuerzo.</p><div class="comp"><div class="zona"></div><span class="ej" style="left:8px;top:-2px">Más potencial</span><span class="ej" style="right:0;bottom:4px">Más esfuerzo</span>${ns.map((n) => {
    const k = n.data.esf + '/' + n.data.pot, i = usados[k] = (usados[k] || 0) + 1, x = 8 + (n.data.esf - 1) * 21, y = 90 - (n.data.pot - 1) * 19.5 + (i - 1) * 6.5;
    return `<button class="pt ${n.data.esf > 3 ? 'izq' : ''}" style="left:${x}%;top:${y}%" data-act="abre" data-id="${n.id}"><i></i><span>${esc(titulo(n))}</span></button>`; }).join('')}</div>`;
}
ACT.papelera = () => {
  const c = abreCapa('dentro', '<header class="cab"></header><div class="scr"></div>');
  c.pinta = () => { const ns = [...S.notes.values()].filter((n) => n.trashed && seVe(n)).sort((a, b) => b.trashed - a.trashed);
    $('.cab', c.el).innerHTML = `<button class="ico" data-act="atras" aria-label="Volver">${ICO.atras}</button><span class="sp"></span>${ns.length ? '<button class="txt r" data-act="vaciar" style="padding-right:14px">Vaciar</button>' : ''}`;
    $('.scr', c.el).innerHTML = `<h1 class="g gran">Papelera</h1>${ns.length ? '<p class="agua" style="margin-bottom:12px">Lo que tiras se queda aquí 30 días.</p>' : '<p class="vacio">Vacía.</p>'}${filas(ns).replaceAll('data-act="abre"', 'data-act="menuNota"')}`; pintaImgs(c.el); };
  ACT.vaciar = () => { const ns = [...S.notes.values()].filter((n) => n.trashed && seVe(n)); pregunta('Vaciar la papelera', `Vas a borrar para siempre ${plural(ns.length, 'nota', 'notas')}. No se puede deshacer.`, 'Borrar para siempre', () => { for (const n of ns) { S.notes.delete(n.id); DB.del('notes', n.id).catch(falloGuardar); } repinta(); }, true); };
  c.pinta();
};
