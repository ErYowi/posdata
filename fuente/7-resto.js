/* ---------- Buscar ---------- */
const FIL = { foto: ['Con foto', (n) => n.blocks.some((b) => b.t === 'img' && !b.dib) || n.cover], dib: ['Con dibujo', (n) => n.blocks.some((b) => b.dib)], voz: ['Con voz', (n) => n.blocks.some((b) => b.t === 'audio')], lista: ['Con casillas', (n) => n.blocks.some((b) => b.t === 'todo')], enl: ['Con enlace', (n) => enlaces(textoDe(n)).length], fin: ['Sin terminar', (n) => !terminada(n)] };
function lev1(a, b) { // ¿se parecen salvo una letra?
  if (Math.abs(a.length - b.length) > 1) return false; let i = 0, j = 0, f = 0; while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; } else { if (f++) return false; if (a.length > b.length) i++; else if (a.length < b.length) j++; else { i++; j++; } } } return f + (a.length - i) + (b.length - j) <= 1;
}
function buscaNotas(q, fs) {
  const ps = norm(q).split(/\s+/).filter(Boolean);
  return visibles().map((n) => {
    if (!fs.every((f) => (FIL[f] ? FIL[f][1](n) : n.kind === f))) return null; const T = norm(titulo(n)), f = carpeta(n.folder), B = norm([textoDe(n), f ? f.name : '', kindDe(n).n, ...Object.values(n.data).filter((v) => typeof v === 'string'), ...n.blocks.map((b) => b.name || '')].join(' ')); let pts = 0;
    for (const p of ps) { if (T.startsWith(p)) pts += 9; else if (T.includes(p)) pts += 6; else if (B.includes(p)) pts += 3; else if (p.length > 4 && (T + ' ' + B).split(/[^\p{L}\p{N}]+/u).some((w) => w.length > 3 && lev1(p, w.slice(0, Math.max(p.length, w.length > p.length + 1 ? p.length : w.length))))) pts += 1; else return null; } return { n, pts };
  }).filter(Boolean).sort((a, b) => b.pts - a.pts || porFecha(a.n, b.n)).map((x) => x.n);
}
function marcaTxt(t, ps) { // resalta sin perder las tildes del original
  if (!ps.length) return esc(t); const c = [...t], m = c.map((x) => norm(x) || ' '); let pl = '', ix = []; m.forEach((s, i) => { for (const ch of s) { pl += ch; ix.push(i); } }); const on = new Set(); for (const p of ps) for (let i = pl.indexOf(p); i >= 0; i = pl.indexOf(p, i + 1)) for (let k = 0; k < p.length; k++) on.add(ix[i + k]);
  let o = '', d = false; c.forEach((x, i) => { if (on.has(i) !== d) { d = !d; o += d ? '<mark>' : '</mark>'; } o += esc(x); }); return o + (d ? '</mark>' : '');
}
ACT.buscar = () => abreBuscar(''); ACT.buscaTag = (b) => abreBuscar(b.dataset.t);
function abreBuscar(q0) {
  const c = abreCapa('dentro', `<header class="cab"><button class="ico" data-act="atras" aria-label="Volver">${ICO.atras}</button></header><div class="scr"><input class="busca g" id="bQ" placeholder="Buscar" autocomplete="off" autocorrect="off" enterkeyhint="search" value="${esc(q0)}"><div class="chips" id="bF"></div><div id="bR"></div></div>`, { sube: true }), fs = [];
  c.pinta = () => {
    const q = $('#bQ', c.el).value.trim(), vs = visibles(), ks = Object.entries(KINDS).filter(([k]) => k !== 'nota' && vs.some((n) => n.kind === k)), op = [...ks.map(([k, v]) => [k, v.n]), ...Object.entries(FIL).filter(([, v]) => vs.some(v[1])).map(([k, v]) => [k, v[0]])];
    const x = $('#bF', c.el).scrollLeft; $('#bF', c.el).innerHTML = op.map(([k, t]) => `<button class="chip ${fs.includes(k) ? 'on' : ''}" data-fi="${k}">${t}</button>`).join(''); $('#bF', c.el).scrollLeft = x;
    const R = $('#bR', c.el); if (!q && !fs.length) { const tg = new Map(); for (const n of vs) for (const t of tagsDe(n)) tg.set(t, (tg.get(t) || 0) + 1); R.innerHTML = tg.size ? `<h2>Etiquetas</h2><div style="display:flex;flex-wrap:wrap;column-gap:20px">${[...tg].sort((a, b) => b[1] - a[1]).slice(0, 30).map(([t]) => `<button class="txt" data-tg="#${esc(t)}">#${esc(t)}</button>`).join('')}</div>` : '<p class="vacio">Busca por cualquier palabra, aunque no te acuerdes de las tildes. Si escribes #algo en una nota, aparecerá aquí como etiqueta.</p>'; return; }
    const ps = norm(q).split(/\s+/).filter(Boolean), rs = buscaNotas(q, fs); R.innerHTML = rs.length ? `<h2 style="margin-top:20px">${plural(rs.length, 'nota', 'notas')}</h2>` + rs.slice(0, 80).map((n) => { const tx = textoDe(n).replace(/\s+/g, ' '), nt = norm(tx), p = ps.map((w) => nt.indexOf(w)).filter((i) => i >= 0).sort((a, b) => a - b)[0], s = p > 30 ? '…' + tx.slice(p - 18, p + 90) : resumen(n); return fila(n, { t: marcaTxt(titulo(n), ps), s: marcaTxt(s, ps) }); }).join('') : '<p class="vacio">No hay nada con eso.</p>'; pintaImgs(R);
  };
  $('#bQ', c.el).addEventListener('input', c.pinta); $('#bQ', c.el).addEventListener('keydown', (e) => { if (e.key === 'Enter') e.target.blur(); });
  c.el.addEventListener('click', (e) => { const f = e.target.closest('[data-fi]'), t = e.target.closest('[data-tg]'); if (f) { const k = f.dataset.fi, i = fs.indexOf(k); if (i >= 0) fs.splice(i, 1); else fs.push(k); c.pinta(); } if (t) { $('#bQ', c.el).value = t.dataset.tg; c.pinta(); } });
  c.pinta(); if (!q0) $('#bQ', c.el).focus({ preventScroll: true });
}

/* ---------- PIN de las carpetas secretas ---------- */
const PIN = {
  reg: null, fallos: 0, hasta: 0,
  async hash(t, sal) { const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(t), 'PBKDF2', false, ['deriveBits']), b = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(sal), iterations: 120000 }, k, 256); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join(''); },
  pide(tit, txt, al = {}) { // devuelve los 4 números, o null si se cierra
    return new Promise((ok) => {
      let v = '', hecho = false; const s = abreHoja(`<h3 class="g" style="text-align:center">${tit}</h3><p style="text-align:center">${txt || ''}</p><div class="ptos">${'<i></i>'.repeat(4)}</div><div class="tecl">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((x) => `<button data-n="${x}">${x}</button>`).join('')}<span></span><button data-n="0">0</button><button data-n="b" aria-label="Borrar">${ICO.borrar}</button></div>${al.olvido ? '<button class="op" id="pO" style="justify-content:center;color:var(--agua)">No me acuerdo</button>' : ''}`, { cierra: () => { if (!hecho) ok(null); } });
      $('.tecl', s).addEventListener('click', async (e) => { const b = e.target.closest('[data-n]'); if (!b || v.length > 3 && b.dataset.n !== 'b') return; v = b.dataset.n === 'b' ? v.slice(0, -1) : v + b.dataset.n; $$('.ptos i', s).forEach((i, j) => i.classList.toggle('on', j < v.length)); if (v.length < 4) return;
        if (al.vale && !(await al.vale(v))) { const p = $('.ptos', s); p.classList.add('mal'); await espera(420); p.classList.remove('mal'); v = ''; $$('.ptos i', s).forEach((i) => i.classList.remove('on')); if (al.falla) $('p', s).textContent = al.falla(); return; }
        await espera(130); hecho = true; cierraHoja(true); ok(v); });
      if (al.olvido) $('#pO', s).onclick = () => { hecho = true; cierraHoja(true); al.olvido(); ok(null); };
    });
  },
  async crea() {
    const a = await PIN.pide('Elige un PIN', 'Cuatro números que recuerdes.'); if (!a) return false; const b = await PIN.pide('Repítelo', 'El mismo PIN otra vez.', { vale: (v) => v === a, falla: () => 'No coincide. Prueba otra vez.' }); if (!b) return false;
    const r = await new Promise((ok) => { let bien = false; abreHoja(`<h3 class="g">Por si se te olvida</h3><p>Escribe una pregunta que solo sepas responder tú.</p><input class="linea" id="qP" placeholder="Tu pregunta" maxlength="80" autocomplete="off"><input class="linea" id="qR" placeholder="La respuesta" maxlength="60" autocomplete="off"><button class="lleno" id="qO">Guardar PIN</button>`, { cierra: () => { if (!bien) ok(null); } }); $('#qO').onclick = () => { const p = $('#qP').value.trim(), q = $('#qR').value.trim(); if (!p || !q) return aviso('Rellena la pregunta y la respuesta'); bien = true; cierraHoja(true); ok([p, q]); }; });
    if (!r) return false; const sal = uid() + uid(); PIN.reg = { sal, h: await PIN.hash(a, sal), p: r[0], r: await PIN.hash(norm(r[1]).trim(), sal) }; await DB.put('meta', PIN.reg, 'pin'); return true;
  },
  abre() { S.libre = true; PIN.fallos = 0; repinta(); },
  olvido() {
    if (Date.now() < PIN.hasta) return aviso('Espera un minuto antes de volver a probar'); abreHoja(`<h3 class="g">${esc(PIN.reg.p)}</h3><input class="linea" id="oR" placeholder="Tu respuesta" autocomplete="off"><button class="lleno" id="oO">Entrar y cambiar el PIN</button>`);
    $('#oO').onclick = async () => { if (await PIN.hash(norm($('#oR').value).trim(), PIN.reg.sal) === PIN.reg.r) { cierraHoja(); PIN.abre(); const v = PIN.reg; PIN.reg = null; if (!(await PIN.crea())) { PIN.reg = v; aviso('El PIN sigue siendo el de antes'); } else aviso('PIN cambiado'); } else { aviso('Esa no es la respuesta'); if (++PIN.fallos >= 5) { PIN.hasta = Date.now() + 6e4; PIN.fallos = 0; cierraHoja(); } } };
  },
};
ACT.pinAbrir = async () => {
  if (S.libre || !PIN.reg || !S.folders.some((f) => f.secret)) return; if (Date.now() < PIN.hasta) return aviso('Espera un minuto antes de volver a probar');
  const v = await PIN.pide('Tu PIN', '', { vale: async (x) => (await PIN.hash(x, PIN.reg.sal)) === PIN.reg.h, falla: () => { if (++PIN.fallos >= 5) { PIN.hasta = Date.now() + 6e4; PIN.fallos = 0; setTimeout(() => cierraHoja(), 700); return 'Demasiados intentos. Espera un minuto.'; } return 'PIN incorrecto'; }, olvido: () => PIN.olvido() }); if (v) PIN.abre();
};
function oculta() { if (!S.libre) return; vuelca(); S.libre = false; cierraHoja(true); $$('.lienzo,.visor').forEach((x) => x.remove()); for (const c of [...capas]) if (c.nota ? esSecreta(c.nota) : true) cierraCapa(c, true); $('#aviso').classList.remove('on'); Mapa.sel = null; repinta(); }
ACT.ocultar = () => oculta();

