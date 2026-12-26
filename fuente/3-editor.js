/* ---------- Editor de notas ---------- */
const Ed = { n: null, c: null, foco: null };
const alto = (ta) => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; };
const URLRE = /\b((?:https?:\/\/|www\.)[^\s<>"]+[^\s<>".,;:!?)])/gi;
const enlaces = (t) => [...new Set((t || '').match(URLRE) || [])];
const conHttp = (u) => (/^https?:/i.test(u) ? u : 'https://' + u);
const nomUrl = (u) => { try { const x = new URL(conHttp(u)); return x.hostname.replace(/^www\./, '') + (x.pathname.length > 1 ? decodeURIComponent(x.pathname) : ''); } catch (e) { return u; } };

ACT.abre = (b) => { const n = S.notes.get(b.dataset.id); if (n) abreNota(n); };
ACT.nueva = () => abreNota(creaNota(), 'tit');
ACT.nuevaEn = (b) => abreNota(creaNota({ folder: b.dataset.id || null }), 'tit');
ACT.rapVoz = () => { abreNota(creaNota()); Dic.empieza(); };
ACT.rapFoto = () => { const n = creaNota(); pideArchivos('image/*,video/*', async (fs) => { abreNota(n); await metArchivos(n, fs); }); };
ACT.rapDib = () => { const n = creaNota(); Dibujo.abre(null, (b) => { abreNota(n); insMedia(b); }); };
ACT.rapFicha = () => {
  abreHoja(`<h3 class="g">¿Qué apuntas?</h3>${Object.entries(KINDS).filter(([k]) => k !== 'nota').map(([k, v]) => `<button class="op" data-act="rapTipo" data-k="${k}">${v.n}</button>`).join('')}`);
};
ACT.rapTipo = (b) => { const k = b.dataset.k, f = carpetasVis().find((x) => x.kind === k); cierraHoja(true); abreNota(creaNota({ kind: k, folder: f ? f.id : null }), 'tit'); };

