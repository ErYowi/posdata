/* ---------- Dictado (mismo motor que en Sueños, adaptado) ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const may1 = (t) => t.replace(/^(\s*[¿¡"«]?)(\p{Ll})/u, (m, a, b) => a + b.toUpperCase());
const Dic = {
  on: false, r: null, b: null, base: '', segs: [], gen: 0, ult: 0, dio: false, ini: 0, rein: 0, vueltas: 0,
  empieza() {
    if (Dic.on || !Ed.n) return;
    if (!SR) { abreHoja('<h3 class="g">Dicta con el teclado</h3><p>Este navegador no deja dictar desde la app. Toca el texto y usa el micrófono del teclado del iPhone.</p><button class="lleno" data-act="cierraHoja">Entendido</button>'); return; }
    const n = Ed.n; let b = Ed.foco && blDe(Ed.foco); if (!b) { b = n.blocks[n.blocks.length - 1]; if (!b || (b.t !== 'p' && b.t !== 'todo')) { b = nuevoP(); pon(b, n.blocks[n.blocks.length - 1]); } }
    if (document.activeElement) document.activeElement.blur();
    Object.assign(Dic, { b, on: true, base: (b.text || '').replace(/\s+$/, ''), segs: [], rein: 0, vueltas: 0, ult: Date.now(), habia: !!(b.text || '').trim() }); barra(); Dic.oye();
  },
  oye() {
    const r = Dic.r = new SR(), gen = ++Dic.gen; Dic.dio = false; Dic.ini = Date.now(); r.lang = 'es-ES'; r.continuous = true; r.interimResults = true;
    r.onresult = (e) => {
      if (Dic.r !== r || !Dic.on) return; Dic.dio = true; Dic.late(); const now = Date.now();
      for (let i = e.resultIndex; i < e.results.length; i++) { const x = e.results[i], t = ((x[0] && x[0].transcript) || '').trim(); if (!t) continue; let s = Dic.segs.find((q) => q.gen === gen && q.i === i); if (!s) { s = { gen, i, gap: now - Dic.ult }; Dic.segs.push(s); } s.text = t; s.final = x.isFinal; }
      Dic.ult = now; Dic.escribe(Dic.compone());
    };
    r.onerror = (e) => { if (Dic.r === r && (e.error === 'not-allowed' || e.error === 'service-not-allowed')) { Dic.on = false; barra(); abreHoja('<h3 class="g">Falta el permiso del micro</h3><p>Vuelve a tocar el micro y pulsa Permitir. Si no te lo pregunta, míralo en Ajustes del iPhone, Apps, Safari, Micrófono. También puedes dictar con el micrófono del teclado.</p><button class="lleno" data-act="cierraHoja">Entendido</button>'); } };
    r.onend = () => {
      if (Dic.r !== r || !Dic.on) return;
      if (!Dic.dio && Date.now() - Dic.ini < 2500) { if (++Dic.rein > 4) return Dic.para('El micro no ha arrancado. Vuelve a tocarlo.'); setTimeout(() => Dic.on && Dic.oye(), 300); return; }
      Dic.base = Dic.compone(); Dic.segs = []; if (++Dic.vueltas > 60) return Dic.para(); setTimeout(() => Dic.on && Dic.oye(), 100);
    };
    try { r.start(); } catch (e) { if (++Dic.rein > 4) Dic.para('El micro no ha arrancado. Vuelve a tocarlo.'); else setTimeout(() => Dic.on && Dic.oye(), 300); }
  },
  late() { $$('.ond i').forEach((i) => { i.style.height = 8 + Math.random() * 22 + 'px'; }); clearTimeout(Dic.lt); Dic.lt = setTimeout(() => $$('.ond i').forEach((i) => { i.style.height = ''; }), 350); },
  orden(t, fin) {
    let s = ' ' + t + ' ';
    s = s.replace(/\s+punto y aparte\b/gi, '.\n').replace(/\s+(nuevo p[aá]rrafo|nueva l[ií]nea)\b/gi, '\n').replace(/\s+punto y seguido\b/gi, '.').replace(/\s+dos puntos\b/gi, ':').replace(/\s+cierra(r)? (la )?interrogaci[oó]n\b/gi, '?').replace(/\s+abre(r)? (la )?interrogaci[oó]n\s+/gi, ' ¿').replace(/\s+coma\b/gi, ',');
    if (fin) s = s.replace(/\s+punto\s*$/i, '.');
    return s.replace(/\s+([,.;:!?…])/g, '$1').replace(/\n\s+/g, '\n').trim().replace(/([.!?…]\s+|\n)(\p{Ll})/gu, (m, a, b) => a + b.toUpperCase());
  },
  junta(o, t, gap) {
    if (!t) return o; if (!o.trim()) return may1(t.replace(/^[,.;:]\s*/, '')); o = o.replace(/[ \t]+$/, ''); const p = /^[,.;:!?…]/.test(t);
    if (!p && !/[.!?…:;,\n]$/.test(o) && gap >= 1800) o += '.'; const f = /[.!?…\n]$/.test(o);
    if (!p) t = f ? may1(t) : t.replace(/^\p{Lu}(?=\p{Ll}*(\s|$))/u, (m) => (Dic.propio(t) ? m : m.toLowerCase())); return o + (p || /\n$/.test(o) ? '' : ' ') + t;
  },
  propio(t) { const w = t.match(/^\p{L}+/u)[0]; return new RegExp('[\\p{Ll},]\\s+' + w + '\\b', 'u').test([...S.notes.values()].map((n) => n.title + ' ' + textoDe(n)).join(' ')); },
  compone() {
    const q = []; for (const s of Dic.segs) { if (!s.text) continue; const p = q[q.length - 1]; if (p && p.gen === s.gen) { const a = norm(p.text), b = norm(s.text); if (b.startsWith(a)) { q[q.length - 1] = { ...s, gap: p.gap }; continue; } if (a.endsWith(b)) continue; } q.push(s); }
    return q.reduce((o, s) => Dic.junta(o, Dic.orden(s.text, s.final), s.gap), Dic.base);
  },
  escribe(t) { const b = Dic.b, ta = taDe(b.id); if (!ta) return; b.text = ta.value = t; alto(ta); aLaVista(ta); toca(Ed.n); },
  para(msg) {
    if (!Dic.on) return; const t = Dic.compone().trim(); Dic.on = false; try { Dic.r.stop(); } catch (e) {} const n = Ed.n, b = Dic.b;
    if (n && taDe(b.id)) {
      if (!n.title.trim() && b.t === 'p' && n.blocks.filter((x) => x.text).length <= 1 && t.length < 60 && !/[.\n?!]./.test(t) && !Dic.habia) { n.title = t.replace(/\.$/, ''); b.text = ''; Ed.pinta(); toca(n); } // frase corta = título
      else Dic.escribe(t && b.t === 'p' && /[\p{L}\p{N}]$/u.test(t) ? t + '.' : t);
    }
    barra(); if (typeof msg === 'string') aviso(msg);
  },
};
ACT.dicPara = () => Dic.para();