/* ---------- Copia de seguridad (.zip que se abre en cualquier sitio) ---------- */
const CRC = (() => { const t = new Uint32Array(256); for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[i] = c; } return (u) => { let c = -1; for (let i = 0; i < u.length; i++) c = t[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; }; })();
function zipea(ents) { // [nombre, Uint8Array], sin comprimir
  const enc = new TextEncoder(), ps = [], cd = []; let off = 0, cl = 0; const d = new Date(), h = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), f = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
  for (const [nom, u] of ents) { const nb = enc.encode(nom), crc = CRC(u), cab = (c) => { const b = new DataView(new ArrayBuffer(c ? 46 : 30)); let p = 0; const s = (v) => { b.setUint16(p, v, true); p += 2; }, l = (v) => { b.setUint32(p, v, true); p += 4; }; l(c ? 0x02014b50 : 0x04034b50); if (c) s(20); s(20); s(0x800); s(0); s(h); s(f); l(crc); l(u.length); l(u.length); s(nb.length); s(0); if (c) { s(0); s(0); s(0); l(0); l(off); } return new Uint8Array(b.buffer); };
    cd.push(cab(true), nb); cl += 46 + nb.length; ps.push(cab(false), nb, u); off += 30 + nb.length + u.length; }
  const e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, ents.length, true); e.setUint16(10, ents.length, true); e.setUint32(12, cl, true); e.setUint32(16, off, true); return new Blob([...ps, ...cd, e.buffer], { type: 'application/zip' });
}
async function deszipea(blob) {
  const col = new DataView(await blob.slice(Math.max(0, blob.size - 65557)).arrayBuffer()); let p = col.byteLength - 22; while (p >= 0 && col.getUint32(p, true) !== 0x06054b50) p--; if (p < 0) throw new Error('zip'); const n = col.getUint16(p + 10, true), tam = col.getUint32(p + 12, true), of = col.getUint32(p + 16, true), v = new DataView(await blob.slice(of, of + tam).arrayBuffer()), m = new Map(), dec = new TextDecoder(); let q = 0;
  for (let i = 0; i < n; i++) { const met = v.getUint16(q + 10, true), sz = v.getUint32(q + 20, true), nl = v.getUint16(q + 28, true), xl = v.getUint16(q + 30, true), cl = v.getUint16(q + 32, true), lo = v.getUint32(q + 42, true), nom = dec.decode(new Uint8Array(v.buffer, q + 46, nl)); m.set(nom, async () => { if (met) throw new Error('zip'); const c = new DataView(await blob.slice(lo, lo + 30).arrayBuffer()), ini = lo + 30 + c.getUint16(26, true) + c.getUint16(28, true); return blob.slice(ini, ini + sz).arrayBuffer(); }); q += 46 + nl + xl + cl; } return m;
}
async function haceCopia() {
  vuelca(); const enc = new TextEncoder(), notas = [...S.notes.values()], ents = [], files = []; let i = 0; const usa = new Set([...archivosEst(), ...notas.flatMap((n) => [n.cover, ...n.blocks.flatMap((b) => [b.f, b.base])])].filter(Boolean));
  for (const f of usa) { const r = await DB.get('files', f); if (!r) continue; const ext = ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'audio/mp4': 'm4a', 'video/mp4': 'mp4', 'video/quicktime': 'mov', 'application/pdf': 'pdf' }[r.type.split(';')[0]] || (r.name.match(/\.(\w{1,6})$/) || [])[1] || 'bin'), nom = `archivos/${String(++i).padStart(4, '0')}.${ext}`; files.push({ id: f, type: r.type, name: r.name || '', nom }); ents.push([nom, new Uint8Array(r.buf)]); }
  const vis = visibles().sort(porFecha), txt = vis.map((n) => { const f = carpeta(n.folder), k = kindDe(n); return `${titulo(n)}\n${[f && f.name, k.st && `${k.n}, ${k.st[n.data.st || 0].toLowerCase()}`, fecha(n.created, 1)].filter(Boolean).join(' | ')}\n${n.blocks.filter((b) => b.text).map((b) => (b.t === 'todo' ? `${b.done ? '[x]' : '[ ]'} ` : '') + b.text).join('\n')}\n`; }).join('\n----------\n\n');
  ents.unshift(['datos.json', enc.encode(JSON.stringify({ app: 'posdata', v: 1, fecha: Date.now(), notas, carpetas: S.folders, ajustes: AJ, pin: PIN.reg, files }))], ['notas.txt', enc.encode('\ufeff' + txt)]); return new File([zipea(ents)], `Copia Notas ${hoyKey()}.zip`, { type: 'application/zip' });
}
ACT.copia = async () => {
  const s = abreHoja(`<h3 class="g">Guardar copia</h3><p id="kT">Preparando…</p><button class="lleno" id="kO" disabled>Guardar copia</button>`);
  try { const f = await haceCopia(); if (!s.isConnected) return; $('#kT', s).innerHTML = `Un archivo de ${peso(f.size)} con todas tus notas y fotos. Elige «Guardar en Archivos» y mételo en iCloud Drive.${S.libre && S.folders.some((x) => x.secret) ? ' Lleva también tus carpetas secretas, sin proteger: no se lo pases a nadie.' : ''}`; const b = $('#kO', s); b.disabled = false;
    b.onclick = async () => { const hecho = () => { AJ.copia = Date.now(); guardaAj(); cierraHoja(); aviso('Copia guardada'); repinta(); }; if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); hecho(); } catch (e) { if (e.name !== 'AbortError') aviso('No se ha podido guardar la copia'); } } else { const a = document.createElement('a'), u = URL.createObjectURL(f); a.href = u; a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 6e4); hecho(); } };
  } catch (e) { console.error(e); if (s.isConnected) $('#kT', s).textContent = 'No se ha podido preparar la copia. Cierra otras apps y vuelve a intentarlo.'; }
};
async function restaura(f) {
  const z = await deszipea(f), D = JSON.parse(new TextDecoder().decode(await z.get('datos.json')())); if (D.app !== 'posdata' || !Array.isArray(D.notas)) throw new Error('otra'); const ya = new Set(await DB.keys('files')); let nn = 0;
  for (const a of D.files || []) { if (ya.has(a.id) || !z.has(a.nom)) continue; const buf = await z.get(a.nom)(); await DB.put('files', { id: String(a.id), type: String(a.type), name: String(a.name || ''), buf }); if (/^image\//.test(a.type)) { try { const u = URL.createObjectURL(new Blob([buf], { type: a.type })), m = await aBlob(encoge(await cargaImg(u), 420), 'image/jpeg', 0.8); URL.revokeObjectURL(u); await DB.put('thumbs', { id: a.id, type: 'image/jpeg', buf: await m.arrayBuffer() }); } catch (e) {} } }
  for (const c of D.carpetas || []) if (c && c.id && !carpeta(c.id)) { const g = { id: String(c.id), name: String(c.name || 'Carpeta').slice(0, 40), tinta: HEX.test(c.tinta) || TINTAS.some((t) => t[0] === c.tinta) ? c.tinta : 'azul', est: c.est ? sanea(c.est) : null, kind: KINDS[c.kind] ? c.kind : '', secret: !!c.secret && !!(PIN.reg || D.pin), orden: +c.orden || S.folders.length + 1, antes: 1 }; S.folders.push(g); await DB.put('folders', g); }
  for (const n of D.notas) { if (!n || !n.id || !Array.isArray(n.blocks)) continue; const v = S.notes.get(n.id); if (v && v.updated >= n.updated) continue; const g = { ...creaNota(), ...n, id: String(n.id).replace(/[^\w-]/g, ''), kind: KINDS[n.kind] ? n.kind : 'nota' }; delete g.nueva; g.blocks = g.blocks.filter((b) => b && ['p', 'todo', 'img', 'video', 'audio', 'file'].includes(b.t)).map((b) => ({ ...b, id: String(b.id).replace(/[^\w-]/g, '') })); g.data.st = +g.data.st || 0; S.notes.set(g.id, g); await DB.put('notes', g); nn++; }
  if (!AJ.inicio && D.ajustes) { AJ = { ...leeAj(D.ajustes), inicio: 0 }; await cargaLetraMia(); aplica(); await guardaAj(); }
  if (!PIN.reg && D.pin) { PIN.reg = D.pin; await DB.put('meta', PIN.reg, 'pin'); } return nn;
}
const pideCopia = (luego) => pideArchivos('.zip,application/zip', async (fs) => { aviso('Recuperando…'); try { const n = await restaura(fs[0]); if (luego) await luego(); repinta(); aviso(n ? `Recuperadas ${plural(n, 'nota', 'notas')}` : 'Ya lo tenías todo'); } catch (e) { console.error(e); aviso('Ese archivo no es una copia de esta app'); } });

/* ---------- Ajustes ---------- */
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', () => { aplica(); repinta(); });
ACT.ajustes = () => {
  const c = abreCapa('dentro', `<header class="cab"><button class="ico" data-act="atras" aria-label="Volver">${ICO.atras}</button></header><div class="scr"></div>`);
  c.pinta = () => {
    const s = $('.scr', c.el), y = s.scrollTop, e = look(), nt = e.tema.startsWith('m') && !TEMAS[e.tema] ? 'La tuya' : (TEMAS[e.tema] || ['La tuya'])[0]; s.innerHTML = `<h1 class="g gran">Ajustes</h1>
    <button class="aju" data-act="estetica">${ICO.pincel}<span>Estética<small>Temas, colores, fondo, letra, formas e Inicio</small></span><span class="v agua" style="margin-left:auto;white-space:nowrap">${esc(nt)}</span></button>
    <div class="aju"><span>Rescates al día</span><div class="est">${[[0, 'No'], [1, '1'], [3, '3'], [5, '5']].map(([v, t]) => `<button data-aj="${v}" class="${AJ.rescate === v ? 'on' : ''}">${t}</button>`).join('')}</div></div>
    <h2>Tus datos</h2>
    <button class="aju" data-act="copia"><span>Guardar copia<small>${AJ.copia ? `La última, el ${fecha(AJ.copia)}` : 'Todavía no has hecho ninguna'}</small></span></button>
    <button class="aju" data-act="traeCopia"><span>Recuperar una copia<small>Añade lo que falte, sin borrar nada</small></span></button>
    <button class="aju" data-act="trucos"><span>Trucos<small>Gestos que no se ven a simple vista</small></span></button>
    <p class="agua" style="margin-top:26px;font-size:15px">Tus notas se guardan solo en este móvil. Si borras la app, se borran con ella: haz una copia de vez en cuando.<br>Versión ${VERSION}</p>`; s.scrollTop = y;
  };
  c.el.addEventListener('click', (e) => { const b = e.target.closest('[data-aj]'); if (!b) return; AJ.rescate = +b.dataset.aj; RE.dia = ''; guardaAj(); c.pinta(); repinta(); }); c.pinta();
};
ACT.traeCopia = () => pideCopia();
ACT.trucos = () => abreHoja(`<h3 class="g">Trucos</h3>${[['Mantén pulsada una nota', 'Fijarla, moverla, marcarla como hecha o tirarla.'], ['Mantén pulsada una carpeta', 'Cambiar su nombre, su tinta o su posición.'], ['Escribe #algo', 'Se convierte en etiqueta y une notas en el mapa.'], ['Empieza una línea con un guion', 'Se convierte en una casilla.'], ['En el mapa, arrastra una nota encima de otra', 'Quedan unidas. Encima de una carpeta, se mueve a ella.'], ['Toca una foto y elige Dibujar', 'Para marcarla. La foto original no se pierde.'], ['Desliza desde el borde izquierdo', 'Para volver atrás.']].map(([a, b]) => `<div class="op"><span>${a}<small>${b}</small></span></div>`).join('')}`);

/* ---------- Bienvenida ---------- */
const INI = [['Películas', 'rojo', 'peli', 1], ['Series', 'violeta', 'serie', 0], ['Juegos', 'verde', 'juego', 1], ['Negocios', 'azul', 'negocio', 1], ['Ideas', 'naranja', '', 1], ['Libros', 'petroleo', 'libro', 0], ['Sitios', 'rosa', 'sitio', 0], ['Compras', 'negro', 'compra', 0]];
const instalada = () => navigator.standalone === true || matchMedia('(display-mode:standalone)').matches, esIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent);
function bienvenida() {
  const h = document.createElement('div'); h.className = 'hola'; $('#app').append(h);
  const dos = () => {
    const el = new Set(INI.filter((x) => x[3]).map((x) => x[0]));
    h.innerHTML = `<h1 class="g gran">Todo lo que no quieres olvidar</h1><p>Elige tus primeras carpetas. Luego puedes cambiarlas o crear las que quieras.</p><div class="eli">${INI.map(([n, t]) => `<button class="g ${el.has(n) ? 'on' : ''}" data-n="${n}" aria-pressed="${el.has(n)}" style="${colorDe(t)}">${n}</button>`).join('')}</div><button class="lleno" id="hO">Empezar</button><button class="op" id="hR" style="justify-content:center;color:var(--agua)">Ya tengo una copia</button>`;
    $('.eli', h).onclick = (e) => { const b = e.target.closest('button'); if (!b) return; const n = b.dataset.n; if (el.has(n)) el.delete(n); else el.add(n); b.classList.toggle('on', el.has(n)); b.setAttribute('aria-pressed', el.has(n)); };
    const fin = async () => { AJ.inicio = Date.now(); await guardaAj(); h.animate([{ opacity: 1 }, { opacity: 0 }], { duration: quieto() ? 1 : 260, fill: 'forwards' }); setTimeout(() => h.remove(), quieto() ? 0 : 260); };
    $('#hO', h).onclick = async () => { $('#hO', h).disabled = true; let i = 0; for (const [n, t, k] of INI) if (el.has(n)) { const f = { id: uid(), name: n, tinta: t, kind: k, secret: false, orden: ++i }; S.folders.push(f); await DB.put('folders', f).catch(falloGuardar); } repinta(); fin(); };
    $('#hR', h).onclick = () => pideCopia(fin);
  };
  if (esIOS() && !instalada()) { h.innerHTML = `<h1 class="g gran">Ponla primero en tu pantalla de inicio</h1><p>Así se abre como una app, funciona sin internet y tus notas están más seguras.</p><ol><li><span>Toca Compartir ${ICO.comp}</span></li><li><span>Elige «Añadir a pantalla de inicio»</span></li><li><span>Ábrela desde el icono nuevo</span></li></ol><button class="op" id="hS" style="justify-content:center;color:var(--agua)">Seguir en Safari de todas formas</button>`; $('#hS', h).onclick = dos; } else dos();
}

/* ---------- Arranque ---------- */
async function arranca(mem) {
  let claves = [];
  try {
    if (mem) enMemoria(); else await DB.abre(); const [ns, fs, aj, pin, re, ks] = await Promise.all([DB.all('notes'), DB.all('folders'), DB.get('meta', 'ajustes'), DB.get('meta', 'pin'), DB.get('meta', 'rescate'), DB.keys('files')]);
    for (const n of ns) { n.data = n.data || {}; n.links = n.links || []; n.resc = n.resc || { at: 0, n: 0 }; S.notes.set(n.id, n); } S.folders = fs; for (const f of S.folders) f.est = f.est ? sanea(f.est) : null; AJ = leeAj(aj); PIN.reg = pin || null; if (re) RE = re; claves = ks;
  } catch (e) { console.error(e); $('#app').innerHTML = '<div class="hola"><h1 class="g gran">No se pueden abrir tus notas</h1><p>Cierra la app del todo y ábrela otra vez. Si estás en navegación privada, usa una ventana normal.</p><button class="op" id="sinG" style="justify-content:center;color:var(--agua)">Probarla sin guardar nada</button></div>'; AJ = leeAj(); aplica(); $('#sinG').onclick = () => arranca(true); return; }
  $('#app').innerHTML = `<div class="fondo"></div><main id="pant" class="pant"></main><nav id="nav"><button class="tab" data-act="tab" data-t="inicio">${ICO.casa}<span>Inicio</span></button><button class="tab" data-act="tab" data-t="carpetas">${ICO.carp}<span>Carpetas</span></button><button class="tab" data-act="tab" data-t="mapa">${ICO.red}<span>Mapa</span></button><button class="mas" data-act="nueva" aria-label="Nueva nota">${ICO.mas}</button></nav><div id="aviso" role="status"></div>`;
  aplica(); if (AJ.letraF) cargaLetraMia().then((ok) => { if (ok) repinta(); }); mide(); if (mem) aviso('Modo de prueba: al cerrar se borra todo'); vaA('inicio'); if (!AJ.inicio) bienvenida(); limpia(claves).catch(() => {});
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { if (Ed.c) $$('textarea', Ed.c.el).forEach(alto); if (S.tab === 'mapa') Mapa.pide(); }); if (document.fonts) document.fonts.ready.then(() => { if (S.tab === 'mapa') Mapa.pide(); });
  if ('serviceWorker' in navigator && /(^|\.)github\.io$|^localhost$/.test(location.hostname)) navigator.serviceWorker.register('./sw.js').catch(() => {});
}
let fuera = 0;
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') { fuera = Date.now(); if (Ed.n) guarda(Ed.n, true); vuelca(); } // a los 60 s fuera, lo secreto se cierra solo
  else { if (S.libre && fuera && Date.now() - fuera > 6e4) oculta(); mide(); if (!Ed.n && !hoja && !capas.length && fuera && Date.now() - fuera > 6e4) repinta(); }
});
addEventListener('pagehide', () => { if (Ed.n) guarda(Ed.n, true); vuelca(); });
arranca();
