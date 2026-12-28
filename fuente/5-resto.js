/* ---------- PIN de las carpetas secretas ---------- */
const PIN = {
  reg: null, fallos: 0, hasta: 0,
  async hash(t, sal) { const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(t), 'PBKDF2', false, ['deriveBits']), b = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(sal), iterations: 120000 }, k, 256); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join(''); },
  pide(tit, txt, al = {}) { // devuelve los 4 números, o null si se cierra
    return new Promise((ok) => {
      let v = '', hecho = false; const s = abreHoja(`<h3 style="text-align:center">${tit}</h3><p style="text-align:center">${txt || ''}</p><div class="ptos">${'<i></i>'.repeat(4)}</div><div class="tecl">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((x) => `<button data-n="${x}">${x}</button>`).join('')}<span></span><button data-n="0">0</button><button data-n="b" aria-label="Borrar">${ICO.borrar}</button></div>${al.olvido ? '<button class="nor" id="pO">No me acuerdo</button>' : ''}`, { cierra: () => { if (!hecho) ok(null); } });
      $('.tecl', s).addEventListener('click', async (e) => { const b = e.target.closest('[data-n]'); if (!b || v.length > 3 && b.dataset.n !== 'b') return; v = b.dataset.n === 'b' ? v.slice(0, -1) : v + b.dataset.n; $$('.ptos i', s).forEach((i, j) => i.classList.toggle('on', j < v.length)); if (v.length < 4) return;
        if (al.vale && !(await al.vale(v))) { const p = $('.ptos', s); p.classList.add('mal'); await espera(420); p.classList.remove('mal'); v = ''; $$('.ptos i', s).forEach((i) => i.classList.remove('on')); if (al.falla) $('p', s).textContent = al.falla(); return; }
        await espera(130); hecho = true; cierraHoja(true); ok(v); });
      if (al.olvido) $('#pO', s).onclick = () => { hecho = true; cierraHoja(true); al.olvido(); ok(null); };
    });
  },
  async crea() {
    const a = await PIN.pide('Elige un PIN', 'Cuatro números que recuerdes.'); if (!a) return false; const b = await PIN.pide('Repítelo', 'El mismo PIN otra vez.', { vale: (v) => v === a, falla: () => 'No coincide. Prueba otra vez.' }); if (!b) return false;
    const r = await new Promise((ok) => { let bien = false; abreHoja(`<h3>Por si se te olvida</h3><p>Escribe una pregunta que solo sepas responder tú.</p><input class="linea" id="qP" placeholder="Tu pregunta" maxlength="80" autocomplete="off"><input class="linea" id="qR" placeholder="La respuesta" maxlength="60" autocomplete="off"><button class="lleno" id="qO">Guardar PIN</button>`, { cierra: () => { if (!bien) ok(null); } }); $('#qO').onclick = () => { const p = $('#qP').value.trim(), q = $('#qR').value.trim(); if (!p || !q) return aviso('Rellena la pregunta y la respuesta'); bien = true; cierraHoja(true); ok([p, q]); }; });
    if (!r) return false; const sal = uid() + uid(); PIN.reg = { sal, h: await PIN.hash(a, sal), p: r[0], r: await PIN.hash(norm(r[1]).trim(), sal) }; await DB.put('meta', PIN.reg, 'pin'); return true;
  },
  abre() { S.libre = true; PIN.fallos = 0; repinta(); },
  async prueba(inp) { // escribir el PIN en Buscar abre las carpetas secretas
    const v = inp.value.trim(); if (S.libre || !PIN.reg || !/^\d{4}$/.test(v) || Date.now() < PIN.hasta || !S.folders.some((f) => f.secret)) return; if ((await PIN.hash(v, PIN.reg.sal)) !== PIN.reg.h) { if (++PIN.fallos >= 8) { PIN.hasta = Date.now() + 6e4; PIN.fallos = 0; } return; }
    inp.value = ''; inp.blur(); PIN.abre(); while (capas.length) cierraCapa(undefined, capas.length > 1); aviso('Carpetas secretas a la vista');
  },
  olvido() {
    if (Date.now() < PIN.hasta) return aviso('Espera un minuto antes de volver a probar'); abreHoja(`<h3>${esc(PIN.reg.p)}</h3><input class="linea" id="oR" placeholder="Tu respuesta" autocomplete="off"><button class="lleno" id="oO">Entrar y cambiar el PIN</button>`);
    $('#oO').onclick = async () => { if (await PIN.hash(norm($('#oR').value).trim(), PIN.reg.sal) === PIN.reg.r) { cierraHoja(); PIN.abre(); const v = PIN.reg; PIN.reg = null; if (!(await PIN.crea())) { PIN.reg = v; aviso('El PIN sigue siendo el de antes'); } else aviso('PIN cambiado'); } else { aviso('Esa no es la respuesta'); if (++PIN.fallos >= 5) { PIN.hasta = Date.now() + 6e4; PIN.fallos = 0; cierraHoja(); } } };
  },
};
ACT.pinAbrir = async () => {
  if (S.libre || !PIN.reg || !S.folders.some((f) => f.secret)) return; if (Date.now() < PIN.hasta) return aviso('Espera un minuto antes de volver a probar');
  const v = await PIN.pide('Tu PIN', '', { vale: async (x) => (await PIN.hash(x, PIN.reg.sal)) === PIN.reg.h, falla: () => { if (++PIN.fallos >= 5) { PIN.hasta = Date.now() + 6e4; PIN.fallos = 0; setTimeout(() => cierraHoja(), 700); return 'Demasiados intentos. Espera un minuto.'; } return 'PIN incorrecto'; }, olvido: () => PIN.olvido() }); if (v) PIN.abre();
};
function oculta() { if (!S.libre) return; vuelca(); S.libre = false; cierraHoja(true); $$('.lienzo,.visor').forEach((x) => x.remove()); while (capas.length) cierraCapa(undefined, true); $('#aviso').classList.remove('on'); repinta(); abreLista('todas', true); }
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
  vuelca(); const enc = new TextEncoder(), notas = [...S.notes.values()], ents = [], files = []; let i = 0; const usa = new Set([AJ.fondoF, ...notas.flatMap((n) => [n.cover, ...n.blocks.flatMap((b) => [b.f, b.base])])].filter(Boolean));
  for (const f of usa) { const r = await DB.get('files', f); if (!r) continue; const ext = ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'audio/mp4': 'm4a', 'video/mp4': 'mp4', 'video/quicktime': 'mov', 'application/pdf': 'pdf' }[r.type.split(';')[0]] || (r.name.match(/\.(\w{1,6})$/) || [])[1] || 'bin'), nom = `archivos/${String(++i).padStart(4, '0')}.${ext}`; files.push({ id: f, type: r.type, name: r.name || '', nom }); ents.push([nom, new Uint8Array(r.buf)]); }
  const vis = visibles().sort(porFecha), txt = vis.map((n) => { const f = carpeta(n.folder), k = kindDe(n); return `${titulo(n)}\n${[f && f.name, k.st && `${k.n}, ${k.st[n.data.st || 0].toLowerCase()}`, fecha(n.created, 1)].filter(Boolean).join(' | ')}\n${n.blocks.filter((b) => b.text).map((b) => (b.t === 'todo' ? `${b.done ? '[x]' : '[ ]'} ` : '') + b.text).join('\n')}\n`; }).join('\n----------\n\n');
  ents.unshift(['datos.json', enc.encode(JSON.stringify({ app: 'posdata', v: 1, fecha: Date.now(), notas, carpetas: S.folders, ajustes: AJ, pin: PIN.reg, files }))], ['notas.txt', enc.encode('\ufeff' + txt)]); return new File([zipea(ents)], `Copia Notas ${hoyKey()}.zip`, { type: 'application/zip' });
}
ACT.copia = async () => {
  const s = abreHoja(`<h3>Guardar copia</h3><p id="kT">Preparando…</p><button class="lleno" id="kO" disabled>Guardar copia</button>`);
  try { const f = await haceCopia(); if (!s.isConnected) return; $('#kT', s).innerHTML = `Un archivo de ${peso(f.size)} con todas tus notas y fotos. Elige «Guardar en Archivos» y mételo en iCloud Drive.${S.libre && S.folders.some((x) => x.secret) ? ' Lleva también tus carpetas secretas, sin proteger: no se lo pases a nadie.' : ''}`; const b = $('#kO', s); b.disabled = false;
    b.onclick = async () => { const hecho = () => { AJ.copia = Date.now(); guardaAj(); cierraHoja(); aviso('Copia guardada'); repinta(); }; if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); hecho(); } catch (e) { if (e.name !== 'AbortError') aviso('No se ha podido guardar la copia'); } } else { const a = document.createElement('a'), u = URL.createObjectURL(f); a.href = u; a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 6e4); hecho(); } };
  } catch (e) { console.error(e); if (s.isConnected) $('#kT', s).textContent = 'No se ha podido preparar la copia. Cierra otras apps y vuelve a intentarlo.'; }
};
async function restaura(f) {
  const z = await deszipea(f), D = JSON.parse(new TextDecoder().decode(await z.get('datos.json')())); if (D.app !== 'posdata' || !Array.isArray(D.notas)) throw new Error('otra'); const ya = new Set(await DB.keys('files')); let nn = 0;
  for (const a of D.files || []) { if (ya.has(a.id) || !z.has(a.nom)) continue; const buf = await z.get(a.nom)(); await DB.put('files', { id: String(a.id), type: String(a.type), name: String(a.name || ''), buf }); if (/^image\//.test(a.type)) { try { const u = URL.createObjectURL(new Blob([buf], { type: a.type })), m = await aBlob(encoge(await cargaImg(u), 420), 'image/jpeg', 0.8); URL.revokeObjectURL(u); await DB.put('thumbs', { id: a.id, type: 'image/jpeg', buf: await m.arrayBuffer() }); } catch (e) {} } }
  for (const c of D.carpetas || []) if (c && c.id && !carpeta(c.id)) { const g = { id: String(c.id), name: String(c.name || 'Carpeta').slice(0, 40), vista: ['lista', 'rejilla'].includes(c.vista) ? c.vista : undefined, tinta: HEX.test(c.tinta) || TINTAS.some((t) => t[0] === c.tinta) ? c.tinta : 'azul', kind: KINDS[c.kind] ? c.kind : '', secret: !!c.secret && !!(PIN.reg || D.pin), orden: +c.orden || S.folders.length + 1, antes: 1 }; S.folders.push(g); await DB.put('folders', g); }
  for (const n of D.notas) { if (!n || !n.id || !Array.isArray(n.blocks)) continue; const v = S.notes.get(n.id); if (v && v.updated >= n.updated) continue; const g = { ...creaNota(), ...n, id: String(n.id).replace(/[^\w-]/g, '') }; delete g.nueva; g.blocks = g.blocks.filter((b) => b && ['p', 'todo', 'img', 'video', 'audio', 'file'].includes(b.t)).map((b) => ({ ...b, id: String(b.id).replace(/[^\w-]/g, '') })); alDia(g); g.data.st = +g.data.st || 0; S.notes.set(g.id, g); await DB.put('notes', g); nn++; }
  if (!AJ.inicio && D.ajustes) { AJ = { ...leeAj(D.ajustes), inicio: 0 }; aplica(); await guardaAj(); }
  if (!PIN.reg && D.pin) { PIN.reg = D.pin; await DB.put('meta', PIN.reg, 'pin'); } return nn;
}
const pideCopia = (luego) => pideArchivos('.zip,application/zip', async (fs) => { aviso('Recuperando…'); try { const n = await restaura(fs[0]); if (luego) await luego(); repinta(); aviso(n ? `Recuperadas ${plural(n, 'nota', 'notas')}` : 'Ya lo tenías todo'); } catch (e) { console.error(e); aviso('Ese archivo no es una copia de esta app'); } });

/* ---------- Ajustes: todo en una pantalla ---------- */
ACT.ajustes = () => {
  cierraHoja(true); const c = abreCapa('ajustes', '<div class="scr"></div><header class="cab"></header>');
  c.pinta = () => {
    const s = $('.scr', c.el), y = s.scrollTop, libre = !TINTAS.some((t) => t[2] === AJ.tinta); if (s.contains(document.activeElement) && document.activeElement.type === 'range') return; $('.cab', c.el).innerHTML = `<button class="bt" data-act="atras" aria-label="Volver">${ICO.atras}</button><div class="tt">Ajustes</div><span style="width:44px"></span>`;
    s.innerHTML = `<h1>Ajustes</h1><h2>Aspecto</h2><div class="grupo"><div class="aju"><span>Modo</span><div class="seg">${[['auto', 'Auto'], ['claro', 'Claro'], ['oscuro', 'Oscuro']].map(([v, t]) => `<button data-mo="${v}" class="${AJ.modo === v ? 'on' : ''}">${t}</button>`).join('')}</div></div>
    <div class="aju col"><span>Color principal</span><div class="tintas">${TINTAS.map(([, n, h]) => `<button data-ti="${h}" class="${AJ.tinta === h ? 'on' : ''}" aria-label="${n}" style="--c:${h}"><i></i></button>`).join('')}<label class="${libre ? 'on' : ''}" style="--c:${AJ.tinta}" aria-label="Otro color"><i></i><input type="color" id="aC" value="${AJ.tinta.toLowerCase()}"></label></div></div>
    <button class="aju" data-act="fondos"><span>Fondo y tarjetas<small>Difuminados, colores, tu foto…</small></span><i class="mues" style="background:${hayFondo() && AJ.fondo.t !== 'foto' ? (AJ.fondo.t === 'dif' && AJ.fondo.f === 'm' ? manchas(AJ.fondo.c) + ',' + AJ.fondo.c[0] : cssFondo(AJ.fondo.t === 'liso' ? AJ.fondo.c.slice(0, 1) : AJ.fondo.c, AJ.fondo.f)) : 'var(--suave)'}"></i></button>
    <label class="aju">Tamaño de letra<input type="range" id="aK" min="0.88" max="1.3" step="0.06" value="${AJ.k}"></label></div>
    <h2>Notas</h2><div class="grupo"><button class="aju ${AJ.rescate ? 'on' : ''}" id="aR"><span>Rescatar ideas<small>Cada día te enseña una nota antigua</small></span><span class="inter"></span></button></div>
    <h2>Tus datos</h2><div class="grupo">${`<button class="aju" data-act="copia"><span>Guardar copia<small>${AJ.copia ? `La última, el ${fecha(AJ.copia)}` : 'Todavía no has hecho ninguna'}</small></span></button><button class="aju" data-act="traeCopia"><span>Recuperar una copia<small>Añade lo que falte, sin borrar nada</small></span></button>`}</div>
    <p class="agua" style="margin:16px 6px;font-size:14px">Las notas se guardan solo en este iPhone. Si borras la app, se borran con ella.<br>Versión ${VERSION}</p>`; s.scrollTop = y;
    const el = (id, ev, fn) => { const x = $(id, s); if (x) x.addEventListener(ev, fn); }, listo = () => { aplica(); guardaAj(); }; el('#aC', 'input', (e) => { AJ.tinta = e.target.value.toUpperCase(); listo(); }); el('#aC', 'change', () => { c.pinta(); repinta(); }); el('#aK', 'input', (e) => { AJ.k = +e.target.value; listo(); }); for (const r of $$('input[type=range]', s)) r.addEventListener('change', () => r.blur());
    el('#aR', 'click', () => { AJ.rescate = !AJ.rescate; guardaAj(); repinta(); });
  };
  c.el.addEventListener('click', (e) => { const b = e.target.closest('[data-mo],[data-ti]'); if (!b) return; if (b.dataset.mo) AJ.modo = b.dataset.mo; else AJ.tinta = b.dataset.ti; aplica(); guardaAj(); repinta(); }); c.pinta();
};
/* ---------- Fondos y tarjetas ---------- */
ACT.fondos = () => {
  const c = abreCapa('ajustes', '<div class="scr"></div><header class="cab"></header>'), azar = () => { const h = Math.random() * 360, n = Math.random() < 0.5 ? 2 : 3, sep = [40, 90, 150, 200][Math.floor(Math.random() * 4)], l0 = 35 + Math.random() * 40; return Array.from({ length: n }, (_, i) => hsl((h + sep * i) % 360, 65 + Math.random() * 30, clamp(l0 + (i - 1) * 14, 14, 82))); };
  const usa = (f) => { AJ.fondo = { ...AJ.fondo, ...f }; aplica(); guardaAj(); repinta(); }, igual = (a, b) => a.join() === b.join(), quien = { t: 0 };
  c.pinta = () => {
    const s = $('.scr', c.el), y = s.scrollTop, F = AJ.fondo, act = document.activeElement; if (act && s.contains(act) && act.matches('input')) return; $('.cab', c.el).innerHTML = `<button class="bt" data-act="atras" aria-label="Volver">${ICO.atras}</button><div class="tt">Fondo y tarjetas</div><span style="width:44px"></span>`;
    const tile = (cs, f, nom, da, on) => `<button class="fo ${on ? 'on' : ''}" ${da}><i style="background:${f === 'm' ? manchas(cs) + ',' + cs[0] : cssFondo(cs, f)}"></i>${nom ? `<small>${nom}</small>` : ''}</button>`;
    s.innerHTML = `<h1>Fondo</h1><h2>Difuminados</h2><div class="fos"><button class="fo ${F.t === 'no' ? 'on' : ''}" data-no="1"><i style="background:var(--papel);box-shadow:inset 0 0 0 1.5px var(--ma)"></i><small>Sin fondo</small></button>${DIFS.map(([n, cs, f], i) => tile(cs, f || 'v', n, `data-di="${i}"`, F.t === 'dif' && igual(F.c, cs) && F.f === (f || 'v'))).join('')}</div>
    ${AJ.mios.length ? `<h2>Los míos</h2><div class="fos">${AJ.mios.map((m, i) => tile(m.c, m.f, '', `data-mi="${i}" data-largo="borraFondo" aria-label="Mi fondo ${i + 1}"`, F.t === 'dif' && igual(F.c, m.c) && F.f === m.f)).join('')}</div>` : ''}
    <h2>Crea el tuyo</h2><div class="grupo"><div class="aju col"><span>Colores, de arriba abajo</span><div class="cols">${F.c.map((h, i) => `<label style="background:${h}" aria-label="Color ${i + 1}"><input type="color" data-ci="${i}" value="${h.toLowerCase()}"></label>`).join('')}${F.c.length < 5 ? `<button data-cm="1" aria-label="Añadir color">${ICO.mas}</button>` : ''}${F.c.length > 2 ? `<button data-cq="1" aria-label="Quitar el último">${ICO.menos}</button>` : ''}</div></div><div class="aju"><div class="seg" style="margin:0;width:100%">${Object.entries(FORMAS).map(([k, n]) => `<button data-fo="${k}" class="${F.f === k ? 'on' : ''}">${n}</button>`).join('')}</div></div>
    <button class="aju ${F.mov ? 'on' : ''}" data-mv="1"><span>Movimiento<small>Los colores se mueven despacio</small></span><span class="inter"></span></button><div class="aju" style="gap:26px"><button class="txt" data-az="1">Al azar</button><button class="txt" data-gu="1">Guardar en los míos</button></div></div>
    <h2>Colores lisos</h2><div class="grupo"><div class="lis">${LISOS.map((h) => `<button data-li="${h}" class="${F.t === 'liso' && F.c[0] === h ? 'on' : ''}" style="--c:${h}" aria-label="Color ${h}"><i></i></button>`).join('')}<label class="${F.t === 'liso' && !LISOS.includes(F.c[0]) ? 'on' : ''}" style="--c:${F.c[0]}" aria-label="Otro color"><i class="mil"></i><input type="color" data-lx="1" value="${F.c[0].toLowerCase()}"></label></div></div>
    <h2>Mi foto</h2><div class="grupo"><button class="aju" data-ft="1"><span>${AJ.fondoF ? (F.t === 'foto' ? 'Cambiar la foto' : 'Volver a poner mi foto') : 'Elegir una foto'}</span></button>${F.t === 'foto' && AJ.fondoF ? `<label class="aju">Tapar la foto<input type="range" data-ve="1" min="0.3" max="0.95" step="0.05" value="${AJ.velo}"></label>` : ''}</div>
    <h2>Tarjetas</h2><div class="grupo"><div class="aju"><div class="seg" style="margin:0;width:100%">${[['normal', 'Normales'], ['cristal', 'Cristal'], ['color', 'De color']].map(([k, n]) => `<button data-ta="${k}" class="${(HEX.test(AJ.tarj) ? 'color' : AJ.tarj) === k ? 'on' : ''}">${n}</button>`).join('')}</div></div>${HEX.test(AJ.tarj) ? `<label class="aju">Color de las tarjetas<input type="color" class="cuad" data-tx="1" value="${AJ.tarj.toLowerCase()}"></label>` : ''}</div>
    <p class="agua" style="margin:16px 6px;font-size:14px">El texto cambia solo a claro u oscuro, y si hace falta el fondo se ajusta un poco, para que siempre se lea.${AJ.mios.length ? ' Mantén pulsado un fondo tuyo para borrarlo.' : ''}</p>`; s.scrollTop = y;
  };
  c.el.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || Date.now() - ultLargo < 350) return; const d = b.dataset, F = AJ.fondo;
    if (d.no) usa({ t: 'no' }); else if (d.di) { const [, cs, f] = DIFS[d.di]; usa({ t: 'dif', c: [...cs], f: f || 'v' }); } else if (d.mi) { const m = AJ.mios[d.mi]; usa({ t: 'dif', c: [...m.c], f: m.f }); } else if (d.cm) usa({ t: 'dif', c: [...F.c, azar()[0]] }); else if (d.cq) usa({ t: 'dif', c: F.c.slice(0, -1) }); else if (d.fo) usa({ t: 'dif', f: d.fo, c: F.c.length > 1 ? F.c : [F.c[0], azar()[0]] }); else if (d.mv) usa({ mov: !F.mov }); else if (d.az) usa({ t: 'dif', c: azar(), f: 'vdrm'[Math.floor(Math.random() * 4)] });
    else if (d.gu) { if (F.c.length < 2) return aviso('Elige al menos dos colores'); if (AJ.mios.some((m) => igual(m.c, F.c) && m.f === F.f)) return aviso('Ese ya lo tienes guardado'); AJ.mios.unshift({ c: [...F.c], f: F.f }); AJ.mios = AJ.mios.slice(0, 60); guardaAj(); c.pinta(); aviso('Guardado en los míos'); }
    else if (d.li) usa({ t: 'liso', c: [d.li, ...(F.c.length > 1 ? F.c.slice(1) : ['#5B2BFF'])] }); else if (d.ft) { if (AJ.fondoF && F.t !== 'foto') return usa({ t: 'foto' }); pideArchivos('image/*', async ([f]) => { try { AJ.fondoF = (await guardaFoto(f)).f; usa({ t: 'foto' }); } catch (x) { aviso('No se puede abrir esa foto'); } }); }
    else if (d.ta) { AJ.tarj = d.ta === 'color' ? (HEX.test(AJ.tarj) ? AJ.tarj : mez(FON.fondo[0], '#FFFFFF', 0.35)) : d.ta; usa({}); }
  });
  c.el.addEventListener('input', (e) => { const d = e.target.dataset, v = e.target.value.toUpperCase(), F = AJ.fondo; if (d.ci) { const cs = [...F.c]; cs[d.ci] = v; if (cs.length < 2) cs.push('#5B2BFF'); AJ.fondo = { ...F, t: 'dif', c: cs }; e.target.parentNode.style.background = v; } else if (d.lx) AJ.fondo = { ...F, t: 'liso', c: [v, ...(F.c.length > 1 ? F.c.slice(1) : ['#5B2BFF'])] }; else if (d.ve) AJ.velo = +e.target.value; else if (d.tx) AJ.tarj = v; else return; aplica(); clearTimeout(quien.t); quien.t = setTimeout(guardaAj, 200); });
  c.el.addEventListener('change', (e) => { if (e.target.matches('input')) { e.target.blur(); guardaAj(); repinta(); } });
  ACT.borraFondo = (b) => { const i = +b.dataset.mi; pregunta('Borrar este fondo', 'Se quita de los tuyos. Si lo tienes puesto, sigue puesto.', 'Borrar', () => { AJ.mios.splice(i, 1); guardaAj(); c.pinta(); }, true); }; c.pinta();
};
const hsl = (h, s, l) => { s /= 100; l /= 100; const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)); return aHex([f(0) * 255, f(8) * 255, f(4) * 255]).toUpperCase(); };
ACT.traeCopia = () => pideCopia();