/* ---------- Notas de voz ---------- */
const Voz = {
  a: null, id: null, raf: 0, mr: null,
  onda(cv, b, pos) {
    if (!cv || !cv.isConnected) return; const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(3, devicePixelRatio || 1); cv.width = w * d; cv.height = h * d; const x = cv.getContext('2d'); x.scale(d, d);
    const cs = getComputedStyle(cv), si = cs.getPropertyValue('--boli').trim(), no = cs.getPropertyValue('--linea').trim(), m = Math.max(10, Math.floor(w / 5)), o = b.ond && b.ond.length ? b.ond : [0.3];
    for (let i = 0; i < m; i++) { const v = o[Math.floor((i / m) * o.length)], a = Math.max(3, v * h); x.fillStyle = i / m < pos ? si : no; x.beginPath(); if (x.roundRect) x.roundRect(i * 5, (h - a) / 2, 3, a, 1.5); else x.rect(i * 5, (h - a) / 2, 3, a); x.fill(); }
  },
  async oir(b) {
    const caja = $(`#edBl [data-b="${b.id}"]`), bt = $('.pl', caja);
    if (Voz.id === b.id && Voz.a) { if (Voz.a.paused) { Voz.a.play(); bt.innerHTML = ICO.pausa; Voz.sigue(b, caja); } else { Voz.a.pause(); bt.innerHTML = ICO.play; } return; }
    Voz.para(); const a = Voz.a = new Audio(); Voz.id = b.id; a.src = await urlDe(b.f); if (Voz.a !== a) return; a.onended = () => { bt.innerHTML = ICO.play; Voz.id = null; Voz.a = null; Voz.onda($('canvas', caja), b, 0); $('time', caja).textContent = mmss(b.dur); };
    a.onloadedmetadata = () => { if (!b.dur && isFinite(a.duration)) { b.dur = a.duration; if (Ed.n) guarda(Ed.n); } };
    try { await a.play(); bt.innerHTML = ICO.pausa; Voz.sigue(b, caja); } catch (e) { Voz.para(); aviso('No se puede reproducir este audio'); }
  },
  sigue(b, caja) { cancelAnimationFrame(Voz.raf); const f = () => { if (!Voz.a || Voz.a.paused || !caja.isConnected) return; Voz.onda($('canvas', caja), b, Voz.a.currentTime / (b.dur || Voz.a.duration || 1)); $('time', caja).textContent = mmss(Voz.a.currentTime); Voz.raf = requestAnimationFrame(f); }; f(); },
  para() { if (Voz.a) { Voz.a.pause(); const c = $(`#edBl [data-b="${Voz.id}"] .pl`); if (c) c.innerHTML = ICO.play; } Voz.a = null; Voz.id = null; if (Voz.mr) Voz.mr.tira(); },
  async graba() {
    const n = Ed.n; Dic.para(); if (!window.MediaRecorder || !navigator.mediaDevices) { cierraHoja(); return aviso('Este navegador no deja grabar audio'); }
    let st; try { st = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { cierraHoja(); return aviso('Sin permiso para usar el micro'); }
    if (Ed.n !== n) { st.getTracks().forEach((t) => t.stop()); return; }
    const tipo = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find((t) => MediaRecorder.isTypeSupported(t)), mr = new MediaRecorder(st, tipo ? { mimeType: tipo } : {}), tr = [], amps = [], t0 = Date.now(); let fin = false, ac = null, an = null, bf, tm;
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); an = ac.createAnalyser(); an.fftSize = 512; ac.createMediaStreamSource(st).connect(an); bf = new Uint8Array(512); } catch (e) {}
    const acaba = () => { fin = true; clearInterval(tm); st.getTracks().forEach((t) => t.stop()); if (ac) ac.close().catch(() => {}); Voz.mr = null; };
    Voz.mr = { tira: () => { if (fin) return; mr.onstop = null; try { mr.stop(); } catch (e) {} acaba(); } };
    abreHoja(`<h3 class="g">Grabando</h3><canvas id="gO" style="width:100%;height:90px;display:block"></canvas><p style="text-align:center;font-size:28px;color:var(--tinta);margin:14px 0" id="gT">0:00</p><button class="lleno" id="gF">Parar y guardar</button><button class="op" data-act="cierraHoja" style="justify-content:center">Descartar</button>`, { cierra: () => { if (Voz.mr) Voz.mr.tira(); } });
    mr.ondataavailable = (e) => { if (e.data.size) tr.push(e.data); };
    mr.onstop = async () => { const dur = (Date.now() - t0) / 1000; acaba(); cierraHoja(); try { const m = Math.max(0.05, ...amps), b = { id: uid(), t: 'audio', dur, ond: amps.length > 160 ? Array.from({ length: 160 }, (_, i) => +(amps[Math.floor(i * amps.length / 160)] / m).toFixed(2)) : amps.map((v) => +(v / m).toFixed(2)) }; b.f = await guardaBlob(new Blob(tr, { type: mr.mimeType || tipo })); if (Ed.n === n) insMedia(b); else { n.blocks.push(b); guarda(n, true); } } catch (e) { falloGuardar(e); } };
    tm = setInterval(() => { let v = 0.1; if (an) { an.getByteTimeDomainData(bf); v = 0; for (const q of bf) v = Math.max(v, Math.abs(q - 128) / 128); } amps.push(v); $('#gT') && ($('#gT').textContent = mmss((Date.now() - t0) / 1000)); const cv = $('#gO'); if (cv) Voz.onda(cv, { ond: [...Array(70).fill(0.03), ...amps].slice(-70).map((q) => Math.min(1, q * 1.6)) }, 1); }, 90);
    $('#gF').onclick = () => { $('#gF').disabled = true; mr.stop(); }; mr.start(1000);
  },
};
ACT.oir = (b) => Voz.oir(blDe(b.dataset.id));

