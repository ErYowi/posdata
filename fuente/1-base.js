'use strict';
const VERSION = '2.1';
/* ---------- Utilidades ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const DIA = 864e5;
const hoyKey = (t = Date.now()) => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const dias0 = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
const difDias = (t) => Math.round((dias0(Date.now()) - dias0(t)) / DIA);
const fecha = (t, conAno) => new Date(t).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', ...(conAno || new Date(t).getFullYear() !== new Date().getFullYear() ? { year: 'numeric' } : {}) });
function hace(t) {
  const m = Math.floor((Date.now() - t) / 6e4), d = difDias(t);
  if (m < 1) return 'ahora';
  if (m < 60) return `hace ${m} min`;
  if (d <= 0) return `hace ${Math.floor(m / 60)} h`;
  if (d === 1) return 'ayer';
  if (d < 7) return `hace ${d} días`;
  return new Date(t).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', ...(d > 300 ? { year: '2-digit' } : {}) });
}
const mmss = (s) => { s = Math.round(s || 0); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const peso = (b) => (b > 1e6 ? (b / 1e6).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(b / 1e3)) + ' KB');
const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const quieto = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const I = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICO = {
  mas: I('<path d="M12 5v14M5 12h14"/>'), atras: I('<path d="M15 5l-7 7 7 7"/>'), x: I('<path d="M6 6l12 12M18 6L6 18"/>'),
  busca: I('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'),
  ajus: I('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
  mic: I('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0013 0M12 18v3"/>'),
  foto: I('<rect x="3.5" y="5" width="17" height="14" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-4 3.5 2.5L16 12l4.5 4"/>'),
  casa: I('<path d="M4 11l8-7 8 7M6 9.500V20h12V9.500"/>'), red: I('<circle cx="6" cy="7" r="2.300"/><circle cx="18" cy="9" r="2.300"/><circle cx="10" cy="18" r="2.300"/><path d="M8.200 7.500l7.500 1M7 9.200l2.300 6.600M16.500 10.800l-5 5.600"/>'), pincel: I('<path d="M12 4a8 8 0 100 16c1.500 0 2-1 1.600-2.100-.5-1.300.3-2.600 1.800-2.600H17a3 3 0 003-3C20 7.500 16.400 4 12 4z"/><circle cx="8.300" cy="11" r=".8"/><circle cx="12" cy="8" r=".8"/><circle cx="15.700" cy="11" r=".8"/>'),
  dib: I('<path d="M4 20c4 0 3-4 6-4 1.7 0 2.4 1.3 2 2.4M10 14.5L18.4 5a1.9 1.9 0 012.7 2.6L12.5 16"/>'),
  ficha: I('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h8M8 13h8M8 17h4" transform="translate(0 -1)"/>'),
  lista: I('<path d="M4 7l1.6 1.6L8.5 5.5M4 16l1.6 1.6 2.9-3.1M12.5 7.5H20M12.5 16.5H20"/>'),
  ok: I('<path d="M5 12.5l4.5 4.5L19 7.5"/>'), puntos: I('<circle cx="5.5" cy="12" r=".9"/><circle cx="12" cy="12" r=".9"/><circle cx="18.5" cy="12" r=".9"/>'),
  fija: I('<path d="M9 4h6l-.8 6 3.3 3.5h-11L9.800 10zM12 13.500V20"/>'), carp: I('<path d="M3.500 7a2 2 0 012-2h3.800l2 2.500h7.200a2 2 0 012 2V17a2 2 0 01-2 2h-13a2 2 0 01-2-2z"/>'),
  comp: I('<path d="M12 15V4M8 7.500L12 3.500l4 4M6 11.500v7a1.500 1.500 0 001.500 1.500h9a1.500 1.500 0 001.500-1.500v-7"/>'),
  tira: I('<path d="M5 7h14M10 7V4.500h4V7M7 7l.8 12.500h8.400L17 7M10.500 10.500v5.500M13.500 10.500v5.500"/>'),
  reloj: I('<circle cx="12" cy="12" r="8"/><path d="M12 7.500V12l3 2"/>'), cand: I('<rect x="5.500" y="10.500" width="13" height="9.500" rx="2.500"/><path d="M8.500 10.500V8a3.500 3.500 0 017 0v2.500"/>'),
  play: I('<path d="M8.500 5.500v13l10-6.500z" fill="currentColor"/>'), pausa: I('<path d="M9 6v12M15 6v12" stroke-width="2.600"/>'), stop: I('<rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor"/>'),
  clip: I('<path d="M19 11.500l-7.300 7.300a4.400 4.400 0 01-6.200-6.200l7.800-7.800a3 3 0 014.200 4.200l-7.700 7.700a1.500 1.500 0 01-2.100-2.100l6.600-6.600"/>'),
  pega: I('<rect x="6" y="5" width="12" height="15" rx="2.500"/><path d="M9.500 5V3.500h5V5M9.500 11h5M9.500 15h3"/>'), onda: I('<path d="M4 10.500v3M8 7v10M12 4v16M16 8v8M20 10.500v3"/>'),
  estr: I('<path d="M12 4l2.500 5.200 5.700.8-4.100 4 1 5.700L12 17l-5.100 2.700 1-5.700-4.100-4 5.700-.8z"/>'), enl: I('<path d="M10 14a4 4 0 005.700 0l3-3A4 4 0 0013 5.300l-1 1M14 10a4 4 0 00-5.700 0l-3 3A4 4 0 0011 18.700l1-1"/>'),
  menos: I('<path d="M6 12h12"/>'), sube: I('<path d="M12 19V5M6 11l6-6 6 6"/>'), baja: I('<path d="M12 5v14M6 13l6 6 6-6"/>'), lapiz: I('<path d="M4.500 19.500l1-4L16 5a2.100 2.100 0 013 3L8.500 18.500z"/>'),
  deshacer: I('<path d="M8.500 5L4.500 9l4 4M5 9h9a5 5 0 010 10h-3"/>'), rehacer: I('<path d="M15.500 5l4 4-4 4M19 9h-9a5 5 0 000 10h3"/>'),
  goma: I('<path d="M8.500 19.500l-4-4a1.800 1.800 0 010-2.500l8-8a1.800 1.800 0 012.500 0l4.500 4.500a1.800 1.800 0 010 2.500l-7.500 7.500zM8.500 9l7 7M8 19.500h12"/>'),
  flecha: I('<path d="M5 19L19 5M10 5h9v9"/>'), rotu: I('<path d="M9 14.500L15.500 4l4.500 3-6.500 10zM9 14.500l4.500 2.500-2 2.500H6z"/>'), borrar: I('<path d="M9 6h11v12H9l-5.500-6zM12 9.500l5 5M17 9.500l-5 5"/>'), ojo: I('<path d="M4 4l16 16M10 6.200A9 9 0 0112 6c5 0 8.500 6 8.500 6a14 14 0 01-2.700 3.300M6.300 8A14 14 0 003.500 12S7 18 12 18a8 8 0 003.700-.9M10 10.200a2.700 2.700 0 003.800 3.800"/>'),
  letra: I('<path d="M4 18l5-12 5 12M5.700 14h6.600M15.500 18l2.800-7 2.700 7M16.400 15.800h3.800"/>'), arch: I('<path d="M7 3.500h6.500L18 8v10.500a2 2 0 01-2 2H7a2 2 0 01-2-2v-13a2 2 0 012-2zM13 3.500V8.500h5"/>'),
  escribe: I('<path d="M19 12.500V18a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2h5.500"/><path d="M9.500 14.500l.6-2.700 8-8a1.550 1.550 0 012.200 2.200l-8 8z"/>'), sig: I('<path d="M9.500 5.500l6.500 6.500-6.500 6.500"/>'), carpM: I('<path d="M3.500 7a2 2 0 012-2h3.800l2 2.500h7.200a2 2 0 012 2V17a2 2 0 01-2 2h-13a2 2 0 01-2-2zM12 10.800v5M9.500 13.300h5"/>'), todas: I('<path d="M4 13.500V17a2 2 0 002 2h12a2 2 0 002-2v-3.500M4 13.500l2.200-7A2 2 0 018.100 5h7.800a2 2 0 011.900 1.500l2.200 7M4 13.500h4.500a3.500 3.500 0 007 0H20"/>'), rej: I('<rect x="4" y="4" width="6.500" height="6.500" rx="1.800"/><rect x="13.500" y="4" width="6.500" height="6.500" rx="1.800"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="1.800"/><rect x="13.500" y="13.500" width="6.500" height="6.500" rx="1.800"/>'),
};
const TINTAS = [['amarillo', 'Amarillo', '#F2A20C'], ['naranja', 'Naranja', '#F0701A'], ['rojo', 'Rojo', '#E5383B'], ['rosa', 'Rosa', '#E0468B'], ['violeta', 'Violeta', '#8A4FE0'], ['azul', 'Azul', '#2F6BFF'], ['petroleo', 'Turquesa', '#0E9AA7'], ['verde', 'Verde', '#22A35A'], ['negro', 'Gris', '#73737D']];

/* ---------- Fichas con portada ---------- */
const DONDE = ['Netflix', 'HBO Max', 'Prime Video', 'Disney+', 'Movistar+', 'Cine', 'Otro sitio'];
const KINDS = {
  nota: { n: 'Nota normal', pl: 'Notas' },
  peli: { n: 'Película', pl: 'Películas', ph: 'Título de la película', st: ['Pendiente', 'Vista'], fin: [1], wiki: 'película', donde: ['Dónde verla', DONDE] },
  serie: { n: 'Serie', pl: 'Series', ph: 'Título de la serie', st: ['Pendiente', 'Viendo', 'Vista'], fin: [2], wiki: 'serie de televisión', donde: ['Dónde verla', DONDE], cap: 1 },
  juego: { n: 'Juego', pl: 'Juegos', ph: 'Nombre del juego', st: ['Pendiente', 'Jugando', 'Pasado'], fin: [2, 3], wiki: 'videojuego', plat: ['Plataforma', ['Switch', 'iPhone', 'PC', 'PlayStation', 'Xbox', 'Roblox', 'Otra']] },
  libro: { n: 'Libro', pl: 'Libros', ph: 'Título del libro', st: ['Pendiente', 'Leyendo', 'Leído'], fin: [2], wiki: 'libro' },
};
const kindDe = (n) => KINDS[n.kind] || KINDS.nota;