function abreNota(n, foco) {
  if (Ed.c) cierraCapa(Ed.c, true); // una sola nota abierta a la vez
  const c = abreCapa('nota', `<header class="cab"></header><div class="scr"><div id="edCab"></div><div id="edBl"></div><footer class="pie" id="edPie"></footer><button id="edFin" aria-label="Seguir escribiendo" style="display:block;width:100%;height:34vh"></button></div><div id="edCin"></div><div class="barra" id="edBar"></div>`, {
    nota: n, look: () => lookNota(n), cierra: () => { Dic.para(); Voz.para(); Ed.n = null; Ed.c = null; n.blocks = n.blocks.filter((b, i) => b.t !== 'p' || b.text || i === 0); if (vacia(n)) { if (!n.nueva) { S.notes.delete(n.id); DB.del('notes', n.id).catch(falloGuardar); clearTimeout(pend.get(n.id)); pend.delete(n.id); } } else guarda(n, true); } });
  Ed.n = n; Ed.c = c; Ed.foco = null; Ed.pinta(); barra(); const mideT = () => { if (Ed.c === c) $$('textarea', c.el).forEach(alto); }; for (const ms of [80, 500]) setTimeout(mideT, ms); if (document.fonts) document.fonts.ready.then(mideT); // la letra puede llegar un pelín después
  $('#edFin').onclick = () => { let u = n.blocks[n.blocks.length - 1]; if (!u || u.t !== 'p') { u = nuevoP(); n.blocks.push(u); $('#edBl').append(elBl(u)); } const ta = taDe(u.id); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); };
  if (foco === 'tit') $('.tit', c.el).focus({ preventScroll: true });
}
Ed.pinta = () => {
  const n = Ed.n, c = Ed.c; if (!n) return; viste(c.el, c.look()); const f = carpeta(n.folder), k = kindDe(n);
  $('.cab', c.el).innerHTML = `<button class="ico" data-act="atras" aria-label="Volver">${ICO.atras}</button><button class="donde" data-act="edCarp" style="${f ? colorDe(f.tinta, Ed.c.look()) : ''}"><span>${f ? esc(f.name) : 'Sin carpeta'}</span></button><span class="sp"></span>${n.pin ? `<span class="ico" style="color:var(--boli)">${ICO.fija}</span>` : ''}<button class="ico" data-act="menuNota" data-id="${n.id}" aria-label="Opciones">${ICO.puntos}</button>`;
  pintaCab(); const bl = $('#edBl'); bl.innerHTML = ''; for (const b of n.blocks) bl.append(elBl(b)); $$('textarea', c.el).forEach(alto); pintaPie(); pintaCinta(); pintaImgs(c.el);
};
ACT.edCarp = () => eligeCarpeta(Ed.n);
function pintaCab() {
  const n = Ed.n, k = kindDe(n), caja = $('#edCab');
  caja.innerHTML = `${k.portada || n.cover ? `<div class="port">${n.cover ? `<button class="img" data-act="verPort"><img alt="Portada" data-f="${n.cover}"></button>` : ''}${k.portada ? `<div><button class="txt" data-act="wiki">${ICO.busca}${n.cover ? 'Cambiar' : 'Buscar portada'}</button></div>` : ''}</div>` : ''}
  <textarea class="tit g" rows="1" placeholder="${k.ph}" enterkeyhint="next" autocapitalize="sentences">${esc(n.title)}</textarea>${n.data.desc ? `<div class="desc">${esc(n.data.desc)}</div>` : ''}${k.st ? `<div class="fich">${htmlFicha(n, k)}</div>` : ''}`;
  const t = $('.tit', caja); t.addEventListener('input', () => { if (/\n/.test(t.value)) t.value = t.value.replace(/\n+/g, ' '); n.title = t.value; alto(t); toca(n); pintaCinta(); });
  t.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); const b = n.blocks.find((x) => x.t === 'p' || x.t === 'todo'); if (b) { const ta = taDe(b.id); ta.focus(); ta.setSelectionRange(0, 0); } else $('#edFin').click(); } });
  t.addEventListener('focus', () => { Ed.foco = null; }); t.addEventListener('paste', pegaEn); alto(t); pintaImgs(caja);
}
const estrella = (i, v, pum) => `<button data-v="${i}" class="${i <= v ? 'on' : ''} ${pum && i <= v ? 'pum' : ''}" aria-label="${plural(i, 'estrella', 'estrellas')}">${ICO.estr}</button>`;
function htmlFicha(n, k) {
  const st = n.data.st || 0;
  return `<div class="est">${k.st.map((s, i) => `<button data-act="fSt" data-i="${i}" class="${i === st ? 'on' : ''}">${s}</button>`).join('')}</div>` + k.f.map(([id, lab, tipo, x]) => {
    const v = n.data[id];
    if (tipo === 'estrellas') return st >= x ? `<div class="camp"><span class="l">${lab}</span><div class="estre" data-c="${id}">${[1, 2, 3, 4, 5].map((i) => estrella(i, v || 0)).join('')}</div></div>` : '';
    if (tipo === 'pasos') return st === 1 ? `<div class="camp"><span class="l">${lab}</span><div class="pasos"><button class="ico" data-act="fPaso" data-c="${id}" data-d="-1" aria-label="Menos">${ICO.menos}</button><b>${v || 1}</b><button class="ico" data-act="fPaso" data-c="${id}" data-d="1" aria-label="Más">${ICO.mas}</button></div></div>` : '';
    if (tipo === 'chips') return `<div class="camp col"><span class="l">${lab}</span><div class="chips">${x.map((o) => `<button class="chip ${v === o ? 'on' : ''}" data-act="fChip" data-c="${id}" data-v="${o}">${o}</button>`).join('')}</div></div>`;
    if (tipo === 'escala') return `<div class="camp"><span class="l">${lab}</span><div class="esc">${[1, 2, 3, 4, 5].map((i) => `<button data-act="fEsc" data-c="${id}" data-v="${i}" class="${i <= (v || 0) ? 'on' : ''}" aria-label="${lab} ${i} de 5"><i></i></button>`).join('')}</div></div>`;
    return `<div class="camp"><label for="f_${id}">${lab}</label><input id="f_${id}" data-c="${id}" value="${esc(v || '')}" placeholder="${x}" autocomplete="off" enterkeyhint="done">${tipo === 'lugar' ? `<button class="txt" data-act="fMapa">Mapa</button>` : ''}</div>`;
  }).join('');
}
const refFicha = () => { const f = $('.fich'); if (!f) return; const xs = $$('.est,.chips', f).map((e) => e.scrollLeft); f.innerHTML = htmlFicha(Ed.n, kindDe(Ed.n)); $$('.est,.chips', f).forEach((e, i) => { e.scrollLeft = xs[i] || 0; }); };
ACT.fSt = (b) => { const n = Ed.n; n.data.st = +b.dataset.i; n.done = terminada(n); toca(n); refFicha(); };
ACT.fPaso = (b) => { const n = Ed.n, c = b.dataset.c; n.data[c] = Math.max(1, (n.data[c] || 1) + +b.dataset.d); if (c === 'temp' && +b.dataset.d > 0) n.data.cap = 1; toca(n); refFicha(); };
ACT.fChip = (b) => { const n = Ed.n, c = b.dataset.c; n.data[c] = n.data[c] === b.dataset.v ? '' : b.dataset.v; toca(n); refFicha(); };
ACT.fEsc = (b) => { const n = Ed.n, c = b.dataset.c, v = +b.dataset.v; n.data[c] = n.data[c] === v ? 0 : v; toca(n); refFicha(); };
ACT.fMapa = () => { const q = ($('#f_lugar').value + ' ' + Ed.n.title).trim(); if (q) window.open('https://maps.apple.com/?q=' + encodeURIComponent(q), '_blank', 'noopener'); };
document.addEventListener('click', (e) => { const b = e.target.closest('.estre button'); if (!b || !Ed.n) return; const c = b.parentNode, n = Ed.n, id = c.dataset.c, v = +b.dataset.v; n.data[id] = n.data[id] === v ? 0 : v; toca(n); c.innerHTML = [1, 2, 3, 4, 5].map((i) => estrella(i, n.data[id], 1)).join(''); });
document.addEventListener('input', (e) => { const t = e.target; if (t.matches('.camp input[data-c]') && Ed.n) { Ed.n.data[t.dataset.c] = t.value; toca(Ed.n); } });
document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('.camp input')) e.target.blur(); });