/* ---------- Bienvenida ---------- */
const instalada = () => navigator.standalone === true || matchMedia('(display-mode:standalone)').matches, esIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent);
function bienvenida() {
  const h = document.createElement('div'); h.className = 'hola'; $('#app').append(h);
  const dos = () => {
    h.innerHTML = `<img class="lg" alt="" src="logo-192.png"><h1>Apunta lo que no quieras olvidar</h1><p>Fotos, listas, dibujos y lo que se te ocurra, bien guardado en tus carpetas.</p><span style="margin-bottom:auto"></span><button class="lleno" id="hO">Empezar</button><button class="nor" id="hR">Ya tengo una copia</button>`;
    const fin = async () => { AJ.inicio = Date.now(); await guardaAj(); repinta(); h.animate([{ opacity: 1 }, { opacity: 0 }], { duration: quieto() ? 1 : 240, fill: 'forwards' }); setTimeout(() => h.remove(), 240); };
    $('#hO', h).onclick = async () => { $('#hO', h).disabled = true; let i = 0; if (!S.folders.length) for (const [name, tinta, kind] of [['Películas', 'rojo', 'peli'], ['Juegos', 'verde', 'juego'], ['Negocios', 'azul', ''], ['Ideas', 'naranja', '']]) { const f = { id: uid(), name, tinta, kind, secret: false, orden: ++i }; S.folders.push(f); await DB.put('folders', f).catch(falloGuardar); } fin(); }; $('#hR', h).onclick = () => pideCopia(fin);
  };
  if (esIOS() && !instalada()) { h.innerHTML = `<img class="lg" alt="" src="logo-192.png"><h1>Ponla en tu pantalla de inicio</h1><p>Así se abre como una app y tus notas están más seguras.</p><div class="grupo"><div class="op"><b>1</b><span>Toca Compartir ${ICO.comp}</span></div><div class="op"><b>2</b><span>Elige «Añadir a pantalla de inicio»</span></div><div class="op"><b>3</b><span>Ábrela desde el icono nuevo</span></div></div><button class="nor" id="hS">Seguir en Safari de todas formas</button>`; $('#hS', h).onclick = dos; } else dos();
}