/* ---------- Base de datos (IndexedDB, solo en este móvil) ---------- */
let idb = null;
const DB = {
  abre: () => new Promise((ok, no) => {
    const r = indexedDB.open('posdata', 1);
    r.onupgradeneeded = () => { for (const s of ['notes', 'folders', 'files', 'thumbs']) r.result.createObjectStore(s, { keyPath: 'id' }); r.result.createObjectStore('meta'); };
    r.onsuccess = () => { idb = r.result; idb.onversionchange = () => idb.close(); idb.onclose = () => { idb = null; }; ok(); };
    r.onerror = () => no(r.error); r.onblocked = () => no(new Error('bloqueada'));
  }),
  async tx(store, modo, fn) {
    if (!idb) await DB.abre();
    const intento = () => new Promise((ok, no) => {
      const t = idb.transaction(store, modo); const r = fn(t.objectStore(store));
      t.oncomplete = () => ok(r && 'result' in r ? r.result : undefined);
      t.onerror = t.onabort = () => no(t.error || new Error('tx'));
    });
    // iOS cierra a veces la conexión al volver de segundo plano: se reabre una vez
    try { return await intento(); } catch (e) { if (e && e.name === 'InvalidStateError') { await DB.abre(); return intento(); } throw e; }
  },
  get: (s, k) => DB.tx(s, 'readonly', (o) => o.get(k)), all: (s) => DB.tx(s, 'readonly', (o) => o.getAll()), keys: (s) => DB.tx(s, 'readonly', (o) => o.getAllKeys()),
  put: (s, v, k) => DB.tx(s, 'readwrite', (o) => (k === undefined ? o.put(v) : o.put(v, k))), del: (s, k) => DB.tx(s, 'readwrite', (o) => o.delete(k)),
};
// Modo de prueba: si el navegador no deja guardar, la app funciona en memoria (y lo avisa)
function enMemoria() {
  const m = { notes: new Map(), folders: new Map(), files: new Map(), thumbs: new Map(), meta: new Map() };
  Object.assign(DB, { get: async (s, k) => m[s].get(k), all: async (s) => [...m[s].values()], keys: async (s) => [...m[s].keys()], put: async (s, v, k) => { m[s].set(k === undefined ? v.id : k, v); }, del: async (s, k) => { m[s].delete(k); } });
}
function falloGuardar(e) {
  console.error(e);
  aviso(e && e.name === 'QuotaExceededError' ? 'No queda sitio en el móvil. Borra fotos o archivos y vuelve a intentarlo.' : 'No se ha podido guardar. Cierra la app y ábrela otra vez.');
}

