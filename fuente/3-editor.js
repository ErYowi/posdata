/* ---------- Editor ---------- */
const Ed = { n: null, c: null, foco: null };
const alto = (ta) => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; };
const URLRE = /\b((?:https?:\/\/|www\.)[^\s<>"]+[^\s<>".,;:!?)])/gi, enlaces = (t) => [...new Set((t || '').match(URLRE) || [])], conHttp = (u) => (/^https?:/i.test(u) ? u : 'https://' + u);
const nomUrl = (u) => { try { const x = new URL(conHttp(u)); return x.hostname.replace(/^www\./, '') + (x.pathname.length > 1 ? decodeURIComponent(x.pathname) : ''); } catch (e) { return u; } };
ACT.abre = (b) => { const n = S.notes.get(b.dataset.id); if (n) abreNota(n); };
ACT.nueva = () => { const l = capas[capas.length - 1], id = l && l.lista && l.lista !== 'todas' ? l.lista : null; abreNota(creaNota({ folder: id }), true); };
function abreNota(n, foco) {
  if (Ed.c) cierraCapa(Ed.c, true); if (!n.blocks.length) n.blocks.push(nuevoP());
  const c = abreCapa('nota', `<div class="scr"><div class="fec"></div><div id="edCab"></div><div id="edBl"></div><button id="edFin" aria-label="Seguir escribiendo" style="display:block;width:100%;height:40vh"></button></div><header class="cab"></header><div class="aba"><div class="herr"><button data-act="bLista" aria-label="Casilla">${ICO.lista}</button><button data-act="bFoto" aria-label="Foto o vídeo">${ICO.foto}</button><button data-act="bDibuja" aria-label="Dibujar">${ICO.dib}</button><button data-act="bMas" aria-label="Adjuntar">${ICO.clip}</button></div><button class="bt nuevo" data-act="otra" aria-label="Nota nueva" style="color:var(--boli)">${ICO.escribe}</button></div>`, {
    nota: n, tope: 60, cierra: () => { Voz.para(); Ed.n = null; Ed.c = null; n.blocks = n.blocks.filter((b, i) => b.t !== 'p' || b.text || i === 0); if (vacia(n)) { if (!n.nueva) { S.notes.delete(n.id); DB.del('notes', n.id).catch(falloGuardar); clearTimeout(pend.get(n.id)); pend.delete(n.id); } } else guarda(n, true); } });
  Ed.n = n; Ed.c = c; Ed.foco = null; Ed.pinta(); const m = () => { if (Ed.c === c) $$('textarea', c.el).forEach(alto); }; setTimeout(m, 90);
  $('#edFin').onclick = () => { let u = n.blocks[n.blocks.length - 1]; if (!u || u.t !== 'p') { u = nuevoP(); n.blocks.push(u); $('#edBl').append(elBl(u)); } const ta = taDe(u.id); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); };
  c.el.addEventListener('focusin', (e) => c.el.classList.toggle('escr', e.target.matches('textarea,input'))); c.el.addEventListener('focusout', () => setTimeout(() => { if (!c.el.contains(document.activeElement)) c.el.classList.remove('escr'); }, 60)); if (foco) $('.tit', c.el).focus({ preventScroll: true });
}
ACT.otra = () => { const f = Ed.n.folder; abreNota(creaNota({ folder: f }), true); };
ACT.listo = () => { if (document.activeElement) document.activeElement.blur(); };
Ed.pinta = () => {
  const n = Ed.n, c = Ed.c; if (!n) return; const f = carpeta(n.folder); $('.cab', c.el).innerHTML = `<button class="bt" data-act="atras" aria-label="Volver">${ICO.atras}</button><div class="tt">${esc(titulo(n))}</div><button class="bt" data-act="menuNota" data-id="${n.id}" aria-label="Opciones">${ICO.puntos}</button><button class="bt ll okt" data-act="listo" aria-label="Terminar de escribir">${ICO.ok}</button>`;
  $('.fec', c.el).innerHTML = `<span>${new Date(n.updated).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}, ${new Date(n.updated).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}</span><button data-act="edCarp" style="${f ? colorDe(f.tinta, FON.nota) : ''}">${ICO.carp}${f ? esc(f.name) : 'Sin carpeta'}</button>`;
  pintaCab(); const bl = $('#edBl'); bl.innerHTML = ''; for (const b of n.blocks) bl.append(elBl(b)); $$('textarea', c.el).forEach(alto); pintaImgs(c.el);
};
ACT.edCarp = () => eligeCarpeta(Ed.n);
function pintaCab() {
  const n = Ed.n, k = kindDe(n), caja = $('#edCab'); caja.innerHTML = `<textarea class="tit" rows="1" placeholder="${k.ph || 'Título'}" enterkeyhint="next" autocapitalize="sentences">${esc(n.title)}</textarea>${k.st ? `<div class="fich">${htmlFicha(n, k)}</div>` : n.cover ? `<div class="fich"><button class="po" data-act="verPort"><img alt="Portada" data-f="${n.cover}"></button></div>` : ''}`;
  const t = $('.tit', caja); t.addEventListener('input', () => { if (/\n/.test(t.value)) t.value = t.value.replace(/\n+/g, ' '); n.title = t.value; alto(t); toca(n); }); t.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); const b = n.blocks.find((x) => x.t === 'p' || x.t === 'todo'); if (b) { const ta = taDe(b.id); ta.focus(); ta.setSelectionRange(0, 0); } else $('#edFin').click(); } }); t.addEventListener('focus', () => { Ed.foco = null; }); t.addEventListener('paste', pegaEn); alto(t); pintaImgs(caja);
}
const estrella = (i, v, pum) => `<button data-v="${i}" class="${i <= v ? 'on' : ''} ${pum && i <= v ? 'pum' : ''}" aria-label="${plural(i, 'estrella', 'estrellas')}">${ICO.estr}</button>`;
function htmlFicha(n, k) {
  const st = Math.min(n.data.st || 0, k.st.length - 1), v = n.data, sel = (id, [lab, ops]) => `<div class="se"><label for="f_${id}">${lab}</label><select id="f_${id}" data-c="${id}"><option value="">Elegir</option>${[...ops, ...(v[id] && !ops.includes(v[id]) ? [v[id]] : [])].map((o) => `<option ${v[id] === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></div>`, paso = (id, lab) => `<div class="se"><label>${lab}</label><div class="pasos"><button class="ico" data-act="fPaso" data-c="${id}" data-d="-1" aria-label="Menos">${ICO.menos}</button><b>${v[id] || 1}</b><button class="ico" data-act="fPaso" data-c="${id}" data-d="1" aria-label="Más">${ICO.mas}</button></div></div>`;
  return `<button class="po" data-act="${n.cover ? 'verPort' : 'wiki'}">${n.cover ? `<img alt="Portada" data-f="${n.cover}">` : `${ICO.busca}Portada`}</button><div class="r">${v.desc ? `<small>${esc(v.desc)}</small>` : ''}<div class="seg">${k.st.map((s, i) => `<button data-act="fSt" data-i="${i}" class="${i === st ? 'on' : ''}">${s}</button>`).join('')}</div>${st > 0 ? `<div class="estre" data-c="nota">${[1, 2, 3, 4, 5].map((i) => estrella(i, v.nota || 0)).join('')}</div>` : ''}${k.cap && st === 1 ? paso('temp', 'Temporada') + paso('cap', 'Capítulo') : ''}${k.donde ? sel('donde', k.donde) : ''}${k.plat ? sel('plat', k.plat) : ''}${[['quien', 'Me la dijo'], ['autor', 'Autor'], ['precio', 'Precio']].filter(([id]) => v[id] || (id === 'autor' && n.kind === 'libro')).map(([id, l]) => `<div class="se"><label for="f_${id}">${l}</label><input id="f_${id}" data-c="${id}" value="${esc(v[id] || '')}" placeholder="Escribir" autocomplete="off" enterkeyhint="done"></div>`).join('')}</div>`;
}
const refFicha = () => { const f = $('.fich'); if (!f) return; f.innerHTML = htmlFicha(Ed.n, kindDe(Ed.n)); pintaImgs(f); };
ACT.fSt = (b) => { const n = Ed.n; n.data.st = +b.dataset.i; n.done = terminada(n); toca(n); refFicha(); };
ACT.fPaso = (b) => { const n = Ed.n, c = b.dataset.c; n.data[c] = Math.max(1, (n.data[c] || 1) + +b.dataset.d); if (c === 'temp' && +b.dataset.d > 0) n.data.cap = 1; toca(n); refFicha(); };
document.addEventListener('click', (e) => { const b = e.target.closest('.estre button'); if (!b || !Ed.n) return; const c = b.parentNode, n = Ed.n, v = +b.dataset.v; n.data.nota = n.data.nota === v ? 0 : v; toca(n); c.innerHTML = [1, 2, 3, 4, 5].map((i) => estrella(i, n.data.nota, 1)).join(''); });
document.addEventListener('input', (e) => { const t = e.target; if (t.matches('.se [data-c]') && Ed.n) { Ed.n.data[t.dataset.c] = t.value; toca(Ed.n); } });
document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('.se input')) e.target.blur(); });

/* ---- Bloques: texto, casillas, fotos, audio y archivos ---- */
const taDe = (id) => $(`#edBl [data-b="${id}"] textarea`), blDe = (id) => Ed.n.blocks.find((b) => b.id === id);
function elBl(b) {
  const d = document.createElement('div'); d.className = 'bl'; d.dataset.b = b.id;
  if (b.t === 'p' || b.t === 'todo') {
    const ta = document.createElement('textarea'); ta.rows = 1; ta.value = b.text || ''; ta.setAttribute('autocapitalize', 'sentences');
    if (b.t === 'todo') { d.classList.add('todo'); if (b.done) d.classList.add('si'); d.innerHTML = `<button class="ck" aria-label="Hecho"><i>${ICO.ok}</i></button>`; $('.ck', d).onclick = () => { b.done = !b.done; d.classList.toggle('si', b.done); toca(Ed.n); }; ta.enterKeyHint = 'next'; } else if (Ed.n.blocks.length === 1) ta.placeholder = 'Escribe…';
    d.append(ta); const en = document.createElement('div'); if (b.t === 'p') d.append(en); const lk = () => { if (b.t === 'p') en.innerHTML = enlaces(b.text).slice(0, 8).map((u) => `<a class="enl" href="${esc(conHttp(u))}" target="_blank" rel="noopener noreferrer">${ICO.enl}<span>${esc(nomUrl(u))}</span></a>`).join(''); }; lk();
    ta.addEventListener('focus', () => { Ed.foco = b.id; }); ta.addEventListener('blur', lk);
    ta.addEventListener('input', () => { b.text = ta.value; if (b.t === 'p' && /^(- |\[\] |\* )/.test(b.text)) { b.t = 'todo'; b.text = b.text.replace(/^(- |\[\] |\* )/, ''); cambia(d, b, 0); } alto(ta); toca(Ed.n); if (ta.selectionEnd === ta.value.length) aLaVista(ta); });
    ta.addEventListener('keydown', (e) => teclas(e, b, ta, d)); ta.addEventListener('paste', pegaEn);
  } else if (b.t === 'img') d.innerHTML = `<button class="img" data-act="verFoto" data-id="${b.id}"><img alt="${b.dib ? 'Dibujo' : 'Foto'}" data-f="${b.f}" ${b.w ? `width="${b.w}" height="${b.h}" style="height:auto"` : ''}></button>`;
  else if (b.t === 'video') d.innerHTML = `<div class="img"><video controls playsinline preload="metadata" data-f="${b.f}"></video></div><button class="txt" data-act="quitaBl" data-id="${b.id}">Quitar vídeo</button>`;
  else if (b.t === 'audio') { d.innerHTML = `<div class="voz"><button class="pl" data-act="oir" data-id="${b.id}" aria-label="Escuchar">${ICO.play}</button><canvas></canvas><time>${mmss(b.dur)}</time><button class="ico" data-act="quitaBl" data-id="${b.id}" aria-label="Quitar">${ICO.x}</button></div>`; requestAnimationFrame(() => Voz.onda($('canvas', d), b, 0)); }
  else if (b.t === 'file') d.innerHTML = `<div class="arch"><button class="arch" data-act="abreArch" data-id="${b.id}">${ICO.arch}<div><b>${esc(b.name)}</b><span class="agua" style="font-size:14px">${peso(b.size)}</span></div></button><button class="ico" data-act="quitaBl" data-id="${b.id}" aria-label="Quitar">${ICO.x}</button></div>`;
  return d;
}
function cambia(d, b, pos) { const e = elBl(b); d.replaceWith(e); const ta = $('textarea', e); if (ta) { alto(ta); if (pos !== undefined) { ta.focus(); ta.setSelectionRange(pos, pos); } } return e; }
function aLaVista(ta) { const s = $('.scr', Ed.c.el), a = ta.getBoundingClientRect().bottom, z = s.getBoundingClientRect().bottom - 74; if (a > z) s.scrollTop += a - z; }
function pon(b, tras, foco) { const n = Ed.n, i = tras ? n.blocks.indexOf(tras) : n.blocks.length - 1; n.blocks.splice(i + 1, 0, b); const e = elBl(b), ant = tras && $(`#edBl [data-b="${tras.id}"]`); if (ant) ant.after(e); else $('#edBl').append(e); const ta = $('textarea', e); if (ta) { alto(ta); if (foco) { ta.focus(); ta.setSelectionRange(0, 0); aLaVista(ta); } } pintaImgs(e); return e; }
function quitaBl(b) { const n = Ed.n; n.blocks = n.blocks.filter((x) => x !== b); const e = $(`#edBl [data-b="${b.id}"]`); if (e) e.remove(); if (!n.blocks.length) { const p = nuevoP(); n.blocks.push(p); $('#edBl').append(elBl(p)); } }
function teclas(e, b, ta, d) {
  const n = Ed.n, i = n.blocks.indexOf(b), a = ta.selectionStart, z = ta.selectionEnd;
  if (e.key === 'Enter' && !e.isComposing && b.t === 'todo') { e.preventDefault(); if (!b.text.trim()) { b.t = 'p'; cambia(d, b, 0); toca(n); return; } const resto = b.text.slice(z); b.text = ta.value = b.text.slice(0, a); alto(ta); pon({ id: uid(), t: 'todo', text: resto, done: false }, b, true); toca(n); }
  else if (e.key === 'Backspace' && a === 0 && z === 0) {
    if (b.t === 'todo') { e.preventDefault(); b.t = 'p'; cambia(d, b, 0); toca(n); return; } const pr = n.blocks[i - 1]; if (!pr) { e.preventDefault(); const t = $('.tit', Ed.c.el); t.focus(); t.setSelectionRange(t.value.length, t.value.length); return; }
    if (pr.t === 'p' || pr.t === 'todo') { e.preventDefault(); const l = pr.text.length; pr.text += (pr.t === 'p' && l && b.text ? '\n' : '') + b.text; quitaBl(b); const p = taDe(pr.id); p.value = pr.text; alto(p); p.focus(); p.setSelectionRange(l, l); toca(n); } else if (!b.text) { e.preventDefault(); quitaBl(b); ta.blur(); }
  }
}
async function pegaEn(e) { const fs = [...((e.clipboardData || {}).files || [])]; if (!fs.length) return; e.preventDefault(); metArchivos(Ed.n, fs); }
ACT.bLista = () => {
  const n = Ed.n, b = Ed.foco && blDe(Ed.foco); if (!b) { const u = n.blocks[n.blocks.length - 1]; if (u && u.t === 'p' && !u.text) { u.t = 'todo'; u.done = false; cambia($(`#edBl [data-b="${u.id}"]`), u, 0); } else pon({ id: uid(), t: 'todo', text: '', done: false }, u, true); return; }
  const d = $(`#edBl [data-b="${b.id}"]`), ta = taDe(b.id), p = ta.selectionStart; if (b.t === 'todo') { b.t = 'p'; cambia(d, b, p); toca(n); return; }
  const ini = b.text.lastIndexOf('\n', p - 1) + 1; let fin = b.text.indexOf('\n', p); if (fin < 0) fin = b.text.length; const antes = b.text.slice(0, ini).replace(/\n$/, ''), lin = b.text.slice(ini, fin), desp = b.text.slice(fin + 1), td = { id: uid(), t: 'todo', text: lin, done: false };
  if (antes) { b.text = antes; ta.value = antes; alto(ta); pon(td, b); } else { const i = n.blocks.indexOf(b); n.blocks[i] = td; d.replaceWith(elBl(td)); alto(taDe(td.id)); } if (desp) pon(nuevoP(desp), td); const t2 = taDe(td.id); t2.focus(); t2.setSelectionRange(p - ini, p - ini); toca(n);
};
function pideArchivos(accept, fn) { const i = document.createElement('input'); i.type = 'file'; i.multiple = true; if (accept) i.accept = accept; i.style.cssText = 'position:fixed;left:-99px;opacity:0'; document.body.append(i); i.addEventListener('change', () => { const f = [...i.files]; i.remove(); if (f.length) fn(f); }); i.addEventListener('cancel', () => i.remove()); i.click(); }
function insMedia(b) {
  const n = Ed.n, act = Ed.foco && blDe(Ed.foco), tras = act || n.blocks[n.blocks.length - 1]; if (tras && tras.t === 'p' && !tras.text) { const i = n.blocks.indexOf(tras), e = $(`#edBl [data-b="${tras.id}"]`); n.blocks[i] = b; const el = elBl(b); e.replaceWith(el); pintaImgs(el); } else pon(b, tras);
  const i = n.blocks.indexOf(b); if (!n.blocks[i + 1]) { const p = nuevoP(); pon(p, b); Ed.foco = p.id; } else Ed.foco = null; toca(n);
}
async function metArchivos(n, fs) {
  for (const f of fs) { try { let b; if (f.size > 150e6) { aviso(`«${f.name}» pesa demasiado. El máximo son 150 MB.`); continue; }
    if (/^image\//.test(f.type) && f.type !== 'image/svg+xml') b = { t: 'img', ...(await guardaFoto(f)) }; else if (/^video\//.test(f.type)) b = { t: 'video', f: await guardaBlob(f, f.name) }; else if (/^audio\//.test(f.type)) b = { t: 'audio', f: await guardaBlob(f, f.name), dur: 0, ond: [] }; else b = { t: 'file', f: await guardaBlob(f, f.name), name: f.name || 'Archivo', size: f.size };
    b.id = uid(); if (Ed.n === n) insMedia(b); else { n.blocks.push(b); guarda(n, true); } } catch (e) { if (e && e.message === 'imagen') aviso(`No se puede abrir «${f.name || 'la imagen'}»`); else falloGuardar(e); } }
}
ACT.bFoto = () => { const n = Ed.n; pideArchivos('image/*,video/*', (f) => metArchivos(n, f)); }; ACT.bDibuja = () => Dibujo.abre(null, (b) => insMedia(b));
ACT.bMas = () => abreHoja(`<h3>Adjuntar</h3><div class="grupo">${op('xVoz', 'onda', 'Grabar audio')}${op('xArch', 'arch', 'Archivo')}${op('xTipo', 'ficha', 'Ficha con portada', Ed.n.kind === 'nota' ? '' : kindDe(Ed.n).n)}</div>`);
ACT.xTipo = () => { menuN = Ed.n; ACT.mTipo(); }; ACT.xVoz = () => Voz.graba(); ACT.xArch = () => { const n = Ed.n; pideArchivos('', (f) => { cierraHoja(); metArchivos(n, f); }); };
ACT.quitaBl = (b) => { const n = Ed.n, x = blDe(b.dataset.id), i = n.blocks.indexOf(x); Voz.para(); quitaBl(x); toca(n); aviso('Quitado', 'Deshacer', () => { n.blocks.splice(Math.min(i, n.blocks.length), 0, x); toca(n); if (Ed.n === n) Ed.pinta(); }); };
ACT.abreArch = async (b) => { const x = blDe(b.dataset.id), r = await DB.get('files', x.f); if (!r) return aviso('El archivo ya no está'); comparte({ files: [new File([r.buf], x.name, { type: r.type })] }); };

/* ---- Portadas (Wikipedia, solo cuando las pides) ---- */
ACT.verPort = () => { const n = Ed.n; abreHoja(`<h3>Portada</h3><div class="grupo"><button class="op" data-act="wiki">${ICO.busca}Buscar otra</button><button class="op" id="pF">${ICO.foto}Elegir una foto mía</button><button class="op r" id="pQ">${ICO.tira}Quitarla</button></div>`); $('#pQ').onclick = () => { n.cover = null; toca(n); cierraHoja(); pintaCab(); }; $('#pF').onclick = () => portadaMia(n); };
function portadaMia(n) { pideArchivos('image/*', async (f) => { cierraHoja(); try { n.cover = (await guardaFoto(f[0])).f; toca(n); if (Ed.n === n) pintaCab(); } catch (e) { aviso('No se puede abrir esa imagen'); } }); }
async function wikiBusca(q, tipo) {
  const api = async (l, p) => { const r = await fetch(`https://${l}.wikipedia.org/w/api.php?` + new URLSearchParams({ action: 'query', format: 'json', formatversion: 2, origin: '*', ...p })); if (!r.ok) throw new Error('wiki'); return ((await r.json()).query || {}).pages || []; };
  const img = { piprop: 'thumbnail', pithumbsize: 500, pilicense: 'any' };
  const es = (await api('es', { generator: 'search', gsrsearch: `${q} ${tipo}`, gsrlimit: 10, prop: 'description|langlinks|pageimages', lllang: 'en', lllimit: 50, ...img })).sort((a, b) => a.index - b.index);
  const en = es.map((p) => ((p.langlinks || [])[0] || {}).title).filter(Boolean); const mapa = new Map();
  if (en.length) for (const p of await api('en', { titles: en.join('|'), prop: 'pageimages', ...img }).catch(() => [])) if (p.thumbnail) mapa.set(p.title, p.thumbnail);
  const pal = norm(q).split(/\s+/).filter((w) => w.length > 2), clave = { 'película': ['pelicula', 'film', 'cortometraje'], 'videojuego': ['juego'], 'libro': ['libro', 'novela', 'obra', 'poema', 'cuento', 'saga', 'manga', 'ensayo'], 'serie de televisión': ['serie', 'anime', 'programa', 'miniserie'] }[tipo] || [];
  return es.map((p) => { const t = mapa.get(((p.langlinks || [])[0] || {}).title), im = t || p.thumbnail, d = p.description || ''; return { t: p.title.replace(/\s*\((película|serie|videojuego|novela|libro|film|miniserie)[^)]*\)$/i, ''), d, im: im && im.source, pts: (clave.some((c) => norm(d).includes(c)) ? 4 : 0) + (pal.some((w) => norm(p.title).includes(w)) ? 3 : 0) + (im ? (im.height > im.width ? 2 : 1) : -3) - p.index * 0.15 }; }).filter((x) => x.im).sort((a, b) => b.pts - a.pts).slice(0, 6);
}
ACT.wiki = () => {
  const n = Ed.n, k = kindDe(n); let cual = 0;
  abreHoja(`<h3>Buscar portada</h3><input class="linea" id="wQ" enterkeyhint="search" autocomplete="off" placeholder="${k.ph}" value="${esc(n.title.trim())}"><div id="wL" class="wl"></div><div class="grupo"><button class="op" id="wM">${ICO.foto}Usar una foto mía</button></div><p style="font-size:14px">Se busca en Wikipedia: solo se envía el título.</p>`);
  $('#wM').onclick = () => portadaMia(n); const l = $('#wL');
  const va = async () => {
    const q = $('#wQ').value.trim(), yo = ++cual; if (!q) { $('#wQ').focus(); return; } l.innerHTML = '<p class="agua" style="padding:20px 6px">Buscando…</p>';
    try {
      const r = await wikiBusca(q, k.wiki || ''); if (yo !== cual) return;
      l.innerHTML = r.length ? '<div class="grupo">' + r.map((x, i) => `<button class="fila" data-w="${i}"><img class="f p" alt="" src="${esc(x.im)}" referrerpolicy="no-referrer"><div class="c"><div class="t">${esc(x.t)}</div><div class="s" >${esc(x.d)}</div></div></button>`).join('') + '</div>' : '<p class="agua" style="padding:20px 6px">No ha salido nada con portada. Prueba con el título original.</p>';
      $$('[data-w]', l).forEach((b) => { b.onclick = async () => { const x = r[b.dataset.w]; b.style.opacity = 0.4; try { const im = await (await fetch(x.im)).blob(); n.cover = (await guardaFoto(im)).f; if (!n.title.trim()) n.title = x.t; if (x.d) n.data.desc = x.d.charAt(0).toUpperCase() + x.d.slice(1); toca(n); cierraHoja(); if (Ed.n === n) pintaCab(); } catch (e) { b.style.opacity = 1; aviso('No se ha podido descargar esa portada. Prueba con otra.'); } }; });
    } catch (e) { if (yo === cual) l.innerHTML = `<p class="agua" style="padding:20px 6px">${navigator.onLine === false ? 'Para buscar portadas hace falta internet.' : 'Wikipedia no responde. Vuelve a intentarlo en un momento.'}</p>`; }
  };
  $('#wQ').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.target.blur(); va(); } }); if (n.title.trim()) va(); else $('#wQ').focus();
};