/* ---------- Arranque ---------- */
const fueraEntra = () => { const e = $('#entra'); if (!e || e.classList.contains('fin')) return; e.classList.add('fin'); setTimeout(() => e.remove(), 260); };
async function arranca(mem) {
  let claves = [];
  try {
    if (mem) enMemoria(); else await DB.abre(); const [ns, fs, aj, pin, re, ks] = await Promise.all([DB.all('notes'), DB.all('folders'), DB.get('meta', 'ajustes'), DB.get('meta', 'pin'), DB.get('meta', 'rescate'), DB.keys('files')]);
    for (const n of ns) { const k = KINDS[n.kind]; const c = alDia(n); if (k && k.st && n.data.st >= k.st.length) { n.data.st = k.st.length - 1; } S.notes.set(n.id, n); if (c) DB.put('notes', n).catch(falloGuardar); } for (const f of fs) if (f.kind && !KINDS[f.kind]) f.kind = ''; S.folders = fs; AJ = leeAj(aj); PIN.reg = pin || null; if (re && typeof re.id === 'string') RE = re; claves = ks;
  } catch (e) { console.error(e); fueraEntra(); AJ = leeAj(); aplica(); $('#app').innerHTML = '<div class="hola"><h1 style="margin-top:auto">No se pueden abrir tus notas</h1><p style="margin-bottom:auto">Cierra la app del todo y ábrela otra vez. Si estás en navegación privada, usa una ventana normal.</p><button class="nor" id="sinG">Probarla sin guardar nada</button></div>'; $('#sinG').onclick = () => arranca(true); return; }
  $('#app').innerHTML = `<div id="raiz" class="raiz"><div class="scr"></div><header class="cab"><div class="tt" style="text-align:left;padding-left:4px">Carpetas</div><button class="bt" data-act="ajustes" aria-label="Ajustes">${ICO.ajus}</button></header><div class="aba"><button class="bt tx" data-act="nuevaCarp" style="height:50px;border-radius:25px;gap:9px">${ICO.carpM}Carpeta nueva</button><span class="sp"></span><button class="bt ll nuevo" data-act="nueva" aria-label="Nota nueva">${ICO.escribe}</button></div></div><div id="aviso" role="status"></div>`;
  const rs = $('#raiz .scr'); rs.addEventListener('scroll', () => $('#raiz').classList.toggle('baja', rs.scrollTop > 34), { passive: true }); aplica(); mide(); pintaRaiz(); abreLista('todas', true); if (mem) aviso('Modo de prueba: al cerrar se borra todo'); if (!AJ.inicio) bienvenida();
  { const g = $('#entra svg'), an = g && g.getAnimations && g.getAnimations()[0]; setTimeout(fueraEntra, quieto() ? 0 : clamp(900 - ((an && an.currentTime) || 0), 0, 900)); } limpia(claves).catch(() => {}); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  if ('serviceWorker' in navigator && /(^|\.)github\.io$|^localhost$/.test(location.hostname)) navigator.serviceWorker.register('./sw.js').catch(() => {});
}
let fuera = 0;
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { fuera = Date.now(); if (Ed.n) guarda(Ed.n, true); vuelca(); } else { const m = fuera && Date.now() - fuera > 6e4; if (S.libre && m) oculta(); mide(); if (m && !Ed.n && !hoja) repinta(); } });
addEventListener('pagehide', () => { if (Ed.n) guarda(Ed.n, true); vuelca(); });
arranca();