/* ---------- Dibujo: en blanco o encima de una foto ---------- */
const COL = ['#14183A', '#2438C9', '#C4202F', '#0B6B4F', '#FFB400', '#FFFFFF'];
const Dibujo = {
  util: 'pluma', col: 0, gr: 1,
  async abre(bloque, listo) { // bloque: foto o dibujo ya guardado; null = hoja en blanco
    if (document.activeElement) document.activeElement.blur();
    let img = null, W = 1200, H = 1500; const base = bloque ? (bloque.dib ? bloque.base : bloque.f) : null, tz = bloque && bloque.trazos ? structuredClone(bloque.trazos) : [], rh = [];
    if (base) { try { img = await cargaImg(await urlDe(base)); W = img.naturalWidth; H = img.naturalHeight; } catch (e) { return aviso('No se puede abrir la imagen'); } } else if (bloque && bloque.w) { W = bloque.w; H = bloque.h; }
    const U = Math.max(W, H) / 1500, el = document.createElement('div'); el.className = 'lienzo';
    el.innerHTML = `<header class="cab"><button class="ico" data-act="dibX" aria-label="Salir sin guardar">${ICO.x}</button><span class="sp"></span><button class="ico" id="dU" aria-label="Deshacer">${ICO.deshacer}</button><button class="ico" id="dR" aria-label="Rehacer">${ICO.rehacer}</button><button class="txt" id="dOk" style="padding:0 14px;color:#2438C9">Guardar</button></header><div class="mesa"><div class="papel"><canvas></canvas><canvas></canvas></div></div><div class="uti"><div class="fi" id="dT">${[['pluma', 'dib', 'Pluma'], ['rotu', 'rotu', 'Subrayador'], ['flecha', 'flecha', 'Flecha'], ['goma', 'goma', 'Goma']].map(([u, i, t]) => `<button class="ico" data-u="${u}" aria-label="${t}">${ICO[i]}</button>`).join('')}<div class="gros" id="dG">${[7, 13, 21].map((s, i) => `<button data-g="${i}" aria-label="Grosor ${i + 1}"><i style="width:${s}px;height:${s}px"></i></button>`).join('')}</div></div><div class="fi tintas" id="dC">${COL.map((c, i) => `<button data-c="${i}" style="--c:${c}" aria-label="Color ${i + 1}"><i></i></button>`).join('')}</div></div>`;
    $('#aviso').classList.remove('on'); $('#app').append(el); if (!quieto()) el.animate([{ opacity: 0 }, { opacity: 1 }], 200);
    const mesa = $('.mesa', el), pap = $('.papel', el), [c1, c2] = $$('canvas', el), esc1 = Math.min(1, 1500 / Math.max(W, H)); for (const c of [c1, c2]) { c.width = W * esc1; c.height = H * esc1; } const x1 = c1.getContext('2d'), x2 = c2.getContext('2d');
    let z = 1, tx = 0, ty = 0, zf = 1;
    const coloca = () => { pap.style.transform = `translate(${tx}px,${ty}px) scale(${z})`; };
    const ajusta = () => { const r = mesa.getBoundingClientRect(); zf = Math.min((r.width - 24) / W, (r.height - 24) / H); pap.style.width = W * zf + 'px'; pap.style.height = H * zf + 'px'; z = 1; tx = (r.width - W * zf) / 2; ty = (r.height - H * zf) / 2; coloca(); }; ajusta();
    const traza = (x, t) => {
      const p = t.p; if (!p.length) return; x.save(); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = x.fillStyle = t.c;
      if (t.u === 'rotu') { x.globalAlpha = 0.42; x.globalCompositeOperation = img ? 'source-over' : 'multiply'; x.lineWidth = t.g; x.lineCap = 'butt'; x.beginPath(); x.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length - 1; i++) x.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); const l = p[p.length - 1]; x.lineTo(l[0] + (p.length < 2 ? 1 : 0), l[1]); x.stroke(); }
      else if (t.u === 'flecha') { const a = p[0], b = p[p.length - 1], an = Math.atan2(b[1] - a[1], b[0] - a[0]), L = Math.min(Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.45, t.g * 5.5); x.lineWidth = t.g; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); for (const s of [2.55, -2.55]) { x.moveTo(b[0], b[1]); x.lineTo(b[0] + Math.cos(an + s) * L, b[1] + Math.sin(an + s) * L); } x.stroke(); }
      else if (p.length === 1) { x.beginPath(); x.arc(p[0][0], p[0][1], t.g * 0.6, 0, 7); x.fill(); }
      else for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], m0 = i > 1 ? [(p[i - 2][0] + a[0]) / 2, (p[i - 2][1] + a[1]) / 2] : a, m1 = i === p.length - 1 ? b : [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; x.lineWidth = t.g * b[2]; x.beginPath(); x.moveTo(m0[0], m0[1]); x.quadraticCurveTo(a[0], a[1], m1[0], m1[1]); x.stroke(); }
      x.restore();
    };
    const todo = (x, k) => { x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#fff'; x.fillRect(0, 0, W * k, H * k); x.scale(k, k); if (img) x.drawImage(img, 0, 0, W, H); for (const t of tz) traza(x, t); };
    const bot = () => { $('#dU', el).disabled = !tz.length; $('#dR', el).disabled = !rh.length; $$('[data-u]', el).forEach((b) => b.classList.toggle('on', b.dataset.u === Dibujo.util)); $$('[data-c]', el).forEach((b) => b.classList.toggle('on', +b.dataset.c === Dibujo.col)); $$('[data-g]', el).forEach((b) => b.classList.toggle('on', +b.dataset.g === Dibujo.gr)); };
    const re = () => { todo(x1, esc1); bot(); }; re();
    let act = null, dedos = new Map(), pin = null, cambio = false, borrado = false;
    const pos = (e) => { const r = c1.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
    const vivo = () => { x2.setTransform(1, 0, 0, 1, 0, 0); x2.clearRect(0, 0, c2.width, c2.height); if (act) { x2.scale(esc1, esc1); traza(x2, act); } };
    const goma = (q) => { const R = 26 * U / z, n = tz.length; for (let i = tz.length - 1; i >= 0; i--) { const p = tz[i].p; for (let j = 0; j < p.length; j++) { const a = p[Math.max(0, j - 1)], b = p[j], dx = b[0] - a[0], dy = b[1] - a[1], k = clamp(((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1); if (Math.hypot(a[0] + k * dx - q[0], a[1] + k * dy - q[1]) < R + tz[i].g / 2) { tz.splice(i, 1); break; } } } if (tz.length !== n) { rh.length = 0; cambio = true; re(); } };
    mesa.addEventListener('pointerdown', (e) => {
      e.preventDefault(); try { mesa.setPointerCapture(e.pointerId); } catch (x) {} dedos.set(e.pointerId, [e.clientX, e.clientY]);
      if (dedos.size === 2) { act = null; vivo(); borrado = false; const [a, b] = [...dedos.values()]; pin = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), mx: (a[0] + b[0]) / 2, my: (a[1] + b[1]) / 2, z, tx, ty }; return; }
      if (dedos.size > 2 || pin) return; const q = pos(e); if (Dibujo.util === 'goma') { borrado = true; goma(q); return; }
      const g = [5, 10, 20][Dibujo.gr] * U; act = { u: Dibujo.util, c: COL[Dibujo.col], g: Dibujo.util === 'rotu' ? g * 3.2 : g, p: [[+q[0].toFixed(1), +q[1].toFixed(1), 0.8]] }; vivo();
    });
    mesa.addEventListener('pointermove', (e) => {
      if (!dedos.has(e.pointerId)) return; dedos.set(e.pointerId, [e.clientX, e.clientY]);
      if (pin && dedos.size >= 2) { const [a, b] = [...dedos.values()], r = mesa.getBoundingClientRect(), nz = clamp(pin.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / pin.d, 0.6, 8), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, k = nz / pin.z; z = nz; tx = mx - r.left - (pin.mx - r.left - pin.tx) * k; ty = my - r.top - (pin.my - r.top - pin.ty) * k; coloca(); return; }
      if (borrado) { goma(pos(e)); return; } if (!act) return;
      const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : []; for (const v of evs.length ? evs : [e]) { const q = pos(v), l = act.p[act.p.length - 1], d = Math.hypot(q[0] - l[0], q[1] - l[1]); if (d < 1.5 * U) continue; const w = l[2] * 0.75 + clamp(1.25 - d / (70 * U), 0.42, 1.25) * 0.25; act.p.push([+q[0].toFixed(1), +q[1].toFixed(1), +w.toFixed(2)]); } vivo(); // más rápido = trazo más fino
    });
    const suelta = (e) => { if (!dedos.delete(e.pointerId)) return; if (!dedos.size) { if (pin && z < 1) ajusta(); pin = null; borrado = false; } if (act) { tz.push(act); traza((x1.setTransform(esc1, 0, 0, esc1, 0, 0), x1), act); act = null; rh.length = 0; cambio = true; vivo(); bot(); } };
    mesa.addEventListener('pointerup', suelta); mesa.addEventListener('pointercancel', suelta);
    $('#dU', el).onclick = () => { if (tz.length) { rh.push(tz.pop()); cambio = true; re(); } }; $('#dR', el).onclick = () => { if (rh.length) { tz.push(rh.pop()); cambio = true; re(); } };
    for (const ev of ['pointerdown', 'click']) $('.uti', el).addEventListener(ev, (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.u) { Dibujo.util = b.dataset.u; if (Dibujo.util === 'rotu' && Dibujo.col === 0) Dibujo.col = 4; } if (b.dataset.c) { Dibujo.col = +b.dataset.c; if (Dibujo.util === 'goma') Dibujo.util = 'pluma'; } if (b.dataset.g) Dibujo.gr = +b.dataset.g; bot(); });
    const fuera = () => { el.remove(); };
    ACT.dibX = () => { if (cambio && tz.length) pregunta('Salir sin guardar', 'Vas a perder lo que has dibujado.', 'Salir sin guardar', fuera, true); else fuera(); };
    $('#dOk', el).onclick = async (e) => {
      if (!cambio && bloque) return fuera(); if (!tz.length && !bloque) return aviso('Dibuja algo antes de guardar'); e.target.disabled = true;
      try { const c = document.createElement('canvas'); c.width = W; c.height = H; todo(c.getContext('2d'), 1); const r = await guardaLienzo(c); fuera(); listo({ id: uid(), t: 'img', ...r, dib: 1, base: base || null, trazos: tz.map((t) => ({ ...t, g: +t.g.toFixed(1) })) }); } catch (x) { e.target.disabled = false; falloGuardar(x); }
    };
  },
};