/* ---- Bloques: texto, casillas, fotos, voz y archivos ---- */
const taDe = (id) => $(`#edBl [data-b="${id}"] textarea`);
const blDe = (id) => Ed.n.blocks.find((b) => b.id === id);
function elBl(b) {
  const d = document.createElement('div'); d.className = 'bl'; d.dataset.b = b.id;
  if (b.t === 'p' || b.t === 'todo') {
    const ta = document.createElement('textarea'); ta.rows = 1; ta.value = b.text || ''; ta.setAttribute('autocapitalize', 'sentences');
    if (b.t === 'todo') { d.classList.add('todo'); if (b.done) d.classList.add('si'); d.innerHTML = `<button class="ck" aria-label="Hecho"><i>${ICO.ok}</i></button>`; $('.ck', d).onclick = () => { b.done = !b.done; d.classList.toggle('si', b.done); toca(Ed.n); }; ta.placeholder = 'Cosa por hacer'; ta.enterKeyHint = 'next'; }
    else if (Ed.n.blocks.length === 1) ta.placeholder = 'Añade lo que quieras';
    d.append(ta); const en = document.createElement('div'); en.className = 'enls'; if (b.t === 'p') d.append(en); const lk = () => { if (b.t === 'p') en.innerHTML = enlaces(b.text).slice(0, 8).map((u) => `<a class="enl" href="${esc(conHttp(u))}" target="_blank" rel="noopener noreferrer">${ICO.enl}<span>${esc(nomUrl(u))}</span></a>`).join(''); }; lk();
    ta.addEventListener('focus', () => { Ed.foco = b.id; }); ta.addEventListener('blur', lk);
    ta.addEventListener('input', () => { b.text = ta.value; if (b.t === 'p' && /^(- |\[\] |\* )/.test(b.text)) { b.t = 'todo'; b.text = b.text.replace(/^(- |\[\] |\* )/, ''); cambia(d, b, 0); } alto(ta); toca(Ed.n); if (ta.selectionEnd === ta.value.length) aLaVista(ta); pintaCinta(); });
    ta.addEventListener('keydown', (e) => teclas(e, b, ta, d)); ta.addEventListener('paste', pegaEn);
  } else if (b.t === 'img') { d.innerHTML = `<button class="img" data-act="verFoto" data-id="${b.id}"><img alt="${b.dib ? 'Dibujo' : 'Foto'}" data-f="${b.f}" ${b.w ? `width="${b.w}" height="${b.h}" style="height:auto"` : ''}></button>`; }
  else if (b.t === 'video') d.innerHTML = `<div class="img"><video controls playsinline preload="metadata" data-f="${b.f}"></video></div><button class="txt m" data-act="quitaBl" data-id="${b.id}">Quitar vídeo</button>`;
  else if (b.t === 'audio') { d.innerHTML = `<div class="voz" data-largo="menuVoz" data-id="${b.id}"><button class="pl" data-act="oir" data-id="${b.id}" aria-label="Escuchar">${ICO.play}</button><canvas></canvas><time>${mmss(b.dur)}</time><button class="ico" data-act="quitaBl" data-id="${b.id}" aria-label="Quitar">${ICO.x}</button></div>`; requestAnimationFrame(() => Voz.onda($('canvas', d), b, 0)); }
  else if (b.t === 'file') d.innerHTML = `<div class="arch"><button class="arch" style="padding:0;min-width:0;flex:1" data-act="abreArch" data-id="${b.id}">${ICO.arch}<div><b>${esc(b.name)}</b><span class="agua" style="font-size:15px">${peso(b.size)}</span></div></button><button class="ico" data-act="quitaBl" data-id="${b.id}" aria-label="Quitar">${ICO.x}</button></div>`;
  return d;
}
function cambia(d, b, pos) { const e = elBl(b); d.replaceWith(e); const ta = $('textarea', e); if (ta) { alto(ta); if (pos !== undefined) { ta.focus(); ta.setSelectionRange(pos, pos); } } return e; }
function aLaVista(ta) { const s = $('.scr', Ed.c.el), a = ta.getBoundingClientRect().bottom, z = s.getBoundingClientRect().bottom - 18; if (a > z) s.scrollTop += a - z; }
function pon(b, tras, foco) { // inserta un bloque detrás de otro
  const n = Ed.n, i = tras ? n.blocks.indexOf(tras) : n.blocks.length - 1; n.blocks.splice(i + 1, 0, b); const e = elBl(b), ant = tras && $(`#edBl [data-b="${tras.id}"]`); if (ant) ant.after(e); else $('#edBl').append(e);
  const ta = $('textarea', e); if (ta) { alto(ta); if (foco) { ta.focus(); ta.setSelectionRange(0, 0); aLaVista(ta); } } pintaImgs(e); return e;
}
function quitaBl(b) { const n = Ed.n; n.blocks = n.blocks.filter((x) => x !== b); const e = $(`#edBl [data-b="${b.id}"]`); if (e) e.remove(); if (!n.blocks.length) { const p = nuevoP(); n.blocks.push(p); $('#edBl').append(elBl(p)); } }
function teclas(e, b, ta, d) {
  const n = Ed.n, i = n.blocks.indexOf(b), a = ta.selectionStart, z = ta.selectionEnd;
  if (e.key === 'Enter' && !e.isComposing && b.t === 'todo') {
    e.preventDefault(); if (!b.text.trim()) { b.t = 'p'; cambia(d, b, 0); toca(n); return; }
    const resto = b.text.slice(z); b.text = ta.value = b.text.slice(0, a); alto(ta); pon({ id: uid(), t: 'todo', text: resto, done: false }, b, true); toca(n);
  } else if (e.key === 'Backspace' && a === 0 && z === 0) {
    if (b.t === 'todo') { e.preventDefault(); b.t = 'p'; cambia(d, b, 0); toca(n); return; }
    const pr = n.blocks[i - 1]; if (!pr) return;
    if (pr.t === 'p' || pr.t === 'todo') { e.preventDefault(); const l = pr.text.length; pr.text += (pr.t === 'p' && l && b.text ? '\n' : '') + b.text; quitaBl(b); const p = taDe(pr.id); p.value = pr.text; alto(p); p.focus(); p.setSelectionRange(l, l); toca(n); }
    else if (!b.text) { e.preventDefault(); quitaBl(b); ta.blur(); }
  }
}
async function pegaEn(e) { const fs = [...((e.clipboardData || {}).files || [])]; if (!fs.length) return; e.preventDefault(); metArchivos(Ed.n, fs); }