/* ---------- Estado ---------- */
const S = { notes: new Map(), folders: [], libre: false };
const AJ0 = { modo: 'auto', tinta: '#F2A20C', fondo: { t: 'no', c: ['#1E4BFF', '#E5254B'], f: 'v', mov: false }, tarj: 'normal', mios: [], fondoF: null, velo: 0.7, k: 1, vista: 'lista', por: 'edit', rescate: true, copia: 0, inicio: 0 };
let AJ = { ...AJ0 };
const HEX = /^#[0-9a-f]{6}$/i, idOk = (v) => (typeof v === 'string' && /^[\w-]{1,40}$/.test(v) ? v : null), num = (v, a, b, d) => (typeof v === 'number' && Number.isFinite(v) ? clamp(v, a, b) : d);
function sanaF(f) { if (!f || !['no', 'liso', 'dif', 'foto'].includes(f.t) || !Array.isArray(f.c)) return null; const c = f.c.filter((x) => HEX.test(x)).slice(0, 5); if (c.length < (f.t === 'dif' ? 2 : 1)) return null; return { t: f.t, c, f: ['v', 'd', 'r', 'm'].includes(f.f) ? f.f : 'v', mov: f.mov === true }; }
function leeAj(a) { // también entiende los ajustes de la versión 1
  a = a && typeof a === 'object' ? a : {}; const o = { ...AJ0 }, e = a.est && typeof a.est === 'object' ? a.est : null;
  if (['auto', 'claro', 'oscuro'].includes(a.modo)) o.modo = a.modo; if (HEX.test(a.tinta)) o.tinta = a.tinta; o.fondoF = idOk(a.fondoF) || (e && e.fondo === 'foto' ? idOk(e.fondoF) : null); o.fondo = sanaF(a.fondo) || { ...AJ0.fondo, t: o.fondoF ? 'foto' : 'no' }; o.tarj = a.tarj === 'cristal' || HEX.test(a.tarj) ? a.tarj : 'normal'; o.mios = (Array.isArray(a.mios) ? a.mios : []).filter((m) => m && Array.isArray(m.c) && m.c.length > 1 && m.c.every((c) => HEX.test(c))).map((m) => ({ c: m.c.slice(0, 5), f: 'vdrm'.includes(m.f) && m.f ? m.f : 'v' })).slice(0, 60); o.velo = num(a.velo, 0.3, 0.95, 0.7); o.k = num(a.k, 0.88, 1.3, 1);
  if (a.vista === 'rejilla') o.vista = 'rejilla'; if (['edit', 'crea', 'az'].includes(a.por)) o.por = a.por; o.rescate = a.rescate !== false && a.rescate !== 0; o.copia = +a.copia || 0; o.inicio = +a.inicio || 0; return o;
}
const guardaAj = () => DB.put('meta', AJ, 'ajustes').catch(falloGuardar);
// Notas de la versión 1: los tipos que ya no existen pasan a texto, sin perder nada
function alDia(n) {
  n.data = n.data && typeof n.data === 'object' ? n.data : {}; n.links = n.links || []; n.resc = n.resc || { at: 0, n: 0 }; n.blocks = Array.isArray(n.blocks) ? n.blocks : []; if (KINDS[n.kind]) return false;
  const lab = { negocio: ['Idea', 'Probando', 'En marcha', 'Descartada'], sitio: ['Quiero ir', 'He ido'], compra: ['La quiero', 'Comprada'] }[n.kind], nom = { pot: 'Potencial', esf: 'Esfuerzo', paso: 'Siguiente paso', coste: 'Para empezar', lugar: 'Dónde está', quien: 'Me lo dijo', precio: 'Precio', tienda: 'Tienda', nota: 'Mi nota' }, ls = []; if (lab && n.data.st) ls.push('Estado: ' + lab[n.data.st]);
  for (const k in nom) if (n.data[k]) ls.push(`${nom[k]}: ${n.data[k]}${['pot', 'esf', 'nota'].includes(k) ? ' de 5' : ''}`); if (lab && n.data.st && ((n.kind === 'negocio' && n.data.st > 1) || n.kind !== 'negocio')) n.done = true;
  if (ls.length) n.blocks.unshift({ id: uid(), t: 'p', text: ls.join('\n') }); n.v1 = { kind: n.kind, data: n.data }; n.kind = 'nota'; n.data = {}; return true;
}
const carpeta = (id) => S.folders.find((f) => f.id === id) || null;
const esSecreta = (n) => { const f = carpeta(n.folder); return !!(f && f.secret); };
const seVe = (n) => !!n && (S.libre || !esSecreta(n)); // lo secreto no sale en ningún sitio mientras esté cerrado
const visibles = () => [...S.notes.values()].filter((n) => !n.trashed && seVe(n));
const enPapelera = () => [...S.notes.values()].filter((n) => n.trashed && seVe(n)).sort((a, b) => b.trashed - a.trashed);
const carpetasVis = () => S.folders.filter((f) => S.libre || !f.secret).sort((a, b) => a.orden - b.orden);
const terminada = (n) => { const k = kindDe(n); return k.st ? k.fin.includes(n.data.st || 0) : !!n.done; };
const textoDe = (n) => n.blocks.filter((b) => b.text).map((b) => b.text).join('\n');
const mediaDe = (n) => n.blocks.find((b) => b.t === 'img');
function titulo(n) {
  const t = (n.title || '').trim(); if (t) return t; const l = textoDe(n).split('\n').map((x) => x.trim()).find(Boolean); if (l) return l.length > 90 ? l.slice(0, 88).trimEnd() + '…' : l;
  const b = n.blocks.find((x) => x.f); if (!b) return n.cover ? kindDe(n).n : 'Nota nueva'; return b.t === 'audio' ? 'Audio' : b.t === 'file' ? b.name : b.t === 'video' ? 'Vídeo' : b.dib ? 'Dibujo' : 'Foto';
}
function resumen(n) {
  const ls = textoDe(n).split('\n').map((x) => x.trim()).filter(Boolean); if (!(n.title || '').trim()) ls.shift(); const td = n.blocks.filter((b) => b.t === 'todo' && b.text);
  if (td.length > 1) return `${td.filter((b) => b.done).length} de ${td.length} hechas`; if (ls.length) return ls.join(' ').slice(0, 140); if (n.data.desc) return n.data.desc; const f = n.blocks.filter((b) => b.t === 'img').length; return f ? plural(f, 'foto', 'fotos') : 'Sin más texto';
}
const vacia = (n) => !(n.title || '').trim() && !n.cover && !n.blocks.some((b) => (b.text || '').trim() || b.f) && !Object.entries(n.data).some(([k, v]) => k !== 'st' && v);
const nuevoP = (text = '') => ({ id: uid(), t: 'p', text });
function creaNota(o = {}) { const f = carpeta(o.folder), now = Date.now(); return { id: uid(), title: '', blocks: [nuevoP()], folder: null, kind: (f && KINDS[f.kind] && f.kind) || 'nota', data: {}, pin: false, done: false, created: now, updated: now, trashed: 0, links: [], cover: null, resc: { at: 0, n: 0 }, ...o, nueva: true }; }
const pend = new Map();
function guarda(n, ya) {
  if (n.nueva) { if (vacia(n)) return; delete n.nueva; } S.notes.set(n.id, n); clearTimeout(pend.get(n.id));
  const f = () => { pend.delete(n.id); DB.put('notes', n).catch(falloGuardar); }; if (ya) f(); else pend.set(n.id, setTimeout(f, 350));
}
const toca = (n) => { n.updated = Date.now(); guarda(n); };
function vuelca() { for (const id of [...pend.keys()]) { const n = S.notes.get(id); if (n) guarda(n, true); } }
const guardaCarp = (f) => DB.put('folders', f).catch(falloGuardar);