/* ---------- Visor de fotos ---------- */
ACT.verFoto = async (bt) => {
  const n = Ed.n, fs = n.blocks.filter((b) => b.t === 'img'); let i = fs.findIndex((b) => b.id === bt.dataset.id), z = 1, x = 0, y = 0;
  if (document.activeElement) document.activeElement.blur(); const el = document.createElement('div'); el.className = 'visor';
  el.innerHTML = `<header class="cab"><button class="ico" data-act="visX" aria-label="Cerrar">${ICO.x}</button><span class="sp"></span><span id="vN" style="padding-right:16px;font-size:16px"></span></header><img alt=""><footer class="aba"><button id="vD">${ICO.dib}Dibujar</button><button id="vC">${ICO.comp}Compartir</button><button id="vP">${ICO.ficha}Portada</button><button id="vB">${ICO.tira}Quitar</button></footer>`;
  $('#app').append(el); if (!quieto()) el.animate([{ opacity: 0 }, { opacity: 1 }], 180); const im = $('img', el);
  const T = () => { im.style.transform = `translate(${x}px,${y}px) scale(${z})`; }, muestra = async () => { z = 1; x = y = 0; T(); im.src = await urlDe(fs[i].f); $('#vN', el).textContent = fs.length > 1 ? `${i + 1} de ${fs.length}` : ''; }; muestra();
  const cierra = () => { el.remove(); }; ACT.visX = cierra; const d = new Map(); let p0 = null, tap = 0, movio = false;
  el.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; d.set(e.pointerId, [e.clientX, e.clientY]); movio = false; const v = [...d.values()]; p0 = { v: v.map((q) => [...q]), z, x, y }; });
  el.addEventListener('pointermove', (e) => { if (!d.has(e.pointerId)) return; d.set(e.pointerId, [e.clientX, e.clientY]); const v = [...d.values()], o = p0.v; if (Math.hypot(v[0][0] - o[0][0], v[0][1] - o[0][1]) > 6) movio = true;
    if (v.length > 1 && o.length > 1) { const k = Math.hypot(v[0][0] - v[1][0], v[0][1] - v[1][1]) / Math.hypot(o[0][0] - o[1][0], o[0][1] - o[1][1]); z = clamp(p0.z * k, 1, 6); const cx = innerWidth / 2, cy = innerHeight / 2, m0 = [(o[0][0] + o[1][0]) / 2 - cx, (o[0][1] + o[1][1]) / 2 - cy], m = [(v[0][0] + v[1][0]) / 2 - cx, (v[0][1] + v[1][1]) / 2 - cy], q = z / p0.z; x = m[0] - (m0[0] - p0.x) * q; y = m[1] - (m0[1] - p0.y) * q; }
    else { x = p0.x + v[0][0] - o[0][0]; y = p0.y + v[0][1] - o[0][1]; if (p0.z === 1) { if (Math.abs(x) > Math.abs(y)) y = 0; else { x = 0; el.style.background = `rgba(0,0,0,${1 - Math.min(0.7, Math.abs(y) / 500)})`; } } } T(); });
  const fin = (e) => { if (!d.delete(e.pointerId)) return; if (d.size) { p0 = { v: [...d.values()].map((q) => [...q]), z, x, y }; return; } el.style.background = '';
    if (!movio && e.type === 'pointerup') { if (Date.now() - tap < 300) { if (z > 1) { z = 1; x = y = 0; } else { z = 2.6; x = (innerWidth / 2 - e.clientX) * 1.6; y = (innerHeight / 2 - e.clientY) * 1.6; } tap = 0; } else tap = Date.now(); T(); return; }
    if (z <= 1) { if (Math.abs(y) > 110) return cierra(); if (x < -70 && i < fs.length - 1) { i++; return muestra(); } if (x > 70 && i > 0) { i--; return muestra(); } x = y = 0; z = 1; T(); } };
  el.addEventListener('pointerup', fin); el.addEventListener('pointercancel', fin);
  $('#vD', el).onclick = () => { const b = fs[i]; cierra(); Dibujo.abre(b, (nb) => { const j = n.blocks.indexOf(b); if (j < 0) return; nb.id = b.id; n.blocks[j] = nb; toca(n); if (Ed.n === n) Ed.pinta(); }); };
  $('#vC', el).onclick = async () => { const r = await DB.get('files', fs[i].f); if (r) comparte({ files: [new File([r.buf], 'foto.jpg', { type: r.type })] }); };
  $('#vP', el).onclick = () => { n.cover = fs[i].f; toca(n); cierra(); pintaCab(); aviso('Ahora es la portada de la nota'); };
  $('#vB', el).onclick = () => { const b = fs[i]; cierra(); ACT.quitaBl({ dataset: { id: b.id } }); };
};