function pintaPie() {
  const n = Ed.n, l = n.links.map((id) => S.notes.get(id)).filter((x) => x && !x.trashed && seVe(x));
  $('#edPie').innerHTML = `${l.length ? `<div>Unida con</div>${l.map((x) => `<button class="txt" data-act="abre" data-id="${x.id}">${esc(titulo(x))}</button>`).join('')}<br>` : ''}Apuntada el ${fecha(n.created)}${n.resc.cita ? `. Volverá el ${fecha(n.resc.at)}` : ''}.`;
}
function pintaCinta() {
  const n = Ed.n, c = $('#edCin'); if (!c || !n) return;
  const ta = document.activeElement, m = ta && ta.matches && ta.matches('.nota textarea') ? ta.value.slice(0, ta.selectionStart).match(/(?:^|[\s(])#([\p{L}\p{N}_-]*)$/u) : null;
  if (m) { // etiquetas que ya existen
    const q = norm(m[1]), cu = new Map(); for (const x of visibles()) if (x !== n) for (const t of tagsDe(x)) cu.set(t, (cu.get(t) || 0) + 1);
    const ts = [...cu].filter(([t]) => t.startsWith(q) && t !== q).sort((a, b) => b[1] - a[1]).slice(0, 12);
    if (ts.length) { c.innerHTML = `<div class="cinta">${ts.map(([t]) => `<button data-act="ponTag" data-t="${esc(t)}" style="color:var(--boli)">#${esc(t)}</button>`).join('')}</div>`; c.dataset.v = 'tag'; return; }
  }
  const v = !n.folder && carpetasVis().length ? 'carp' : ''; if (c.dataset.v === v && v !== '') return; c.dataset.v = v;
  c.innerHTML = v ? `<div class="cinta">${carpetasVis().map((f) => `<button data-act="cinCarp" data-id="${f.id}" style="${colorDe(f.tinta, Ed.c.look())}">${esc(f.name)}</button>`).join('')}</div>` : '';
}
ACT.ponTag = (b) => { const ta = document.activeElement; if (!ta || !ta.matches('textarea')) return; const p = ta.selectionStart, a = ta.value.slice(0, p).replace(/#([\p{L}\p{N}_-]*)$/u, '#' + b.dataset.t + ' '); ta.value = a + ta.value.slice(p); ta.setSelectionRange(a.length, a.length); ta.dispatchEvent(new Event('input', { bubbles: true })); };
ACT.cinCarp = (b) => { const act = document.activeElement, enT = act && act.matches('.tit'), p = enT ? act.selectionStart : 0, foco = Ed.foco; meteEn(Ed.n, b.dataset.id); $('#edCin').dataset.v = ''; Ed.pinta(); const t = enT ? $('.tit', Ed.c.el) : foco && taDe(foco); if (t) { t.focus({ preventScroll: true }); if (enT) t.setSelectionRange(p, p); } };

function barra() {
  const b = $('#edBar'); if (!b) return;
  if (Dic.on) { b.innerHTML = `<div class="oye"><div class="ond">${'<i></i>'.repeat(5)}</div><span id="dicMsg">Te escucho</span><button class="txt parar" data-act="dicPara">Parar</button></div>`; return; }
  b.innerHTML = `<button class="ico" data-act="bLista" aria-label="Casilla">${ICO.lista}</button><button class="ico" data-act="bFoto" aria-label="Foto o vídeo">${ICO.foto}</button><button class="ico mic" data-act="bDicta" aria-label="Dictar">${ICO.mic}</button><button class="ico" data-act="bDibuja" aria-label="Dibujar">${ICO.dib}</button><button class="ico" data-act="bMas" aria-label="Más">${ICO.mas}</button>`;
}
ACT.bLista = () => {
  const n = Ed.n, b = Ed.foco && blDe(Ed.foco);
  if (!b) { const u = n.blocks[n.blocks.length - 1]; if (u && u.t === 'p' && !u.text) { u.t = 'todo'; u.done = false; cambia($(`#edBl [data-b="${u.id}"]`), u, 0); } else pon({ id: uid(), t: 'todo', text: '', done: false }, u, true); return; }
  const d = $(`#edBl [data-b="${b.id}"]`), ta = taDe(b.id), p = ta.selectionStart;
  if (b.t === 'todo') { b.t = 'p'; cambia(d, b, p); toca(n); return; }
  const ini = b.text.lastIndexOf('\n', p - 1) + 1; let fin = b.text.indexOf('\n', p); if (fin < 0) fin = b.text.length;
  const antes = b.text.slice(0, ini).replace(/\n$/, ''), lin = b.text.slice(ini, fin), desp = b.text.slice(fin + 1), td = { id: uid(), t: 'todo', text: lin, done: false };
  if (antes) { b.text = antes; ta.value = antes; alto(ta); pon(td, b); } else { const i = n.blocks.indexOf(b); n.blocks[i] = td; d.replaceWith(elBl(td)); alto(taDe(td.id)); }
  if (desp) pon(nuevoP(desp), td); const t2 = taDe(td.id); t2.focus(); t2.setSelectionRange(p - ini, p - ini); toca(n);
};
function pideArchivos(accept, fn) { const i = document.createElement('input'); i.type = 'file'; i.multiple = true; if (accept) i.accept = accept; i.style.cssText = 'position:fixed;left:-99px;opacity:0'; document.body.append(i); i.addEventListener('change', () => { const f = [...i.files]; i.remove(); if (f.length) fn(f); }); i.addEventListener('cancel', () => i.remove()); i.click(); }
function insMedia(b) {
  const n = Ed.n, act = Ed.foco && blDe(Ed.foco); let tras = act || n.blocks[n.blocks.length - 1];
  if (tras && tras.t === 'p' && !tras.text && n.blocks.length > 0) { const i = n.blocks.indexOf(tras), e = $(`#edBl [data-b="${tras.id}"]`); n.blocks[i] = b; const el = elBl(b); e.replaceWith(el); pintaImgs(el); } else pon(b, tras);
  const i = n.blocks.indexOf(b); if (!n.blocks[i + 1]) { const p = nuevoP(); pon(p, b); Ed.foco = p.id; } else Ed.foco = null; toca(n);
}
async function metArchivos(n, fs) {
  for (const f of fs) {
    try {
      let b; if (f.size > 150e6) { aviso(`«${f.name}» pesa ${peso(f.size)}. El máximo son 150 MB.`); continue; }
      if (/^image\//.test(f.type) && f.type !== 'image/svg+xml') b = { t: 'img', ...(await guardaFoto(f)) };
      else if (/^video\//.test(f.type)) b = { t: 'video', f: await guardaBlob(f, f.name) };
      else if (/^audio\//.test(f.type)) b = { t: 'audio', f: await guardaBlob(f, f.name), dur: 0, ond: [] };
      else b = { t: 'file', f: await guardaBlob(f, f.name), name: f.name || 'Archivo', size: f.size };
      b.id = uid(); if (Ed.n === n) insMedia(b); else { n.blocks.push(b); guarda(n, true); }
    } catch (e) { if (e && e.message === 'imagen') aviso(`No se puede abrir «${f.name || 'la imagen'}». Prueba a guardarla como JPG.`); else falloGuardar(e); }
  }
}
ACT.bFoto = () => { const n = Ed.n; pideArchivos('image/*,video/*', (f) => metArchivos(n, f)); };
ACT.bDibuja = () => Dibujo.abre(null, (b) => insMedia(b));
ACT.bDicta = () => Dic.empieza();
ACT.bMas = () => abreHoja(`<button class="op" data-act="xVoz">${ICO.onda}Grabar nota de voz</button><button class="op" data-act="xPega">${ICO.pega}Pegar lo copiado</button><button class="op" data-act="xArch">${ICO.clip}Adjuntar un archivo</button><button class="op" data-act="xTipo">${ICO.ficha}Convertir en ficha<span class="v">${kindDe(Ed.n).n}</span></button><button class="op" data-act="xUne">${ICO.enl}Unir con otra nota</button><button class="op" data-act="xVuelve">${ICO.reloj}Que vuelva otro día</button>`);
ACT.xTipo = () => { menuN = Ed.n; ACT.mTipo(); }; ACT.xVuelve = () => { menuN = Ed.n; ACT.mVuelve(); };
ACT.xArch = () => { const n = Ed.n; pideArchivos('', (f) => { cierraHoja(); metArchivos(n, f); }); };
ACT.xVoz = () => Voz.graba();
ACT.xPega = async () => {
  const n = Ed.n;
  try {
    const its = await navigator.clipboard.read(); cierraHoja(); let algo = false;
    for (const it of its) { const im = it.types.find((t) => t.startsWith('image/')); if (im) { await metArchivos(n, [new File([await it.getType(im)], 'pegada', { type: im })]); algo = true; } else if (it.types.includes('text/plain')) { const t = await (await it.getType('text/plain')).text(); if (t.trim()) { meteTexto(t); algo = true; } } }
    if (!algo) aviso('No hay nada copiado');
  } catch (e) { cierraHoja(); aviso('No se ha podido leer lo copiado. Mantén pulsado en el texto y elige Pegar.'); }
};
function meteTexto(t) { const n = Ed.n, u = n.blocks[n.blocks.length - 1]; let b = Ed.foco && blDe(Ed.foco); if (!b || b.t !== 'p') b = u && u.t === 'p' ? u : null; if (b) { b.text += (b.text && !/\n$/.test(b.text) ? '\n' : '') + t; cambia($(`#edBl [data-b="${b.id}"]`), b); } else { b = nuevoP(t); pon(b, u); } toca(n); }
ACT.quitaBl = (b) => { const n = Ed.n, x = blDe(b.dataset.id), i = n.blocks.indexOf(x); Voz.para(); quitaBl(x); toca(n); aviso('Quitado', 'Deshacer', () => { n.blocks.splice(Math.min(i, n.blocks.length), 0, x); toca(n); if (Ed.n === n) Ed.pinta(); }); };
ACT.abreArch = async (b) => { const x = blDe(b.dataset.id), r = await DB.get('files', x.f); if (!r) return aviso('El archivo ya no está'); comparte({ files: [new File([r.buf], x.name, { type: r.type })] }); };
ACT.xUne = () => {
  const n = Ed.n; const s = abreHoja(`<h3 class="g">Unir con…</h3><input class="linea" id="uQ" placeholder="Busca otra nota" autocomplete="off"><div id="uL" style="min-height:38vh"></div>`);
  const p = () => { const q = norm($('#uQ').value.trim()); $('#uL').innerHTML = visibles().filter((x) => x.id !== n.id && !n.links.includes(x.id) && (!q || norm(titulo(x) + ' ' + textoDe(x)).includes(q))).sort(porFecha).slice(0, 25).map((x) => `<button class="op" data-u="${x.id}"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(titulo(x))}</span></button>`).join('') || '<p class="vacio">No hay ninguna nota así.</p>'; };
  $('#uQ').addEventListener('input', p); p(); s.addEventListener('click', (e) => { const b = e.target.closest('[data-u]'); if (!b) return; guarda(n, true); if (n.nueva) { cierraHoja(); return aviso('Escribe algo antes de unirla'); } une(n, S.notes.get(b.dataset.u)); cierraHoja(); pintaPie(); });
};
function une(a, b) { if (!a.links.includes(b.id)) a.links.push(b.id); if (!b.links.includes(a.id)) b.links.push(a.id); guarda(a, true); guarda(b, true); aviso('Unidas', 'Deshacer', () => { a.links = a.links.filter((x) => x !== b.id); b.links = b.links.filter((x) => x !== a.id); guarda(a, true); guarda(b, true); if (Ed.n) pintaPie(); repinta(); }); }

/* ---- Portadas (Wikipedia, solo cuando las pides) ---- */
ACT.verPort = () => { const n = Ed.n; abreHoja(`<h3 class="g">Portada</h3><button class="op" data-act="wiki">${ICO.busca}Buscar otra</button><button class="op" id="pF">${ICO.foto}Elegir una foto mía</button><button class="op r" id="pQ">${ICO.tira}Quitarla</button>`); $('#pQ').onclick = () => { n.cover = null; toca(n); cierraHoja(); pintaCab(); }; $('#pF').onclick = () => portadaMia(n); };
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
  abreHoja(`<h3 class="g">Buscar portada</h3><input class="linea" id="wQ" enterkeyhint="search" autocomplete="off" placeholder="${k.ph}" value="${esc(n.title.trim())}"><div id="wL" style="min-height:44vh;padding-top:10px"></div><button class="op" id="wM">${ICO.foto}Usar una foto mía</button><p style="font-size:14px;margin:6px 0 0">Se busca en Wikipedia: solo se envía el título.</p>`);
  $('#wM').onclick = () => portadaMia(n); const l = $('#wL');
  const va = async () => {
    const q = $('#wQ').value.trim(), yo = ++cual; if (!q) { $('#wQ').focus(); return; } l.innerHTML = '<p class="vacio">Buscando…</p>';
    try {
      const r = await wikiBusca(q, k.wiki); if (yo !== cual) return;
      l.innerHTML = r.length ? r.map((x, i) => `<button class="fila" data-w="${i}"><img class="f p" alt="" src="${esc(x.im)}" referrerpolicy="no-referrer"><div class="c"><div class="t">${esc(x.t)}</div><div class="s" style="white-space:normal">${esc(x.d)}</div></div></button>`).join('') : '<p class="vacio">No ha salido nada con portada. Prueba con el título original.</p>';
      $$('[data-w]', l).forEach((b) => { b.onclick = async () => { const x = r[b.dataset.w]; b.style.opacity = 0.4; try { const im = await (await fetch(x.im)).blob(); n.cover = (await guardaFoto(im)).f; if (!n.title.trim()) n.title = x.t; if (x.d) n.data.desc = x.d.charAt(0).toUpperCase() + x.d.slice(1); toca(n); cierraHoja(); if (Ed.n === n) pintaCab(); } catch (e) { b.style.opacity = 1; aviso('No se ha podido descargar esa portada. Prueba con otra.'); } }; });
    } catch (e) { if (yo === cual) l.innerHTML = `<p class="vacio">${navigator.onLine === false ? 'Para buscar portadas hace falta internet.' : 'Wikipedia no responde. Vuelve a intentarlo en un momento.'}</p>`; }
  };
  $('#wQ').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.target.blur(); va(); } }); if (n.title.trim()) va(); else $('#wQ').focus();
};