/* ---------- Archivos y fotos ---------- */
const urls = new Map();
async function urlDe(fid, mini) {
  if (!fid) return ''; const k = (mini ? 'm' : 'f') + fid; if (urls.has(k)) return urls.get(k);
  let r = mini ? await DB.get('thumbs', fid) : null; if (!r) r = await DB.get('files', fid); if (!r) return '';
  if (urls.has(k)) return urls.get(k);
  const u = URL.createObjectURL(new Blob([r.buf], { type: r.type })); urls.set(k, u); return u;
}
function olvidaUrl(fid) { for (const p of 'mf') { const u = urls.get(p + fid); if (u) URL.revokeObjectURL(u); urls.delete(p + fid); } }
function pintaImgs(r = document) {
  for (const el of $$('[data-f]', r)) { const f = el.dataset.f, m = el.dataset.m; el.removeAttribute('data-f'); urlDe(f, m).then((u) => { if (u) el.src = u; else el.style.visibility = 'hidden'; }).catch(() => {}); }
}
const cargaImg = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('imagen')); i.src = src; });
const aBlob = (cv, tipo = 'image/jpeg', q = 0.86) => new Promise((ok, no) => cv.toBlob((b) => (b ? ok(b) : no(new Error('blob'))), tipo, q));
function encoge(img, max) {
  const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, e = Math.min(1, max / Math.max(w, h));
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * e)); c.height = Math.max(1, Math.round(h * e));
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height); return c;
}
async function guardaBlob(blob, name = '') { const id = uid(); await DB.put('files', { id, type: blob.type || 'application/octet-stream', name, buf: await blob.arrayBuffer() }); return id; }
async function guardaLienzo(cv) {
  const f = await guardaBlob(await aBlob(cv)); const m = await aBlob(encoge(cv, 420), 'image/jpeg', 0.8);
  await DB.put('thumbs', { id: f, type: 'image/jpeg', buf: await m.arrayBuffer() }); return { f, w: cv.width, h: cv.height };
}
async function guardaFoto(blob) {
  const u = URL.createObjectURL(blob);
  try { return await guardaLienzo(encoge(await cargaImg(u), 2000)); } finally { URL.revokeObjectURL(u); }
}
// Al arrancar: fuera la papelera de más de 30 días y los archivos que ya no usa nadie
async function limpia(claves) {
  for (const n of [...S.notes.values()]) if (n.trashed && Date.now() - n.trashed > 30 * DIA) { S.notes.delete(n.id); await DB.del('notes', n.id); }
  const usa = new Set([AJ.fondoF].filter(Boolean)); for (const n of S.notes.values()) { if (n.cover) usa.add(n.cover); for (const b of n.blocks) { if (b.f) usa.add(b.f); if (b.base) usa.add(b.base); } }
  for (const k of claves) if (!usa.has(k)) { await DB.del('files', k); await DB.del('thumbs', k); }
}
