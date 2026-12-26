/* ---------- Colores: cuentas para que siempre se lea ---------- */
const HEX = /^#[0-9a-f]{6}$/i;
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const aHex = (c) => '#' + c.map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
const mez = (a, b, t) => { const x = rgb(a), y = rgb(b); return aHex(x.map((v, i) => v + (y[i] - v) * t)); };
const luz = (h) => { const c = rgb(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const contraste = (a, b) => { const x = luz(a), y = luz(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const alfa = (h, a) => `rgba(${rgb(h).join(',')},${a})`;
const sobreColor = (h) => (contraste('#FFFFFF', h) >= 3 ? '#FFFFFF' : '#14121C');
function legible(c, fondo, min) { // aclara u oscurece lo justo; «fondo» puede ser varios colores a la vez
  const fs = Array.isArray(fondo) ? fondo : [fondo], peor = (x) => Math.min(...fs.map((f) => contraste(x, f))); if (peor(c) >= min) return c;
  const a = peor('#FFFFFF') > peor('#000000') ? '#FFFFFF' : '#000000'; for (let t = 0.06; t < 1; t += 0.06) { const m = mez(c, a, t); if (peor(m) >= min) return m; } return a;
}
// Los tonos que de verdad quedan detrás del texto
const detras = (e) => ({ degradado: [e.papel, mez(e.papel, e.color2, 0.55), e.color2], luces: [e.papel, mez(e.papel, e.acento, 0.36), mez(e.papel, e.color2, 0.36)], pixel: [e.papel, mez(e.papel, e.color2, 0.3)] }[e.fondo] || [e.papel]);
const hsl = (h, s, l) => { s /= 100; l /= 100; const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)); return aHex([f(0) * 255, f(8) * 255, f(4) * 255]); };

/* ---------- Temas ---------- */
const LETRAS = { posdata: ['Elegante', 'Posdata,system-ui'], sistema: ['La del iPhone', '-apple-system,system-ui'], redonda: ['Redonda', 'Redonda,system-ui'], libro: ['Libro', 'Libro,Georgia,serif'], revista: ['Revista', 'Revista,Georgia,serif'], mano: ['A mano', 'Mano,cursive'], cursiva: ['Cursiva', 'Cursiva,cursive'], pixel: ['Píxel', 'Pixel,monospace'], maquina: ['Máquina', 'Maquina,monospace'], cartel: ['Cartel', 'Cartel,Impact,sans-serif'], mia: ['La mía', 'LetraMia,system-ui'] };
const FONDOS = { liso: 'Liso', degradado: 'Degradado', luces: 'Luces', cuaderno: 'Cuaderno', cuadricula: 'Cuadrícula', puntos: 'Puntos', corcho: 'Corcho', pixel: 'Píxeles', foto: 'Mi foto' };
const TARJ = { ninguna: 'Sin tarjeta', solida: 'Lisas', borde: 'Con borde', cristal: 'Cristal', posit: 'Pósit', relieve: 'Relieve' };
const HOJAS = { lisa: 'Lisa', rayas: 'Rayas', puntos: 'Puntos', cuadros: 'Cuadros' };
const NAVS = { texto: 'Texto', iconos: 'Iconos', ambos: 'Los dos' };
const EST0 = { tema: 'papel', papel: '#FAFBFE', texto: '#14183A', acento: '#2438C9', color2: '#C9D3FF', marca: '#FFEE7D', tarjeta: '#FFFFFF', fondo: 'liso', fondoF: null, velo: 0.65, borroso: 0, fondoNota: true, hoja: 'lisa', letraT: 'posdata', letraC: 'posdata', k: 1, peso: 560, tarj: 'ninguna', esq: 10, aire: 1, giro: 0, nav: 'texto', lado: 'der', boton: 'redondo', carpetas: 'nombres', vista: 'lista', anima: true };
const TEMAS = {
  papel: ['Papel', {}],
  negro: ['Papel negro', { papel: '#000000', texto: '#ECEEF9', acento: '#93A1FF', color2: '#1B2150', marca: '#FFE75A', tarjeta: '#14161F' }],
  cristal: ['Cristal oscuro', { papel: '#14101F', texto: '#F6F1FF', acento: '#FF9EC4', color2: '#4C7DFF', marca: '#FFE08A', tarjeta: '#2A2440', fondo: 'luces', letraT: 'sistema', letraC: 'sistema', peso: 700, tarj: 'cristal', esq: 22, nav: 'iconos', carpetas: 'tarjetas' }],
  corcho: ['Corcho', { papel: '#D2AC7C', texto: '#2B1C10', acento: '#A3201B', color2: '#B98D5A', marca: '#FFE36E', tarjeta: '#FFFDF5', fondo: 'corcho', fondoNota: false, letraT: 'cursiva', letraC: 'mano', peso: 700, k: 1.06, tarj: 'posit', esq: 3, giro: 1.4, carpetas: 'tarjetas', vista: 'mosaico' }],
  juego: ['Videojuego', { papel: '#2A1B5E', texto: '#FFF7E3', acento: '#FFD23F', color2: '#FF4F79', marca: '#5CF2C8', tarjeta: '#3E2B86', fondo: 'pixel', letraT: 'pixel', letraC: 'redonda', peso: 600, tarj: 'relieve', esq: 6, nav: 'ambos', boton: 'cuadrado', carpetas: 'tarjetas' }],
  cuaderno: ['Cuaderno', { papel: '#FDFDFB', texto: '#1D2C6B', acento: '#C92A2A', color2: '#C6D8F2', marca: '#FFF07A', tarjeta: '#FFFFFF', fondo: 'cuaderno', letraT: 'cursiva', letraC: 'mano', peso: 700, k: 1.06, hoja: 'rayas' }],
};
const temaDe = (id) => ({ ...EST0, ...TEMAS[id][1], tema: id });
const uno = (v, o, d) => (Object.prototype.hasOwnProperty.call(o, v) ? v : d), num = (v, a, b, d) => (Number.isFinite(+v) && v !== null && v !== '' ? clamp(+v, a, b) : d), idOk = (v) => (typeof v === 'string' && /^[\w-]{1,40}$/.test(v) ? v : null);
function sanea(e) { // nada raro, venga de donde venga (copias incluidas)
  const o = { ...EST0 }; if (!e || typeof e !== 'object') return o; for (const c of ['papel', 'texto', 'acento', 'color2', 'marca', 'tarjeta']) if (HEX.test(e[c])) o[c] = e[c];
  o.tema = idOk(e.tema) || 'mio'; o.fondo = uno(e.fondo, FONDOS, 'liso'); o.fondoF = idOk(e.fondoF); if (o.fondo === 'foto' && !o.fondoF) o.fondo = 'liso'; o.velo = num(e.velo, 0, 0.95, 0.55); o.borroso = num(e.borroso, 0, 24, 0); o.fondoNota = e.fondoNota !== false; o.hoja = uno(e.hoja, HOJAS, 'lisa');
  o.letraT = uno(e.letraT, LETRAS, 'posdata'); o.letraC = uno(e.letraC, LETRAS, 'posdata'); o.k = num(e.k, 0.85, 1.35, 1); o.peso = num(e.peso, 300, 800, 560); o.tarj = uno(e.tarj, TARJ, 'ninguna'); o.esq = num(e.esq, 0, 28, 10); o.aire = num(e.aire, 0.6, 1.6, 1); o.giro = num(e.giro, 0, 3, 0);
  o.nav = uno(e.nav, NAVS, 'texto'); o.lado = e.lado === 'izq' ? 'izq' : 'der'; o.boton = e.boton === 'cuadrado' ? 'cuadrado' : 'redondo'; o.carpetas = e.carpetas === 'tarjetas' ? 'tarjetas' : 'nombres'; o.vista = e.vista === 'mosaico' ? 'mosaico' : 'lista'; o.anima = e.anima !== false; return o;
}
const deNoche = () => matchMedia('(prefers-color-scheme:dark)').matches;
const look = () => (AJ.noche && deNoche() ? AJ.noche : AJ.est); // la estética general
const lookCarp = (id) => { const f = id && carpeta(id); return f && f.est ? { ...f.est, nav: look().nav, lado: look().lado } : look(); };
// Dentro de una nota: si el fondo distrae, se escribe sobre una hoja lisa del color de las tarjetas
const lookNota = (n) => { const e = lookCarp(n.folder); return e.fondoNota ? (['foto', 'corcho', 'pixel'].includes(e.fondo) ? { ...e, velo: Math.max(e.velo, 0.82) } : e) : { ...e, papel: e.tarjeta, fondo: 'liso' }; };
const colorTarj = (e) => (['solida', 'posit', 'relieve'].includes(e.tarj) ? e.tarjeta : e.papel);
function tintaHex(t, base, min) { const x = HEX.test(t) ? t : (TINTAS.find((q) => q[0] === t) || TINTAS[0])[2], bs = Array.isArray(base) ? base : [base]; return legible(x, bs, min || (luz(bs[0]) < 0.3 ? 4.2 : 3.6)); }
function colorDe(t, e = look(), donde) { const h = donde === 2 ? tintaHex(t, e.papel, 1.7) : tintaHex(t, donde && colorTarj(e) !== e.papel ? colorTarj(e) : detras(e)); return `--c:${h};--cs:${sobreColor(h)}`; } // donde: 1 en una tarjeta, 2 como relleno

let corchoUrl = '';
function corcho() { // textura dibujada en el momento, sin descargar nada
  if (corchoUrl) return corchoUrl; const c = document.createElement('canvas'); c.width = c.height = 320; const x = c.getContext('2d'); let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 2600; i++) { const a = R() * 320, b = R() * 320, r = 0.6 + R() * R() * 5, o = R() < 0.55; x.fillStyle = o ? `rgba(70,38,12,${0.05 + R() * 0.2})` : `rgba(255,232,190,${0.05 + R() * 0.22})`; for (const dx of [-320, 0, 320]) for (const dy of [-320, 0, 320]) { x.beginPath(); x.ellipse(a + dx, b + dy, r, r * (0.45 + (i % 5) / 9), i, 0, 7); x.fill(); } } return (corchoUrl = c.toDataURL('image/png'));
}
function vars(e) {
  const p = e.papel, ds = detras(e), osc = luz(p) < 0.3, t = legible(e.texto, ds, 4.5), ct = colorTarj(e), cs = ct === p ? ds : ct, tt = legible(e.texto, cs, 4.5), b = legible(e.acento, ds, 3.2), hoja = osc ? mez(p, '#FFFFFF', 0.07) : mez(p, '#FFFFFF', 0.55), th = legible(e.texto, hoja, 4.5), li = mez(t, p, 0.86), cart = (o) => ({ '--t-bg': 'transparent', '--t-bor': '0px solid transparent', '--t-som': 'none', '--t-px': '14px', '--t-py': 13 * e.aire + 'px', '--t-gap': 12 * e.aire + 'px', '--t-mez': '0%', ...o });
  const T = { ninguna: () => cart({ '--t-px': '0px', '--t-gap': '0px' }), solida: () => cart({ '--t-bg': ct }), borde: () => cart({ '--t-bor': `1.6px solid ${mez(t, p, 0.55)}` }), cristal: () => cart({ '--t-bg': osc ? 'rgba(255,255,255,.09)' : 'rgba(255,255,255,.5)', '--t-bor': `1px solid ${osc ? 'rgba(255,255,255,.16)' : 'rgba(255,255,255,.8)'}`, '--t-som': `0 10px 30px ${osc ? 'rgba(0,0,0,.22)' : 'rgba(30,30,60,.08)'}` }), posit: () => cart({ '--t-bg': ct, '--t-mez': '17%', '--t-som': '0 1px 1px rgba(40,20,0,.18),0 9px 14px -6px rgba(40,20,0,.34)' }), relieve: () => cart({ '--t-bg': ct, '--t-bor': `2.5px solid ${mez(tt, ct, 0.12)}`, '--t-som': `4px 4px 0 ${osc ? 'rgba(0,0,0,.55)' : t}` }) }[e.tarj]();
  const f = (id) => LETRAS[id][1], linH = `calc(30px*${e.k})`;
  return { '--papel': p, '--tinta': t, '--agua': legible(mez(t, p, e.fondo === 'foto' ? 0.14 : 0.36), ds, 4.5), '--linea': li, '--hoja': hoja, '--h-tinta': th, '--h-agua': legible(mez(th, hoja, 0.36), hoja, 4.5), '--h-linea': mez(th, hoja, 0.86), '--h-boli': legible(e.acento, hoja, 3.2), '--boli': b, '--sobre': sobreColor(b), '--color2': e.color2, '--marca': e.marca, '--marca-t': sobreColor(e.marca), '--rojo': legible('#C4202F', ds, 4.5), '--t-tinta': tt, '--t-agua': legible(mez(tt, ct, e.fondo === 'foto' && ct === p ? 0.14 : 0.34), cs, 4.5), '--t-linea': mez(tt, ct, 0.86), '--t-boli': legible(e.acento, cs, 3.2),
    '--ft': f(e.letraT), '--fc': f(e.letraC), '--flar': e.letraT === 'posdata' ? 100 : 0, '--peso': e.peso, '--k': e.k, '--r': e.esq + 'px', '--rf': Math.min(e.esq, 12) + 'px', '--rb': e.boton === 'cuadrado' ? Math.max(4, e.esq) + 'px' : '99px', '--rs': Math.max(e.esq, e.tarj === 'relieve' ? 6 : 14) + 'px', '--giro': e.giro, '--aire': e.aire,
    '--nav-bg': e.fondo === 'liso' && e.nav === 'texto' ? `linear-gradient(${alfa(p, 0)},${p} 30%)` : alfa(p, 0.93), '--nav-bl': e.fondo === 'liso' && e.nav === 'texto' ? 'none' : 'blur(16px) saturate(1.3)',
    '--h-bg': e.hoja === 'rayas' ? `repeating-linear-gradient(transparent 0 calc(${linH} - 1px),${mez(e.color2, p, 0.15)} calc(${linH} - 1px) ${linH})` : 'none', '--h-pat': e.hoja === 'puntos' ? `radial-gradient(circle,${mez(t, p, 0.75)} 1.2px,transparent 1.5px) 0 0/22px 22px` : e.hoja === 'cuadros' ? `linear-gradient(${li} 1px,transparent 1px) 0 0/24px 24px,linear-gradient(90deg,${li} 1px,transparent 1px) 0 0/24px 24px` : 'none', 'color-scheme': osc ? 'dark' : 'light', ...T };
}
function viste(el, e, conFondo = true) {
  const v = vars(e); for (const k in v) el.style.setProperty(k, v[k]); el.dataset.tarj = e.tarj; el.dataset.anima = e.anima ? 'si' : 'no'; if (!conFondo) return;
  const caja = el === document.documentElement ? $('#app') : el; if (!caja) return; let f = [...caja.children].find((x) => x.classList.contains('fondo')); if (!f) { f = document.createElement('div'); f.className = 'fondo'; caja.prepend(f); }
  const firma = JSON.stringify([e.fondo, e.fondoF, e.velo, e.borroso, e.papel, e.color2, e.acento, e.texto]); if (f.dataset.firma === firma) return; f.dataset.firma = firma; f.dataset.t = e.fondo; f.innerHTML = ''; const p = e.papel, c = e.color2, li = mez(e.texto, p, 0.9);
  f.style.background = { degradado: `linear-gradient(165deg,${p} 10%,${c})`, cuaderno: `linear-gradient(90deg,transparent 13px,${alfa(e.acento, 0.5)} 13px 14.5px,transparent 14.5px),repeating-linear-gradient(transparent 0 29px,${alfa(c, 0.75)} 29px 30px) ${p}`, cuadricula: `linear-gradient(${li} 1px,transparent 1px) 0 0/24px 24px,linear-gradient(90deg,${li} 1px,transparent 1px) 0 0/24px 24px ${p}`, puntos: `radial-gradient(circle,${mez(e.texto, p, 0.78)} 1.2px,transparent 1.6px) 0 0/20px 20px ${p}`, pixel: `conic-gradient(${alfa(c, 0.13)} 25%,transparent 0 50%,${alfa(c, 0.13)} 0 75%,transparent 0) 0 0/32px 32px,linear-gradient(${p},${mez(p, c, 0.24)})` }[e.fondo] || p;
  if (e.fondo === 'corcho') { f.style.background = `url(${corcho()}) 0 0/320px ${p}`; if (e.velo > 0.8) f.innerHTML = `<i style="background:${alfa(p, 0.6)}"></i>`; }
  if (e.fondo === 'luces') f.innerHTML = [[e.acento, '-22%', '-6%', 95], [c, '42%', '34%', 120], [mez(e.acento, c, 0.5), '-34%', '66%', 105]].map(([q, x, y, w], i) => `<b style="background:radial-gradient(circle,${alfa(q, 0.42)},${alfa(q, 0)} 68%);left:${x};top:${y};width:${w}vmax;height:${w}vmax;max-width:760px;max-height:760px;animation-delay:${-i * 7}s"></b>`).join('');
  if (e.fondo === 'foto') urlDe(e.fondoF).then((u) => { if (u && f.dataset.firma === firma) f.innerHTML = `<img alt="" src="${u}" style="filter:${e.borroso ? `blur(${e.borroso}px)` : 'none'};transform:scale(${1 + e.borroso / 130})"><i style="background:${alfa(p, e.velo)}"></i>`; }).catch(() => {});
}
async function cargaLetraMia() { if (!AJ.letraF) return false; try { const r = await DB.get('files', AJ.letraF); if (!r) return false; const f = new FontFace('LetraMia', r.buf.slice(0)); await f.load(); document.fonts.add(f); return true; } catch (e) { return false; } }
function aplica() {
  const e = look(); viste(document.documentElement, e); for (const c of capas) if (c.look) viste(c.el, c.look()); const n = $('#nav'); if (n) { n.dataset.nav = e.nav; n.dataset.lado = e.lado; }
  $('meta[name=theme-color]').content = e.papel; document.documentElement.style.background = e.papel; try { localStorage.setItem('posdata-fondo', e.papel); } catch (x) {}
}

/* ---------- Inicio a medida ---------- */
const SECC = { frase: 'La pregunta', rapidos: 'Botones rápidos', rescate: 'Rescate', fijadas: 'Fijadas', ultimas: 'Últimas' };
const RAPS = { voz: ['Dictar', 'mic', 'rapVoz'], foto: ['Foto', 'foto', 'rapFoto'], dib: ['Dibujo', 'dib', 'rapDib'], ficha: ['Ficha', 'ficha', 'rapFicha'], graba: ['Audio', 'onda', 'rapGraba'], pega: ['Pegar', 'pega', 'rapPega'] };
const INI0 = { frase: '¿Qué no quieres olvidar?', nombre: 'Notas', orden: Object.keys(SECC), fuera: [], raps: ['voz', 'foto', 'dib', 'ficha'], cuantas: 40 };
function saneaIni(o) { o = o && typeof o === 'object' ? o : {}; const or = Array.isArray(o.orden) ? [...new Set(o.orden)].filter((x) => SECC[x]) : []; return { frase: String(o.frase ?? INI0.frase).slice(0, 60), nombre: String(o.nombre ?? INI0.nombre).slice(0, 24), orden: [...or, ...INI0.orden.filter((x) => !or.includes(x))], fuera: (Array.isArray(o.fuera) ? o.fuera : []).filter((x) => SECC[x]), raps: (Array.isArray(o.raps) ? o.raps : INI0.raps).filter((x) => RAPS[x]), cuantas: num(o.cuantas, 5, 40, 40) }; }
ACT.rapGraba = () => { abreNota(creaNota()); Voz.graba(); };
ACT.rapPega = () => { abreNota(creaNota()); ACT.xPega(); };

/* ---------- Pantalla de estética ---------- */
function sorpresa() { // hasta que salga una que se lea bien
  for (let i = 0; i < 25; i++) { const e = azar(), v = vars(e); if (detras(e).every((f) => contraste(v['--tinta'], f) >= 4.5 && contraste(v['--agua'], f) >= 4.5 && contraste(v['--boli'], f) >= 3)) return e; } return temaDe('cristal');
}
function azar() {
  const R = (a, b) => a + Math.random() * (b - a), de = (o) => { const k = Object.keys(o); return k[Math.floor(Math.random() * k.length)]; }, h = R(0, 360), h2 = (h + [30, 150, 180, 210][Math.floor(R(0, 4))]) % 360, osc = Math.random() < 0.5, le = de(LETRAS), pap = osc ? hsl(h, R(15, 45), R(6, 14)) : hsl(h, R(25, 80), R(88, 97));
  const fo = ['liso', 'degradado', 'luces', 'cuadricula', 'puntos', 'pixel'][Math.floor(R(0, 6))];
  return sanea({ ...EST0, tema: 'mio', papel: pap, texto: osc ? hsl(h, 25, 95) : hsl(h, 50, 14), acento: osc ? hsl(h2, 85, 70) : hsl(h2, 75, 40), color2: osc ? hsl(h, 60, 34) : hsl(h, 75, 82), marca: hsl((h2 + 60) % 360, 95, 74), tarjeta: osc ? hsl(h, 30, 19) : '#FFFFFF', fondo: fo, letraT: le === 'mia' ? 'posdata' : le, letraC: ['posdata', 'sistema', 'redonda', 'libro'][Math.floor(R(0, 4))], peso: Math.round(R(500, 750)), tarj: de(TARJ), esq: Math.round(R(0, 26)), giro: Math.random() < 0.2 ? 1 : 0, nav: de(NAVS), boton: Math.random() < 0.6 ? 'redondo' : 'cuadrado', carpetas: Math.random() < 0.5 ? 'nombres' : 'tarjetas', vista: Math.random() < 0.6 ? 'lista' : 'mosaico' });
}
function mini(e, nom, id, on) { // miniatura de un tema
  const v = vars(e), st = Object.entries(v).map(([a, b]) => `${a}:${b}`).join(';').replace(/"/g, "'");
  return `<button class="tema ${on ? 'on' : ''}" data-tema="${esc(id)}"><span class="tm" style="${esc(st)}" data-fm="${esc(JSON.stringify([e.fondo, e.papel, e.color2, e.acento, e.texto]))}"><span class="g">Aa</span><span class="ta"><i></i><i></i></span><u></u></span><small>${esc(nom)}</small></button>`;
}
ACT.estetica = (b) => { cierraHoja(); abreEstetica(b.dataset.id || null); };
function abreEstetica(cid) {
  const f = cid ? carpeta(cid) : null; let tab = 'temas', noche = !f && !!AJ.noche && deNoche(); const antes = structuredClone(f ? f.est || null : { est: AJ.est, noche: AJ.noche, par: AJ.par, ini: AJ.ini });
  const lee = () => (f ? f.est || look() : noche && AJ.noche ? AJ.noche : AJ.est);
  const pon = (e) => { if (f) { f.est = e; guardaCarp(f); } else if (AJ.noche && !AJ.par) { AJ.est = e; AJ.noche = null; noche = false; guardaAj(); } else { // la primera vez que eliges algo, vale para día y noche
    if (noche && AJ.noche) AJ.noche = e; else AJ.est = e; guardaAj(); } };
  const c = abreCapa('dentro estet', '<header class="cab"></header><div class="muestra"></div><div class="est pes"></div><div class="scr"></div>', { look: () => lee() });
  let t = 0; const pinta = (solo) => { aplica(); muestra(); if (!solo) c.pinta(); clearTimeout(t); t = setTimeout(repinta, 250); };
  const pone = (k, v, solo) => { pon(sanea({ ...lee(), [k]: v, tema: 'mio' })); pinta(solo); };
  const muestra = () => {
    const e = lee(), cs = carpetasVis(), n1 = f || cs[0] || { name: 'Películas', tinta: 'rojo' }, n2 = cs[1] || { name: 'Juegos', tinta: 'verde' }, fl = (tt, s, q) => `<div class="fila"><div class="c"><div class="t">${tt}</div><div class="s">${s}</div><div class="m"><b style="${colorDe(q.tinta, e, 1)}">${esc(q.name)}</b><span>ayer</span></div></div></div>`;
    $('.muestra', c.el).innerHTML = `<div class="g mt">${esc(f ? f.name : AJ.ini.frase)}</div><div class="${e.vista === 'mosaico' ? 'mosa' : ''}"><div>${fl('Ver <span class="sub">Interstellar</span>', 'Me la han recomendado', n1)}</div><div>${fl('Regalo de cumple', '1 de 3 hechas', f || n2)}</div></div>`;
  };
  const seg = (k, ops, e) => `<div class="chips">${Object.entries(ops).map(([v, n]) => `<button class="chip ${String(e[k]) === v ? 'on' : ''}" data-k="${k}" data-v="${v}" ${k.startsWith('letra') ? `style="font-family:${LETRAS[v][1].replace(/"/g, "'")}"` : ''}>${n}</button>`).join('')}</div>`;
  const des = (k, n, a, b, s, e, tx) => `<label class="aju">${n}<input type="range" data-r="${k}" min="${a}" max="${b}" step="${s}" value="${e[k]}">${tx || ''}</label>`, inter = (k, n, sub, on) => `<button class="aju ${on ? 'on' : ''}" data-i="${k}"><span>${n}${sub ? `<small>${sub}</small>` : ''}</span><span class="inter"></span></button>`, tit = (x) => `<div class="et">${x}</div>`;
  const nomL = Object.fromEntries(Object.entries(LETRAS).map(([k, v]) => [k, v[0]]));
  const P = {
    temas: (e) => `${f ? `<button class="aju ${f.est ? '' : 'on'}" id="igual"><span>Igual que el resto de la app<small>Quita la estética propia de esta carpeta</small></span><span class="inter"></span></button>` : AJ.noche ? `<div class="est" style="margin-bottom:6px"><button data-dn="0" class="${noche ? '' : 'on'}">De día</button><button data-dn="1" class="${noche ? 'on' : ''}">De noche</button></div>` : ''}
      <div class="temas">${Object.entries(TEMAS).map(([id, [n]]) => mini(temaDe(id), n, id, e.tema === id && (!f || f.est))).join('')}${AJ.mios.map((m) => mini(m.est, m.nombre, 'm:' + m.id)).join('')}</div>
      <button class="op" id="sorp">${ICO.estr}Sorpréndeme</button><button class="op" id="guarT">${ICO.mas}Guardar mi estética como tema</button>${AJ.mios.length ? `<p class="agua" style="font-size:15px">Mantén pulsado un tema tuyo para borrarlo.</p>` : ''}
      ${f ? '' : inter('noche', 'Cambiar de noche', 'Otra estética cuando el iPhone esté en modo oscuro', !!AJ.noche)}`,
    colores: (e) => `${[['papel', 'Fondo'], ['texto', 'Texto'], ['acento', 'Color principal'], ['color2', 'Segundo color', 'Para degradados, luces y rayas'], ['tarjeta', 'Tarjetas'], ['marca', 'Subrayador']].map(([k, n, s]) => `<label class="aju"><span>${n}${s ? `<small>${s}</small>` : ''}</span><input type="color" data-r="${k}" value="${e[k].toLowerCase()}"></label>`).join('')}<p class="agua" id="lee" style="font-size:15px;margin-top:12px">${contraste(e.texto, e.papel) < 4.5 ? 'El texto se parece demasiado al fondo, así que lo oscurezco o aclaro un poco para que se lea.' : ''}</p>${f ? '' : `<p class="agua" style="font-size:15px">El color de cada carpeta se cambia en Carpetas, manteniéndola pulsada.</p>`}`,
    fondo: (e) => `${tit('Tipo de fondo')}${seg('fondo', FONDOS, e)}${e.fondo === 'foto' ? `<button class="op" id="otraF">${ICO.foto}Cambiar la foto</button>${des('velo', 'Tapar la foto', 0, 0.95, 0.05, e)}${des('borroso', 'Desenfoque', 0, 24, 1, e)}` : ''}${inter('fondoNota', 'También dentro de las notas', 'Si no, escribes sobre una hoja del color de las tarjetas', e.fondoNota)}${tit('Hoja al escribir')}${seg('hoja', HOJAS, e)}`,
    letra: (e) => `${tit('Títulos')}${seg('letraT', nomL, e)}${tit('Texto')}${seg('letraC', nomL, e)}${des('k', 'Tamaño', 0.85, 1.35, 0.05, e)}${des('peso', 'Grosor de los títulos', 300, 800, 20, e)}<button class="op" id="subeL">${ICO.letra}${AJ.letraF ? 'Cambiar mi tipo de letra' : 'Subir mi tipo de letra'}</button>`,
    formas: (e) => `${tit('Tarjetas')}${seg('tarj', TARJ, e)}${des('esq', 'Esquinas redondas', 0, 28, 1, e)}${des('giro', 'Torcidas', 0, 3, 0.2, e)}${des('aire', 'Espacio entre notas', 0.6, 1.6, 0.1, e)}${tit('Notas')}${seg('vista', { lista: 'En lista', mosaico: 'En mosaico' }, e)}${f ? '' : `${tit('Carpetas')}${seg('carpetas', { nombres: 'Nombres grandes', tarjetas: 'Tarjetas de color' }, e)}${tit('Barra de abajo')}${seg('nav', NAVS, e)}${tit('Botón +')}${seg('lado', { der: 'A la derecha', izq: 'A la izquierda' }, e)}`}${tit('Botones')}${seg('boton', { redondo: 'Redondos', cuadrado: 'Cuadrados' }, e)}${inter('anima', 'Animaciones', '', e.anima)}`,
    inicio: () => `<div class="camp"><label for="iN">Nombre</label><input id="iN" maxlength="24" value="${esc(AJ.ini.nombre)}"></div><div class="camp"><label for="iF">Pregunta</label><input id="iF" maxlength="60" value="${esc(AJ.ini.frase)}"></div>${tit('Qué sale y en qué orden')}${AJ.ini.orden.map((s, i) => `<div class="aju ${AJ.ini.fuera.includes(s) ? '' : 'on'}"><span>${SECC[s]}</span><span class="sp"></span><button class="ico" data-su="${i}" aria-label="Subir ${SECC[s]}">${ICO.sube}</button><button class="inter" data-se="${s}" style="margin:0" aria-label="${SECC[s]}"></button></div>`).join('')}${tit('Botones rápidos')}<div class="chips">${Object.entries(RAPS).map(([k, [n]]) => `<button class="chip ${AJ.ini.raps.includes(k) ? 'on' : ''}" data-ra="${k}">${n}</button>`).join('')}</div>${tit('Cuántas últimas')}<div class="chips">${[5, 10, 20, 40].map((q) => `<button class="chip ${AJ.ini.cuantas === q ? 'on' : ''}" data-cu="${q}">${q}</button>`).join('')}</div>`,
  };
  c.pinta = () => {
    const e = lee(), s = $('.scr', c.el), y = s.scrollTop, xs = $$('.chips', s).map((q) => q.scrollLeft);
    if (document.activeElement && s.contains(document.activeElement) && document.activeElement.matches('input')) return; // no cortar mientras se escribe o se mueve
    $('.cab', c.el).innerHTML = `<button class="ico" data-act="atras" aria-label="Volver">${ICO.atras}</button><span class="g" style="font-size:20px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${f ? esc(f.name) : 'Estética'}</span><span class="sp"></span><button class="txt" id="esAt" style="padding-right:14px">Como estaba</button>`;
    const ts = { temas: 'Temas', colores: 'Colores', fondo: 'Fondo', letra: 'Letra', formas: 'Formas', ...(f ? {} : { inicio: 'Inicio' }) }, pe = $('.pes', c.el), x = pe.scrollLeft; pe.innerHTML = Object.entries(ts).map(([k, n]) => `<button data-pe="${k}" class="${tab === k ? 'on' : ''}">${n}</button>`).join(''); pe.scrollLeft = x;
    s.innerHTML = P[tab](e); $$('.chips', s).forEach((q, i) => { q.scrollLeft = xs[i] || 0; }); s.scrollTop = y; fondosMini(s); $$('.tema[data-tema^="m:"]', s).forEach((b) => { b.dataset.largo = 'borraTema'; });
    $('#esAt', c.el).onclick = () => { const a = structuredClone(antes); if (f) { f.est = a; guardaCarp(f); } else { Object.assign(AJ, a); guardaAj(); if (!AJ.noche) noche = false; } pinta(); aviso('Como estaba al entrar'); };
    const el = (id, fn) => { const q = $(id, s); if (q) q.onclick = fn; };
    el('#igual', () => { if (f.est) { f.est = null; guardaCarp(f); } else pon({ ...look(), tema: 'mio' }); pinta(); }); el('#sorp', () => { pon(sorpresa()); pinta(); }); el('#otraF', () => ponFoto());
    el('#guarT', () => { abreHoja('<h3 class="g">Guardar tema</h3><input class="linea" id="tN" placeholder="Nombre del tema" maxlength="24" autocomplete="off"><button class="lleno" id="tO">Guardar tema</button>'); $('#tN').focus(); $('#tO').onclick = () => { const n = $('#tN').value.trim(); if (!n) return $('#tN').focus(); AJ.mios.push({ id: uid(), nombre: n, est: structuredClone(lee()) }); guardaAj(); cierraHoja(); c.pinta(); aviso('Tema guardado'); }; });
    el('#subeL', () => pideArchivos('.ttf,.otf,.woff,.woff2,font/*', async ([q]) => { try { const buf = await q.arrayBuffer(), ff = new FontFace('LetraMia', buf.slice(0)); await ff.load(); AJ.letraF = await guardaBlob(new Blob([buf], { type: 'font/ttf' }), q.name); document.fonts.add(ff); await guardaAj(); pone('letraT', 'mia'); aviso('Tu letra está puesta en los títulos'); } catch (x) { aviso('Ese archivo no es un tipo de letra (.ttf, .otf o .woff2)'); } }));
    if (tab === 'inicio') { const g = () => { guardaAj(); muestra(); clearTimeout(t); t = setTimeout(repinta, 300); }; $('#iN', s).oninput = (ev) => { AJ.ini.nombre = ev.target.value; g(); }; $('#iF', s).oninput = (ev) => { AJ.ini.frase = ev.target.value; g(); }; }
  };
  const ponFoto = () => pideArchivos('image/*', async ([q]) => { try { const r = await guardaFoto(q); pon(sanea({ ...lee(), fondo: 'foto', fondoF: r.f, tema: 'mio' })); pinta(); } catch (x) { aviso('No se puede abrir esa imagen'); } });
  ACT.borraTema = (b) => { const id = b.dataset.tema.slice(2), m = AJ.mios.find((q) => q.id === id); if (m) pregunta(`Borrar «${m.nombre}»`, 'Se quita de tus temas. La estética que tienes puesta no cambia.', 'Borrar tema', () => { AJ.mios = AJ.mios.filter((q) => q.id !== id); guardaAj(); c.pinta(); }, true); };
  c.el.addEventListener('click', (ev) => {
    const b = ev.target.closest('button'); if (!b || Date.now() - ultLargo < 350) return; const d = b.dataset;
    if (d.pe) { tab = d.pe; if (document.activeElement) document.activeElement.blur(); $('.scr', c.el).scrollTop = 0; c.pinta(); }
    else if (d.tema) { const m = d.tema.startsWith('m:') && AJ.mios.find((q) => 'm:' + q.id === d.tema); pon(m ? sanea(structuredClone(m.est)) : temaDe(d.tema)); pinta(); }
    else if (d.dn) { noche = d.dn === '1'; AJ.par = true; guardaAj(); pinta(); }
    else if (d.i === 'noche') { AJ.noche = AJ.noche ? null : temaDe('negro'); AJ.par = true; noche = !!AJ.noche; guardaAj(); pinta(); }
    else if (d.i) pone(d.i, !lee()[d.i]);
    else if (d.k) { if (d.k === 'fondo' && d.v === 'foto' && !lee().fondoF) return ponFoto(); if (d.v === 'mia' && !AJ.letraF) return $('#subeL', c.el).click(); pone(d.k, d.v); }
    else if (d.ra) { const r = AJ.ini.raps; AJ.ini.raps = r.includes(d.ra) ? r.filter((x) => x !== d.ra) : [...r, d.ra]; guardaAj(); pinta(); }
    else if (d.cu) { AJ.ini.cuantas = +d.cu; guardaAj(); pinta(); }
    else if (d.se) { const u = AJ.ini.fuera; AJ.ini.fuera = u.includes(d.se) ? u.filter((x) => x !== d.se) : [...u, d.se]; guardaAj(); pinta(); }
    else if (d.su) { const i = +d.su, o = AJ.ini.orden; if (i > 0) { [o[i - 1], o[i]] = [o[i], o[i - 1]]; guardaAj(); pinta(); } }
  });
  c.el.addEventListener('input', (ev) => { const k = ev.target.dataset.r; if (k) pone(k, ev.target.type === 'range' ? +ev.target.value : ev.target.value, true); });
  c.el.addEventListener('change', (ev) => { if (ev.target.dataset.r) { ev.target.blur(); c.pinta(); } });
  c.cierra = () => { clearTimeout(t); }; muestra(); c.pinta();
}
function fondosMini(r) { for (const x of $$('[data-fm]', r)) { const [t, p, c, a, tx] = JSON.parse(x.dataset.fm); x.removeAttribute('data-fm'); x.style.background = t === 'corcho' ? `url(${corcho()}) 0 0/200px ${p}` : t === 'luces' ? `radial-gradient(circle at 0 0,${alfa(a, 0.6)},transparent 60%),radial-gradient(circle at 100% 80%,${alfa(c, 0.65)},transparent 65%) ${p}` : t === 'degradado' ? `linear-gradient(165deg,${p},${c})` : t === 'cuaderno' ? `linear-gradient(90deg,transparent 8px,${alfa(a, 0.5)} 8px 9px,transparent 9px),repeating-linear-gradient(transparent 0 13px,${alfa(c, 0.8)} 13px 14px) ${p}` : t === 'pixel' ? `conic-gradient(${alfa(c, 0.2)} 25%,transparent 0 50%,${alfa(c, 0.2)} 0 75%,transparent 0) 0 0/20px 20px ${p}` : t === 'puntos' ? `radial-gradient(circle,${mez(tx, p, 0.7)} 1px,transparent 1.3px) 0 0/11px 11px ${p}` : p; } }
