'use strict';
/* =====================================================================
   Botiquín Urgencia — app web sin dependencias.
   Datos: registro de movimientos (solo se agregan, nunca se sobrescriben),
   así varias personas pueden trabajar a la vez desde distintos equipos.
   ===================================================================== */
const VERSION = '2.1.2';
const CFG = Object.assign({ api: '', titulo: 'Botiquín Urgencia', subtitulo: '', cambioDia: '08:00', cambioNoche: '20:00' }, window.BOTIQUIN || {});

/* ---------- Catálogo inicial (planilla en papel) ---------- */
const CATALOGO_BASE = [
  ['6250072', '6250072', 'BETAMETASONA 4MG / 1ML', 'AMP', 10],
  ['6100021', '6100021', 'CEFAZOLINA 1GR', 'FRASCO', 10],
  ['6100043', '6100043', 'CLINDAMICINA 600MG / 4ML', 'AMP', 3],
  ['6250125', '6250125', 'CLORFENAMINA 10MG / 1ML', 'AMP', 2],
  ['6250141', '6250141', 'DICLOFENACO SODICO 75MG / 3ML', 'AMP', 5],
  ['6100092', '6100092', 'GENTAMICINA 80MG / 2ML', 'AMP', 3],
  ['6250385', '6250385', 'HIDROCORTISONA 100 MG', 'FRASCO', 5],
  ['6250378', '6250378', 'KETOROLACO 30MG / 1 ML', 'AMP', 20],
  ['6250168', '6250168', 'LIDOCAINA 2% 5ML', 'AMP', 5],
  ['6250176', '6250176', 'METAMIZOL SODICO 1GR / 2ML', 'AMP', 20],
  ['6250257', '6250257', 'ONDANSETRON 4MG / 2ML', 'AMP', 5],
  ['6251002', '6251002', 'PARACETAMOL 1GR / 100ML', 'FRASCO', 5],
  ['6250529', '6250529', 'RANITIDINA 50MG / 2 ML', 'AMP', 2],
  ['6250460', '6250460', 'TRAMADOL 100MG / 2ML', 'AMP', 2],
  ['6350132', '6350132', 'LAGRIMAS ARTIFICIALES', 'COLIRIO', 2],
  ['6350210', '6350210', 'XOLOF', 'COLIRIO', 2],
  ['6350211', '6350211', 'XOLOF D', 'COLIRIO', 3],
  ['X-XOLOFUNG', '', 'XOLOF UNGÜENTO D', 'OCULAR', 1],
  ['6100008', '6100008', 'AMOX. 875MG + AC. CLAV. 125MG', 'COMP', 42],
  ['6150020', '6150020', 'CAPTOPRIL 25MG', 'COMP', 15],
  ['6100022', '6100022', 'CEFADROXILO 500MG', 'COMP', 40],
  ['6157001', '6157001', 'CELECOXIB 200MG', 'COMP', 250],
  ['6150079', '6150079', 'CICLOBENZAPRINA 10MG', 'COMP', 20],
  ['6150325', '6150325', 'CIPROFLOXACINO 500MG', 'COMP', 24],
  ['6150312', '6150312', 'CLONIXINATO DE LISINA (NEFERSIL) 125MG', 'COMP', 100],
  ['6150090', '6150090', 'CLORFENAMINA MALEATO 4MG', 'COMP', 20],
  ['6150030', '6150030', 'DOLUTEGRAVIR / LAMIVUDINA', 'COMP', 60],
  ['6150140', '6150140', 'DOMPERIDONA 20MG', 'COMP', 20],
  ['6150429', '6150429', 'KETOROLACO TROMETANOL 10MG', 'COMP', 150],
  ['6150240', '6150240', 'LORATADINA 10MG', 'COMP', 30],
  ['6150369', '6150369', 'OMEPRAZOL 20MG', 'COMP', 30],
  ['6150480', '6150480', 'PARACETAMOL 500 MG', 'COMP', 600],
  ['6150379', '6150379', 'PREDNISONA 20MG', 'COMP', 20],
  ['6150384', '6150384', 'PREGABALINA 75MG', 'COMP', 50],
  ['6150477', '6150477', 'QUETIAPINA 25MG', 'COMP', 30],
  ['X-SALBUTAMOL', '', 'SALBUTAMOL', 'VO', 1],
  ['6150403', '6150403', 'SERRAPEPTASA (DAMIZEN) 5MG', 'COMP', 60],
  ['6150011', '6150011', 'SERTRALINA 50MG', 'COMP', 30],
  ['6150017', '6150017', 'STRESAM 50MG', 'COMP', 60],
  ['6150460', '6150460', 'TRAMADOL + PARACETAMOL (DOLOTEN)', 'COMP', 300],
  ['6150479', '6150479', 'VITAMINA C 500MG', 'COMP', 32],
  ['6150482', '6150482', 'ZOPICLONA 7.5MG', 'COMP', 30],
  ['6350074', '6350074', 'BETAMETASONA CREMA 0,5%', 'TOPICO', 3],
  ['6350137', '6350137', 'CENTELLA ASIATICA 1% CREMA', 'TOPICO', 2],
  ['6350050', '6350050', 'DICLOFENACO GEL', 'TOPICO', 4],
  ['X-NEOLUCID', '', 'NEOLUCID', 'TOPICO', 1],
  ['6350055', '6350055', 'DIPHOTERINE 500CC', 'MATRAZ', 2]
].map(([id, cod, nom, pres, stock]) => ({ id, cod, nom, pres, stock, act: true }));

const PRESENTACIONES = ['AMP', 'FRASCO', 'COLIRIO', 'OCULAR', 'COMP', 'VO', 'TOPICO', 'MATRAZ', 'OTRO'];
const GRUPOS = { AMP: 'Inyectables', FRASCO: 'Inyectables', COLIRIO: 'Oftálmicos', OCULAR: 'Oftálmicos', COMP: 'Orales', VO: 'Orales', TOPICO: 'Tópicos' };
const grupo = p => GRUPOS[p] || 'Otros';
const ICONOS = { Inyectables: ['💉', 'g-iny'], Oftálmicos: ['👁️', 'g-oft'], Orales: ['💊', 'g-ora'], Tópicos: ['🧴', 'g-top'], Otros: ['🧪', 'g-otr'] };
const icono = p => { const [e, c] = ICONOS[grupo(p)]; return `<span class="ico ${c}" aria-hidden="true">${e}</span>`; };
const UNIDAD = { COMP: 'comp', AMP: 'amp', FRASCO: 'fco', COLIRIO: 'fco', OCULAR: 'tubo', TOPICO: 'tubo', MATRAZ: 'matraz', VO: 'unid' };
const unidad = p => UNIDAD[p] || 'unid';

/* Pasos del día. rl = Recibe Turno Largo, rn = Recibe Turno Noche */
const CONTEOS = {
  rl: { turno: 'L', titulo: 'Recibe Turno Largo', corto: 'Recibe Largo', esperadoTxt: 'Entregó noche anterior' },
  rn: { turno: 'N', titulo: 'Recibe Turno Noche', corto: 'Recibe Noche', esperadoTxt: 'Entrega día' }
};
const TURNOS = { L: 'Turno Largo', N: 'Turno Noche' };

/* ---------- Utilidades ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LS = {
  get(k, d) { try { const v = localStorage.getItem('bq_' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('bq_' + k, JSON.stringify(v)); } catch (e) { console.warn(e); } },
  del(k) { localStorage.removeItem('bq_' + k); }
};
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseYmd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parseYmd(s); d.setDate(d.getDate() + n); return ymd(d); };
const hm = s => { const [h, m] = String(s).split(':').map(Number); return h * 60 + (m || 0); };
const fmtFecha = (s, opt = { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) => new Intl.DateTimeFormat('es-CL', opt).format(parseYmd(s));
const fmtHora = ms => { const d = new Date(ms); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const n0 = v => (v == null ? '—' : String(v));
const sign = n => (n > 0 ? '+' + n : String(n));
const fmtQ = q => (Number.isInteger(q) ? String(q) : String(+q.toFixed(2)).replace('.', ','));

function turnoActual(d = new Date()) {
  const mins = d.getHours() * 60 + d.getMinutes();
  const a = hm(LS.get('cambioDia', CFG.cambioDia)), b = hm(LS.get('cambioNoche', CFG.cambioNoche));
  if (mins < a) { const y = new Date(d); y.setDate(y.getDate() - 1); return { fecha: ymd(y), turno: 'N' }; }
  return { fecha: ymd(d), turno: mins < b ? 'L' : 'N' };
}

/* ---------- Estado ---------- */
const urlApi = new URLSearchParams(location.search).get('api');
if (urlApi) LS.set('api', urlApi);
const API_URL = CFG.api || LS.get('api', '');
const REMOTE = !!API_URL;
const ahora = turnoActual();

const S = {
  user: LS.get('user', ''),
  clave: LS.get('clave', ''),
  fecha: ahora.fecha,
  view: LS.get('view', 'inicio'),
  guia: null,
  campo: ahora.turno === 'L' ? 'rl' : 'rn',
  turnoRx: ahora.turno,
  filtro: 'todos', q: '',
  cat: LS.get('cat', null) || CATALOGO_BASE,
  personal: LS.get('personal', []),
  cfg: LS.get('scfg', { correos: '' }),
  cv: LS.get('cv', -1),
  srv: LS.get('srv', {}),       // fecha -> movimientos confirmados por el servidor
  pending: LS.get('pending', []),
  sync: { st: REMOTE ? 'idle' : 'demo', msg: '' },
  rxSel: null, rxQ: '', calc: null, masSub: null, catEdit: null, days: null
};

/* =====================================================================
   Cálculo del día a partir de los movimientos
   ===================================================================== */
function opsDe(fecha) {
  const seen = new Set(), out = [];
  for (const o of (S.srv[fecha] || [])) if (!seen.has(o.id)) { seen.add(o.id); out.push(o); }
  for (const o of S.pending) if (o.fecha === fecha && !seen.has(o.id)) { seen.add(o.id); out.push(o); }
  return out;
}
function reducir(ops) {
  const d = { resp: { L: null, N: null }, c: { rl: {}, rn: {} }, rx: new Map(), close: {}, ops };
  for (const o of ops) {
    switch (o.t) {
      case 'resp': d.resp[o.k] = o.val ? { name: o.val, by: o.by, ts: o.cts } : null; break;
      case 'count':
        if (o.val === '' || o.val == null) delete d.c[o.k][o.item];
        else d.c[o.k][o.item] = { v: Number(o.val), by: o.by, ts: o.cts };
        break;
      case 'rx': d.rx.set(o.id, { id: o.id, turno: o.k, item: o.item, q: Number(o.val), ref: o.ref, ind: o.ind || '', by: o.by, ts: o.cts }); break;
      case 'rxdel': d.rx.delete(o.ref); break;
      case 'close': d.close[o.k] = { by: o.by, ts: o.cts }; break;
      case 'reopen': d.close[o.k] = null; break;
    }
  }
  return d;
}
const memo = new Map();
function invalidar() { memo.clear(); }
function dia(fecha) {
  if (!memo.has(fecha)) {
    const d = reducir(opsDe(fecha));
    const items = activos(), m = {};
    const sumRx = { L: {}, N: {} };
    for (const r of d.rx.values()) sumRx[r.turno][r.item] = (sumRx[r.turno][r.item] || 0) + r.q;
    for (const it of S.cat) {
      const rl = d.c.rl[it.id]?.v ?? null, rn = d.c.rn[it.id]?.v ?? null;
      const rxL = sumRx.L[it.id] || 0, rxN = sumRx.N[it.id] || 0;
      const entD = rl == null ? null : rl - rxL;
      const entN = rn == null ? null : rn - rxN;
      m[it.id] = { rl, rn, rxL, rxN, entD, entN, difN: rn != null && entD != null ? rn - entD : null };
    }
    d.m = m; d.items = items;
    d.tieneDatos = d.ops.length > 0;
    memo.set(fecha, d);
  }
  return memo.get(fecha);
}
/* Fila calculada con el día anterior (para Recibe Turno Largo) */
function filaCompleta(fecha, id) {
  const r = dia(fecha).m[id] || {};
  const p = dia(addDays(fecha, -1));
  const prevEntN = p.tieneDatos ? (p.m[id]?.entN ?? null) : null;
  const difL = r.rl != null && prevEntN != null ? r.rl - prevEntN : null;
  return { ...r, prevEntN, difL };
}
function activos() { return S.cat.filter(i => i.act !== false); }
function itemPorId(id) { return S.cat.find(i => i.id === id) || { id, cod: '', nom: id, pres: '', stock: 0 }; }

/* Resumen de un conteo (rl o rn) */
function resumenConteo(fecha, campo) {
  const items = activos(); let contados = 0, dif = [], bajo = [], repo = [];
  for (const it of items) {
    const f = filaCompleta(fecha, it.id);
    const v = f[campo];
    if (v == null) continue;
    contados++;
    if (v < it.stock) bajo.push({ it, v, falta: it.stock - v });
    if (campo === 'rn' && f.difN) dif.push({ it, esp: f.entD, v, d: f.difN });
    if (campo === 'rl' && f.difL) (f.difL < 0 ? dif : repo).push({ it, esp: f.prevEntN, v, d: f.difL });
  }
  return { total: items.length, contados, dif, bajo, repo };
}

/* =====================================================================
   Servidor (Google Apps Script) o modo demostración local
   ===================================================================== */
async function api(action, payload = {}) {
  if (!REMOTE) return localApi(action, { user: S.user, ...payload });
  const ctrl = new AbortController(); const to = setTimeout(() => ctrl.abort(), 25000), claveUsada = S.clave;
  try {
    const res = await fetch(API_URL, {
      method: 'POST', redirect: 'follow', signal: ctrl.signal,
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action, clave: S.clave, user: S.user, ...payload })
    });
    const j = await res.json();
    if (!j.ok) { const e = new Error(j.error || 'Error del servidor'); e.code = j.code; e.claveUsada = claveUsada; throw e; }
    return j;
  } catch (e) {
    if (e.name === 'AbortError') throw new Error('El servidor no respondió');
    if (e instanceof TypeError) throw new Error('Sin conexión');
    throw e;
  } finally { clearTimeout(to); }
}
function localDb() { return LS.get('db', { ops: [], cat: CATALOGO_BASE, personal: [], cfg: { correos: '' }, cv: 1 }); }
async function localApi(action, p) {
  const db = localDb();
  const ret = x => { LS.set('db', db); return Object.assign({ ok: true, cv: db.cv }, x); };
  switch (action) {
    case 'hello':
      if (p.user && !db.personal.includes(p.user)) { db.personal.push(p.user); db.cv++; }
      return ret({ items: db.cat, personal: db.personal, cfg: db.cfg });
    case 'catalog': return ret({ items: db.cat, personal: db.personal, cfg: db.cfg });
    case 'sync': {
      const ids = new Set(db.ops.map(o => o.id));
      for (const o of p.ops || []) if (!ids.has(o.id)) db.ops.push({ ...o, sts: new Date().toISOString() });
      const out = {};
      for (const f of p.fechas) out[f] = db.ops.filter(o => o.fecha === f);
      return ret({ ops: out, alertas: [] });
    }
    case 'days': return ret({ days: resumenDias(db.ops) });
    case 'saveCatalog': db.cat = p.items; db.cv++; return ret({});
    case 'savePersonal': db.personal = p.personal; db.cv++; return ret({});
    case 'saveConfig': db.cfg = p.cfg; db.cv++; return ret({});
    case 'sendReport': return ret({ msg: 'En modo demostración no se envían correos.' });
  }
  throw new Error('Acción desconocida');
}
function resumenDias(ops) {
  const by = {};
  for (const o of ops) {
    const d = by[o.fecha] || (by[o.fecha] = { fecha: o.fecha, n: 0, L: '', N: '', close: {} });
    d.n++;
    if (o.t === 'resp') d[o.k] = o.val;
    if (o.t === 'close') d.close[o.k] = 1;
    if (o.t === 'reopen') delete d.close[o.k];
  }
  return Object.values(by).sort((a, b) => b.fecha.localeCompare(a.fecha));
}

/* ---------- Sincronización ---------- */
let syncing = false, again = false, syncTimer = null;
function programarSync(ms = 400) { clearTimeout(syncTimer); syncTimer = setTimeout(sincronizar, ms); }
async function sincronizar() {
  if (!S.user) return;
  if (syncing) { again = true; return; }
  syncing = true; setSync(REMOTE ? 'saving' : 'demo');
  const enviados = S.pending.slice();
  try {
    const fechas = [S.fecha, addDays(S.fecha, -1)];
    const r = await api('sync', { ops: enviados, fechas, cv: S.cv });
    const ids = new Set(enviados.map(o => o.id));
    S.pending = S.pending.filter(o => !ids.has(o.id)); LS.set('pending', S.pending);
    for (const f in r.ops) S.srv[f] = r.ops[f];
    const keep = Object.keys(S.srv).sort().slice(-14), nuevo = {};
    for (const k of keep) nuevo[k] = S.srv[k];
    S.srv = nuevo; LS.set('srv', S.srv);
    if (r.cv !== S.cv) await cargarCatalogo();
    if (r.alertas && r.alertas.length) toast(r.alertas.join(' · '), 5000);
    setSync(REMOTE ? 'ok' : 'demo');
  } catch (e) {
    if (e.code === 'clave' && e.claveUsada !== S.clave) again = true; // se cambió la clave en este equipo mientras viajaba: reintentar con la nueva
    else {
      if (e.code === 'clave') mostrarLogin('La clave del equipo cambió. Ingrésala de nuevo.');
      setSync('error', e.message);
    }
  } finally {
    syncing = false; invalidar(); renderSeguro();
    if (again) { again = false; programarSync(200); }
  }
}
async function cargarCatalogo() {
  const r = await api('catalog');
  if (r.items && r.items.length) { S.cat = r.items; LS.set('cat', S.cat); }
  S.personal = r.personal || []; LS.set('personal', S.personal);
  if (r.cfg) { S.cfg = r.cfg; LS.set('scfg', S.cfg); }
  S.cv = r.cv; LS.set('cv', S.cv);
  invalidar();
}
function setSync(st, msg = '') {
  S.sync = { st, msg };
  const pill = $('#syncPill'), n = S.pending.length;
  pill.className = 'syncpill ' + st;
  const txt = { idle: 'Conectando…', saving: 'Guardando…', ok: 'Guardado', error: n ? `Sin conexión · ${n} pendiente${n > 1 ? 's' : ''}` : 'Sin conexión', demo: 'Demo' }[st];
  pill.querySelector('span').textContent = txt;
  pill.title = msg || txt;
}

/* ---------- Registrar movimientos ---------- */
function registrar(t, campos) {
  const o = { id: uid(), fecha: S.fecha, by: S.user, cts: Date.now(), t, k: '', item: '', val: '', ref: '', ind: '', desc: '', ...campos };
  S.pending.push(o); LS.set('pending', S.pending);
  invalidar(); programarSync(250);
  return o;
}

/* =====================================================================
   Render — estilo iOS: títulos grandes, listas agrupadas, un botón
   principal por pantalla y lenguaje simple.
   ===================================================================== */
const main = () => $('#main');
const sv = (vb, d, extra = '') => `<svg viewBox="${vb}" ${extra}>${d}</svg>`;
const ST = 'fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"';
const SVG = {
  chev: sv('0 0 8 13', '<path d="M1.5 1.5 6.5 6.5l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>', 'class="chev"'),
  chevL: sv('0 0 11 18', '<path d="M2 1.5 9.5 9 2 16.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'),
  check: sv('0 0 16 16', `<path d="m3.5 8.5 3 3 6-7" ${ST} stroke-width="2.2"/>`),
  excl: sv('0 0 16 16', '<path d="M8 3.5v5.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="8" cy="12.3" r="1.3" fill="currentColor"/>'),
  x: sv('0 0 10 10', '<path d="m2 2 6 6M8 2 2 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'),
  lupa: sv('0 0 24 24', '<circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="m20 20-4.5-4.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>'),
  sol: sv('0 0 16 16', `<circle cx="8" cy="8" r="3"/><path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1"/>`, `${ST} stroke-width="1.6"`),
  luna: sv('0 0 16 16', `<path d="M13.5 10.2A6 6 0 0 1 5.8 2.5a6 6 0 1 0 7.7 7.7z"/>`, `${ST} stroke-width="1.6"`),
  // íconos blancos para los cuadrados de color (estilo Ajustes)
  doc: sv('0 0 20 20', '<path d="M5 2.5h6.5L15 6v11.5H5z"/><path d="M8 10h4.5M8 13h4.5"/>', `${ST} stroke-width="1.7"`),
  cal: sv('0 0 20 20', '<rect x="3" y="4.5" width="14" height="12.5" rx="2"/><path d="M3 8.5h14M7 2.5v3M13 2.5v3"/>', `${ST} stroke-width="1.7"`),
  list: sv('0 0 20 20', '<path d="M7.5 5.5h9M7.5 10h9M7.5 14.5h9"/><circle cx="4" cy="5.5" r=".6"/><circle cx="4" cy="10" r=".6"/><circle cx="4" cy="14.5" r=".6"/>', `${ST} stroke-width="1.8"`),
  mail: sv('0 0 20 20', '<rect x="2.5" y="4.5" width="15" height="11" rx="2"/><path d="m3 5.5 7 5.5 7-5.5"/>', `${ST} stroke-width="1.7"`),
  pill: sv('0 0 20 20', '<rect x="2" y="7" width="16" height="6" rx="3" transform="rotate(-40 10 10)"/><path d="m8 6.6 4 6.8"/>', `${ST} stroke-width="1.7"`),
  people: sv('0 0 20 20', '<circle cx="7.5" cy="7" r="2.8"/><path d="M2.5 16.5c.6-2.8 2.6-4.2 5-4.2s4.4 1.4 5 4.2"/><path d="M13 4.6a2.6 2.6 0 0 1 0 5M14.5 12.5c1.6.4 2.6 1.7 3 4"/>', `${ST} stroke-width="1.7"`),
  gear: sv('0 0 20 20', '<circle cx="10" cy="10" r="2.6"/><path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M4.7 15.3l1.4-1.4M13.9 6.1l1.4-1.4"/>', `${ST} stroke-width="1.8"`),
  calc: sv('0 0 20 20', '<rect x="4" y="2.5" width="12" height="15" rx="2"/><path d="M7 6h6M7 10h.01M10 10h.01M13 10h.01M7 13.5h.01M10 13.5h.01M13 13.5h.01"/>', `${ST} stroke-width="1.8"`),
  box: sv('0 0 20 20', '<path d="M3 6.5 10 3l7 3.5v7L10 17l-7-3.5z"/><path d="M3 6.5 10 10l7-3.5M10 10v7"/>', `${ST} stroke-width="1.6"`),
  cloud: sv('0 0 20 20', '<path d="M6 15.5h8.5a3.5 3.5 0 0 0 .3-7A5 5 0 0 0 5 9.5a3 3 0 0 0 1 6z"/>', `${ST} stroke-width="1.7"`),
  lock: sv('0 0 20 20', '<rect x="4" y="9" width="12" height="8.5" rx="2"/><path d="M6.8 9V6.5a3.2 3.2 0 0 1 6.4 0V9"/>', `${ST} stroke-width="1.7"`),
  play: sv('0 0 20 20', '<path d="M6.5 4.5v11l9-5.5z"/>', `${ST} stroke-width="1.7"`)
};
const lt = (t, sub = '', extra = '') => `<header class="lt"><div><h1>${t}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${extra}</header>`;
const gh = (t, extra = '') => `<div class="gh"><span>${t}</span>${extra ? `<span class="spacer"></span>${extra}` : ''}</div>`;
const gf = t => `<div class="gf">${t}</div>`;
const pl = (n, s, p = s + 's') => `${n} ${n === 1 ? s : p}`;
const iniciales = n => String(n || '').trim().split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase();
const primerNombre = n => String(n || '').trim().split(/\s+/)[0] || '';
const filaMenu = (act, attrs, color, icon, t, s = '', cls = '') =>
  `<button class="row tap ind ${cls}" data-act="${act}" ${attrs}><span class="sq ${color}">${icon}</span><div class="grow"><div class="t">${t}</div>${s ? `<div class="s">${s}</div>` : ''}</div>${SVG.chev}</button>`;

/* Nombres legibles: "PARACETAMOL 500 MG" → "Paracetamol 500 mg" (la planilla impresa mantiene el original) */
const UNIDADES = /^(mg|ml|gr|g|cc|ui|mcg)$/;
function lindo(s) {
  let cap = true;
  return String(s || '').toLowerCase().split(/(\s+|\/|\+|\(|\))/).map(w => {
    if (!w) return w;
    if (/^\s+$/.test(w)) return w;
    if (/^[\/+(]$/.test(w)) { cap = true; return w; }
    if (w === ')') return w;
    const u = w.match(/^(\d+(?:[.,]\d+)?)(mg|ml|gr|g|cc|ui|mcg)$/);
    let out;
    if (u) out = u[1] + ' ' + (u[2] === 'gr' ? 'g' : u[2]);
    else if (UNIDADES.test(w)) out = w === 'gr' ? 'g' : w;
    else if (w.length === 1 && /[a-zñ]/.test(w)) out = w.toUpperCase();
    else if (cap) out = w.charAt(0).toUpperCase() + w.slice(1);
    else out = w;
    if (/[a-zñáéíóúü]/i.test(w)) cap = false;
    return out;
  }).join('');
}
const nom = it => esc(lindo(it.nom));

function fechaCorta(f) {
  const hoy = turnoActual().fecha;
  const dm = fmtFecha(f, { day: 'numeric', month: 'short' }).replace('.', '');
  if (f === hoy) return 'Hoy · ' + dm;
  if (f === addDays(hoy, -1)) return 'Ayer · ' + dm;
  const s = fmtFecha(f, { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '');
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function render() {
  const tab = S.view === 'planilla' ? 'resumen' : S.view;
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.view === tab));
  $('#fechaTxt').textContent = fechaCorta(S.fecha);
  $('#fechaInput').value = S.fecha;
  $('#hoyBtn').hidden = S.fecha === turnoActual().fecha;
  $('#userChip').textContent = iniciales(S.user) || '·';
  main().classList.toggle('wide', S.view === 'planilla');
  ({ inicio: vInicio, conteo: vConteo, recetas: vRecetas, resumen: vResumen, planilla: vPlanilla, mas: vMas }[S.view] || vInicio)();
}
function renderSeguro() {
  const a = document.activeElement;
  if (a && main().contains(a) && a.matches('input,select,textarea')) { renderPendiente = true; return; }
  if ($('#modal').open) { renderPendiente = true; return; }
  render();
}
let renderPendiente = false;

/* ---------- Fila de responsable ---------- */
function filaResp(turno) {
  const r = dia(S.fecha).resp[turno], yo = !!r && r.name === S.user;
  return `<div class="row">
    <span class="av ${r ? '' : 'none'}">${r ? esc(iniciales(r.name)) : '?'}</span>
    <button class="grow" style="text-align:left" data-act="resp" data-turno="${turno}">
      <div class="t">${r ? esc(r.name) : 'Sin responsable'}</div>
      <div class="s">Responsable del turno${r ? ` · desde las ${fmtHora(r.ts)}` : ''}</div></button>
    ${yo ? `<button class="btn sm" data-act="resp" data-turno="${turno}">Cambiar</button>`
         : `<button class="btn sm ${r ? '' : 'primary'}" data-act="soyyo" data-turno="${turno}">Soy yo</button>`}
  </div>`;
}

/* ---------- Vista: Inicio ---------- */
function turnoVista() { const ta = turnoActual(); return S.fecha === ta.fecha ? ta.turno : S.turnoRx; }
function horarioTurno(t) {
  const a = LS.get('cambioDia', CFG.cambioDia), b = LS.get('cambioNoche', CFG.cambioNoche);
  return t === 'L' ? `${a} a ${b}` : `${b} a ${a}`;
}
function vInicio() {
  const t = turnoVista(), campo = t === 'L' ? 'rl' : 'rn', d = dia(S.fecha);
  const res = resumenConteo(S.fecha, campo), rxT = [...d.rx.values()].filter(x => x.turno === t);
  const h = new Date().getHours(), saludo = h >= 6 && h < 12 ? 'Buenos días' : h >= 12 && h < 20 ? 'Buenas tardes' : 'Buenas noches';
  const contado = !!d.close[campo], entregado = !!d.close[t];
  const { dif, bajo } = res;
  const paso = (n, estado, tt, ds, attrs) => `<button class="row tap ind" ${attrs}><span class="dot ${estado}">${estado === 'done' ? SVG.check : estado === 'bad' ? SVG.excl : n}</span><div class="grow"><div class="t">${tt}</div><div class="s">${ds}</div></div>${SVG.chev}</button>`;
  let cta = '';
  if (!contado) cta = `<button class="btn primary big" data-act="contarAhora" data-campo="${campo}">${res.contados ? `Seguir contando · faltan ${res.total - res.contados}` : 'Empezar a contar'}</button>`;
  else if (!entregado) cta = `<button class="btn primary big" data-act="ir" data-v="recetas" data-t="${t}">Registrar receta</button>`;
  main().innerHTML = `
    ${lt(`${saludo}${S.user ? ', ' + esc(primerNombre(S.user)) : ''}`, `${t === 'L' ? SVG.sol : SVG.luna}${TURNOS[t]} · ${horarioTurno(t)}`)}
    ${cta ? `<div class="stack">${cta}</div>` : ''}
    <div class="group">${filaResp(t)}</div>
    ${gh('Pasos del turno')}
    <div class="group">
      ${paso(1, contado ? (dif.length ? 'bad' : 'done') : 'next', 'Recibir el turno',
        contado ? `Contado a las ${fmtHora(d.close[campo].ts)} · ${dif.length ? `<span class="bad-t">${pl(dif.length, 'descuadre')}</span>` : '<span class="ok-t">todo cuadra</span>'}` : `Contar los medicamentos · ${res.contados} de ${res.total}`,
        `data-act="ir" data-v="conteo" data-campo="${campo}"`)}
      ${paso(2, entregado ? 'done' : contado ? 'next' : '', 'Registrar recetas', `${pl(rxT.length, 'receta')} en este turno`, `data-act="ir" data-v="recetas" data-t="${t}"`)}
      ${paso(3, entregado ? 'done' : '', 'Entregar el turno',
        entregado ? `Entregado a las ${fmtHora(d.close[t].ts)} por ${esc(primerNombre(d.close[t].by))}` : 'Al terminar, cierra el turno',
        entregado ? 'data-act="ir" data-v="resumen"' : `data-act="entregarDesdeInicio" data-t="${t}"`)}
    </div>
    ${dif.length || bajo.length ? `${gh('Avisos')}<div class="group">
      ${dif.length ? filaMenu('ir', 'data-v="resumen"', 'red', SVG.excl, `${pl(dif.length, 'descuadre')} al recibir`, `Corresponde al ${t === 'N' ? 'Turno Largo' : 'Turno Noche anterior'}`) : ''}
      ${bajo.length ? filaMenu('ir', 'data-v="resumen"', 'yellow', SVG.box, `Reponer ${pl(bajo.length, 'medicamento')}`, bajo.slice(0, 3).map(x => nom(x.it)).join(', ') + (bajo.length > 3 ? '…' : '')) : ''}
    </div>` : ''}`;
}
function irA(v, campo, t) {
  S.view = v; if (campo) S.campo = campo; if (t) S.turnoRx = t; S.guia = null; LS.set('view', v); render(); window.scrollTo(0, 0);
}

/* ---------- Vista: Contar ---------- */
function vConteo() {
  if (S.guia) return vGuia();
  const campo = S.campo, C = CONTEOS[campo], d = dia(S.fecha);
  const res = resumenConteo(S.fecha, campo), cerrado = d.close[campo];
  const pct = res.total ? Math.round(res.contados / res.total * 100) : 0;
  const q = S.q.trim().toLowerCase();
  const grupos = new Map();
  const cuenta = { todos: 0, pend: 0, dif: 0, bajo: 0 };
  for (const it of activos()) {
    const f = filaCompleta(S.fecha, it.id);
    const v = f[campo], esp = campo === 'rl' ? f.prevEntN : f.entD;
    const dif = campo === 'rl' ? f.difL : f.difN;
    const low = v != null && v < it.stock;
    const esDif = campo === 'rn' ? !!dif : dif < 0;
    cuenta.todos++; if (v == null) cuenta.pend++; if (esDif) cuenta.dif++; if (low) cuenta.bajo++;
    if (q && !(it.nom.toLowerCase().includes(q) || lindo(it.nom).toLowerCase().includes(q) || String(it.cod).includes(q))) continue;
    if (S.filtro === 'pend' && v != null) continue;
    if (S.filtro === 'dif' && !esDif) continue;
    if (S.filtro === 'bajo' && !low) continue;
    const est = [];
    if (v != null && dif) est.push(campo === 'rl' && dif > 0 ? `<span class="info-t">Repuesto ${sign(dif)}</span>` : `<span class="bad-t">Descuadre ${sign(dif)}</span>`);
    else if (v != null && esp != null) est.push('<span class="ok-t">Cuadra</span>');
    if (low) est.push(`<span class="low-t">Bajo stock</span>`);
    const g = grupo(it.pres);
    if (!grupos.has(g)) grupos.set(g, []);
    grupos.get(g).push(`<div class="row it ${low ? 'low' : ''} ${cerrado ? 'locked' : ''}" data-id="${esc(it.id)}">
      <div class="grow"><div class="t">${low ? `<mark>${nom(it)}</mark>` : nom(it)}</div>
        <div class="s"><span>${esp != null ? `Debería haber ${esp}` : `Stock ideal ${it.stock}`}</span>${est.join('')}</div></div>
      <div class="ctl">
        ${esp != null && !cerrado ? `<button class="eq ${v === esp ? 'done' : ''}" data-act="eq" data-v="${esp}" aria-label="Coincide: hay ${esp}">Hay ${esp}</button>` : ''}
        <div class="stepper"><button data-act="dec" aria-label="Restar uno">−</button>
          <input class="qty" type="text" inputmode="numeric" pattern="[0-9]*" enterkeyhint="next" value="${v ?? ''}" placeholder="–" ${cerrado ? 'disabled' : ''} aria-label="Cantidad de ${nom(it)}">
          <button data-act="inc" aria-label="Sumar uno">+</button></div>
      </div></div>`);
  }
  const listas = [...grupos].map(([g, filas]) => `${gh(g)}<div class="group">${filas.join('')}</div>`).join('');
  const faltan = res.total - res.contados;
  const segBtn = k => { const c = CONTEOS[k], dd = dia(S.fecha); return `<button data-act="campo" data-campo="${k}" class="${k === campo ? 'on' : ''}">${TURNOS[c.turno]}<small>${dd.close[k] ? 'Cerrado' : esc(primerNombre(dd.resp[c.turno]?.name) || 'Sin responsable')}</small></button>`; };
  main().innerHTML = `
    ${lt('Contar', `Lo que recibe el ${TURNOS[C.turno]}`)}
    <div class="seg">${segBtn('rl')}${segBtn('rn')}</div>
    <div class="group">
      ${filaResp(C.turno)}
      ${cerrado
        ? `<div class="row"><span class="dot done">${SVG.check}</span><div class="grow"><div class="t">Conteo cerrado</div><div class="s">Por ${esc(cerrado.by)} a las ${fmtHora(cerrado.ts)}${res.dif.length ? ` · <span class="bad-t">${pl(res.dif.length, 'descuadre')}</span>` : ''}</div></div><button class="btn sm" data-act="reabrir">Reabrir</button></div>`
        : `<div class="row"><div class="grow"><div class="t">${res.contados} de ${res.total} contados</div><div class="bar"><b style="width:${pct}%"></b></div>
            ${res.contados ? `<div class="s" style="margin-top:8px">${res.dif.length ? `<span class="tag bad">${pl(res.dif.length, 'descuadre')}</span>` : '<span class="tag ok">Sin descuadres</span>'}${res.bajo.length ? `<span class="tag low">${res.bajo.length} bajo stock</span>` : ''}${res.repo.length ? `<span class="tag info">${pl(res.repo.length, 'repuesto')}</span>` : ''}</div>` : ''}</div></div>`}
    </div>
    ${cerrado ? '' : `<div class="stack">${faltan
      ? `<button class="btn primary big" data-act="guia">${res.contados ? `Seguir uno a uno · faltan ${faltan}` : 'Contar uno a uno'}</button>`
      : `<button class="btn primary big" data-act="cerrar">Cerrar conteo</button>`}</div>`}
    <div class="toolbar">
      <div class="search">${SVG.lupa}<input id="q" type="search" placeholder="Buscar" value="${esc(S.q)}" autocomplete="off"></div>
      <div class="chips">${[['todos', 'Todos'], ['pend', 'Pendientes'], ['dif', 'Descuadres'], ['bajo', 'Bajo stock']].map(([k, l]) => `<button data-act="filtro" data-f="${k}" class="${S.filtro === k ? 'on' : ''}">${l}<b>${cuenta[k]}</b></button>`).join('')}</div>
    </div>
    ${listas || '<div class="empty">No hay medicamentos con ese filtro.</div>'}
    ${cerrado || !faltan ? '' : `<div class="stack"><button class="btn big" data-act="cerrar">Cerrar conteo</button></div>`}
    ${cerrado ? '' : gf('“Hay N” confirma que coincide con lo que debería haber. Si no queda ninguno, escribe 0.')}`;
}

const debounceCnt = {};
function guardarConteo(id, valor) {
  const campo = S.campo, d = dia(S.fecha);
  if (d.close[campo]) return toast('El conteo está cerrado. Reábrelo para corregir.');
  const v = String(valor).trim();
  if (v !== '' && !/^\d{1,5}$/.test(v)) { toast('Escribe un número entero'); render(); return; }
  const actual = d.c[campo][id]?.v;
  if (v === '' && actual == null) return;
  if (v !== '' && Number(v) === actual) return;
  const it = itemPorId(id);
  registrar('count', { k: campo, item: id, val: v === '' ? '' : Number(v), desc: `${CONTEOS[campo].corto}: ${it.nom} = ${v === '' ? '(borrado)' : v}` });
}

/* ---------- Contar uno a uno ---------- */
function iniciarGuia() {
  const items = activos(), d = dia(S.fecha);
  const idx = items.findIndex(it => d.c[S.campo][it.id] == null);
  S.guia = { idx: idx < 0 ? 0 : idx }; render(); window.scrollTo(0, 0);
}
function guiaMover(n) {
  const items = activos(), d = dia(S.fecha);
  let i = S.guia.idx + n;
  if (n > 0) { // ir a la siguiente pendiente; si no quedan, terminar
    const sig = items.findIndex((it, k) => k >= i && d.c[S.campo][it.id] == null);
    const pend = items.findIndex(it => d.c[S.campo][it.id] == null);
    if (sig >= 0) i = sig; else if (pend >= 0) i = pend;
    else { S.guia = null; toast('Listo, contaste todo. Revisa y cierra el conteo.', 3500); render(); window.scrollTo(0, 0); return; }
  }
  S.guia.idx = Math.max(0, Math.min(items.length - 1, i)); S.guia.draft = null; render();
  setTimeout(() => { const q = $('#gq'); if (q && matchMedia('(min-width:620px)').matches) q.focus(); }, 30);
}
function guiaGuardar(valor, desdeInput) {
  const it = activos()[S.guia.idx]; const v = String(valor ?? '').trim();
  if (v === '') { if (desdeInput) return toast('Escribe la cantidad'); }
  else if (!/^\d{1,5}$/.test(v)) return toast('Escribe un número entero');
  else guardarConteo(it.id, v);
  guiaMover(1);
}
function guiaInfo(it, v) {
  const f = filaCompleta(S.fecha, it.id), esp = S.campo === 'rl' ? f.prevEntN : f.entD;
  const out = [];
  if (v !== '' && v != null) {
    const n = Number(v), dif = esp == null ? null : n - esp;
    if (dif) out.push(S.campo === 'rl' && dif > 0 ? `<span class="tag info">Repuesto ${sign(dif)}</span>` : `<span class="tag bad">Descuadre ${sign(dif)}</span>`);
    else if (esp != null) out.push('<span class="tag ok">Cuadra</span>');
    if (n < it.stock) out.push(`<span class="tag low">Bajo stock · faltan ${it.stock - n}</span>`);
  }
  return { esp, html: out.join('') };
}
function guiaBotones(esp, v) {
  const val = String(v ?? '').trim();
  if (val !== '' && (esp == null || Number(val) !== esp)) return `<button class="btn primary big" data-act="guiaNext">Guardar ${esc(val)} y seguir</button>`;
  if (esp != null) return `<button class="btn primary big" data-act="guiaOk" data-v="${esp}">Sí, hay ${esp}</button>`;
  return '<button class="btn primary big" data-act="guiaNext">Guardar y seguir</button>';
}
function guiaEstado() {
  const it = activos()[S.guia.idx], v = $('#gq').value;
  S.guia.draft = { id: it.id, v };
  const { esp, html } = guiaInfo(it, v);
  const e = $('.guia .estado'); if (e) e.innerHTML = html;
  const b = $('.guia .gbtns'); if (b) b.innerHTML = guiaBotones(esp, v);
}
function vGuia() {
  const items = activos(), it = items[S.guia.idx], d = dia(S.fecha);
  if (d.close[S.campo] || !it) { S.guia = null; return vConteo(); }
  const dr = S.guia.draft && S.guia.draft.id === it.id ? S.guia.draft.v : null;
  const actual = dr ?? d.c[S.campo][it.id]?.v;
  const { esp, html } = guiaInfo(it, actual);
  const listos = items.filter(i => d.c[S.campo][i.id] != null).length;
  main().innerHTML = `
    <div class="guia-top"><button class="back" style="padding:0" data-act="guiaSalir">${SVG.chevL}Lista</button><span class="cnt">${listos} de ${items.length}</span></div>
    <div class="bar"><b style="width:${listos / items.length * 100}%"></b></div>
    <div class="guia">
      <div class="kind">${grupo(it.pres)} · ${esc(it.pres)}</div>
      <div class="gnm">${nom(it)}</div>
      <div class="gmeta">${it.cod ? `Código ${esc(it.cod)} · ` : ''}Stock ideal ${it.stock}</div>
      ${esp != null ? `<div class="esp"><small>Debería haber</small><b>${esp}</b></div>` : ''}
      <div class="big-step"><button class="step" data-act="gDec" aria-label="Restar uno">−</button>
        <input class="qty" id="gq" type="text" inputmode="numeric" pattern="[0-9]*" enterkeyhint="next" value="${actual ?? ''}" placeholder="–" aria-label="Cantidad contada">
        <button class="step" data-act="gInc" aria-label="Sumar uno">+</button></div>
      <div class="estado">${html}</div>
      <div class="gbtns">${guiaBotones(esp, actual)}</div>
    </div>
    <div class="guia-nav"><button class="btn plain" data-act="guiaPrev" ${S.guia.idx === 0 ? 'disabled' : ''}>Anterior</button><button class="btn plain" data-act="guiaSkip">Saltar</button></div>`;
}

/* ---------- Vista: Recetas ---------- */
function vRecetas() {
  const t = S.turnoRx, d = dia(S.fecha), cerrado = d.close[t];
  const lista = [...d.rx.values()].filter(r => r.turno === t).sort((a, b) => b.ts - a.ts);
  const unidades = lista.reduce((s, r) => s + r.q, 0);
  const freq = {}; // más usados (hoy y ayer)
  for (const f of [S.fecha, addDays(S.fecha, -1)]) for (const r of dia(f).rx.values()) freq[r.item] = (freq[r.item] || 0) + 1;
  const top = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([id]) => itemPorId(id)).filter(i => i.act !== false);
  const sel = S.rxSel ? itemPorId(S.rxSel) : null;
  const disp = sel ? disponible(sel.id, t) : null;
  const q = S.rxQ.trim().toLowerCase();
  const res = q ? activos().filter(i => i.nom.toLowerCase().includes(q) || lindo(i.nom).toLowerCase().includes(q) || String(i.cod).includes(q)).slice(0, 8) : [];
  const segBtn = k => `<button data-act="turnoRx" data-t="${k}" class="${k === t ? 'on' : ''}">${TURNOS[k]}<small>${d.close[k] ? 'Entregado' : esc(primerNombre(d.resp[k]?.name) || 'Sin responsable')}</small></button>`;

  let nueva = '';
  if (!cerrado && !sel) nueva = `${gh('Nueva receta')}
    <div class="search" style="margin-bottom:12px">${SVG.lupa}<input id="rxQ" type="search" placeholder="Buscar medicamento" value="${esc(S.rxQ)}" autocomplete="off"></div>
    ${top.length && !q ? `<div class="quick">${top.map(i => `<button data-act="rxPick" data-id="${esc(i.id)}">${nom(i)}</button>`).join('')}</div>` : ''}
    ${q ? `<div class="group pick" id="rxRes">${res.length ? res.map(i => { const dp = disponible(i.id, t); return `<button class="row tap" data-act="rxPick" data-id="${esc(i.id)}"><div class="grow"><div class="t">${nom(i)}</div><div class="s">${esc(i.pres)}${dp != null ? ` · ${dp} disponibles` : ''}</div></div>${SVG.chev}</button>`; }).join('') : '<div class="empty">Sin resultados</div>'}</div>` : '<div style="height:16px"></div>'}`;
  if (!cerrado && sel) nueva = `${gh('Nueva receta')}
    <div class="group tight"><div class="row"><span class="sq pink">${SVG.pill}</span><div class="grow"><div class="t b">${nom(sel)}</div><div class="s">${esc(sel.pres)} · ${disp == null ? 'sin conteo' : `${disp} disponibles`}</div></div><button class="btn sm" data-act="rxCambiar">Cambiar</button></div></div>
    ${calculadoraHtml(sel)}
    <div class="group tight">
      <label class="row"><div class="grow t">Cantidad</div><input class="rin" id="rxCant" type="text" inputmode="numeric" value="${S.calc?.total ?? ''}" placeholder="0" aria-label="Cantidad a entregar"><span class="muted">${unidad(sel.pres)}</span></label>
      <label class="row"><div class="grow t">N° de receta</div><input class="rin" id="rxRef" type="text" placeholder="Opcional" aria-label="Número de receta o atención"></label>
    </div>
    ${S.calc?.usada ? gf(`Indicación: ${esc(calcTexto(S.calc, sel))}`) : ''}
    <div class="stack" style="margin-top:16px"><button class="btn primary big" data-act="rxAdd">Agregar receta</button></div>`;

  main().innerHTML = `
    ${lt('Recetas', `Lo entregado en el ${TURNOS[t]}`)}
    <div class="seg">${segBtn('L')}${segBtn('N')}</div>
    ${cerrado ? `<div class="group"><div class="row"><span class="dot done">${SVG.check}</span><div class="grow"><div class="t">Turno entregado</div><div class="s">Por ${esc(cerrado.by)} a las ${fmtHora(cerrado.ts)}</div></div><button class="btn sm" data-act="reabrirT">Reabrir</button></div></div>` : ''}
    ${nueva}
    ${gh(`Recetas del ${TURNOS[t]}`, lista.length ? `${lista.length} · ${unidades} unid.` : '')}
    <div class="group">${lista.length ? lista.map(r => {
      const it = itemPorId(r.item);
      return `<div class="row rx"><div class="grow"><div class="t">${nom(it)}</div><div class="s">${fmtHora(r.ts)} · ${esc(primerNombre(r.by))}${r.ind ? ' · ' + esc(r.ind) : ''}${r.ref ? ' · N° ' + esc(r.ref) : ''}</div></div><span class="q">×${r.q}</span>${cerrado ? '' : `<button class="x" data-act="rxDel" data-id="${esc(r.id)}" aria-label="Eliminar receta">${SVG.x}</button>`}</div>`;
    }).join('') : '<div class="empty">Aún no hay recetas en este turno</div>'}</div>
    ${cerrado ? '' : `<div class="stack"><button class="btn big" data-act="entregar">Entregar el ${TURNOS[t]}</button></div>`}`;
}
function disponible(id, turno) {
  const f = dia(S.fecha).m[id]; if (!f) return null;
  if (turno === 'L') return f.rl == null ? null : f.rl - f.rxL;
  return f.rn == null ? (f.entD == null ? null : f.entD - f.rxN) : f.rn - f.rxN;
}

/* ---------- Calculadora de unidades por indicación ---------- */
const FRECS = [4, 6, 8, 12, 24];
const DURS = [[1, 'd'], [3, 'd'], [5, 'd'], [7, 'd'], [10, 'd'], [14, 'd'], [1, 'm'], [2, 'm'], [3, 'm']];
const UDUR = { d: ['día', 'días', 1], s: ['semana', 'semanas', 7], m: ['mes', 'meses', 30] };
function calcNuevo() { return { open: false, dosis: 1, cada: 8, dur: 3, u: 'd', total: null }; }
function calcTotal(c) {
  const dias = c.dur * UDUR[c.u][2];
  const tomas = Math.ceil(dias * 24 / c.cada);
  return { dias, tomas, total: Math.ceil(c.dosis * tomas) };
}
function calcTexto(c, sel) {
  const u = unidad(sel.pres), [s, p] = UDUR[c.u];
  return `${fmtQ(c.dosis)} ${u} c/${c.cada}h x ${c.dur} ${c.dur === 1 ? s : p}`;
}
function calculadoraHtml(sel) {
  const c = S.calc || (S.calc = calcNuevo());
  if (!c.open) return `<div class="group tight">${filaMenu('calcOpen', '', 'indigo', SVG.calc, 'Calcular por indicación', 'Ej: 1 comp cada 12 h por 2 meses')}</div>`;
  const r = calcTotal(c), disp = disponible(sel.id, S.turnoRx), u = unidad(sel.pres);
  const sobra = disp != null && r.total > disp;
  return `${gh('Calculadora', '<button class="btn plain sm" data-act="calcClose">Cerrar</button>')}
  <div class="group tight">
    <div class="row calc-row"><div class="lbl">Tomar por vez</div>
      <div class="row-flex"><div class="stepper"><button data-act="cDosis" data-d="-0.5" aria-label="Menos">−</button><input class="qty" id="cDosis" inputmode="decimal" value="${fmtQ(c.dosis)}" aria-label="Dosis por toma"><button data-act="cDosis" data-d="0.5" aria-label="Más">+</button></div><span class="muted">${u}</span></div></div>
    <div class="row calc-row"><div class="lbl">Cada</div>
      <div class="opts">${FRECS.map(v => `<button class="${c.cada === v ? 'on' : ''}" data-act="cSet" data-k="cada" data-v="${v}">${v} h</button>`).join('')}
        <span class="mini"><input id="cCada" inputmode="numeric" value="${FRECS.includes(c.cada) ? '' : c.cada}" placeholder="Otra" aria-label="Otra frecuencia en horas"><span class="muted">h</span></span></div></div>
    <div class="row calc-row"><div class="lbl">Durante</div>
      <div class="opts scroll">${DURS.map(([n, u2]) => `<button class="${c.dur === n && c.u === u2 ? 'on' : ''}" data-act="cDur" data-n="${n}" data-u="${u2}">${n} ${n === 1 ? UDUR[u2][0] : UDUR[u2][1]}</button>`).join('')}</div>
      <div class="mini" style="margin-top:10px"><input id="cDur" inputmode="numeric" value="${c.dur}" aria-label="Duración"><select id="cU" aria-label="Unidad de duración">${Object.entries(UDUR).map(([k, v]) => `<option value="${k}" ${c.u === k ? 'selected' : ''}>${v[1]}</option>`).join('')}</select></div></div>
    <div class="row calc-row"><div class="lbl">${esc(calcTexto(c, sel))} · ${r.tomas} tomas en ${pl(r.dias, 'día')}</div>
      <div class="row-flex"><div class="total">${r.total}<small>${u}</small></div><span class="spacer"></span>
        ${sobra && disp > 0 ? `<button class="btn sm" data-act="calcUsar" data-v="${disp}">Usar ${disp}</button>` : ''}
        <button class="btn sm primary" data-act="calcUsar" data-v="${r.total}">Usar ${r.total}</button></div>
      ${sobra ? `<div class="s bad-t" style="margin-top:6px;font-size:14px">Solo hay ${disp} disponibles en este turno</div>` : ''}</div>
  </div>`;
}

/* ---------- Vista: Cuadratura ---------- */
function vResumen() {
  const d = dia(S.fecha), rl = resumenConteo(S.fecha, 'rl'), rn = resumenConteo(S.fecha, 'rn');
  const rxL = [...d.rx.values()].filter(r => r.turno === 'L'), rxN = [...d.rx.values()].filter(r => r.turno === 'N');
  const sum = a => a.reduce((s, r) => s + r.q, 0);
  const nombreResp = (fecha, t) => dia(fecha).resp[t]?.name;
  const respL = nombreResp(S.fecha, 'L'), respNprev = nombreResp(addDays(S.fecha, -1), 'N');
  const bajo = (rn.contados ? rn : rl).bajo;
  const estado = (k, r) => d.close[k] ? (r.dif.length ? 'bad' : 'done') : r.contados ? 'wait' : '';
  const paso = (n, est, tt, ds) => `<div class="row ind"><span class="dot ${est}">${est === 'done' ? SVG.check : est === 'bad' ? SVG.excl : n}</span><div class="grow"><div class="t">${tt}</div><div class="s">${ds}</div></div></div>`;
  const quien = n => n ? esc(n) : '<span class="low-t">sin responsable</span>';
  const difs = (arr, cabEsp) => `<div class="group">${arr.map(x => `<div class="row"><div class="grow"><div class="t">${nom(x.it)}</div><div class="s">${cabEsp} ${x.esp} · hay ${x.v}</div></div><span class="v b bad-t">${sign(x.d)}</span></div>`).join('')}</div>`;
  main().innerHTML = `
    ${lt('Cuadratura', (s => s.charAt(0).toUpperCase() + s.slice(1))(fmtFecha(S.fecha, { weekday: 'long', day: 'numeric', month: 'long' })))}
    <div class="kpis">
      <div class="kpi ${rn.dif.length ? 'bad' : rn.contados ? 'ok' : ''}"><div class="l">Descuadres del Turno Largo</div><div class="v">${rn.dif.length}</div></div>
      <div class="kpi ${rl.dif.length ? 'bad' : rl.contados ? 'ok' : ''}"><div class="l">Faltantes de la noche anterior</div><div class="v">${rl.dif.length}</div></div>
      <div class="kpi ${bajo.length ? 'low' : ''}"><div class="l">Medicamentos por reponer</div><div class="v">${bajo.length}</div></div>
      <div class="kpi"><div class="l">Recetas del día · ${sum(rxL) + sum(rxN)} unid.</div><div class="v">${rxL.length + rxN.length}</div></div>
    </div>
    ${gh('Paso a paso')}
    <div class="group">
      ${paso(1, estado('rl', rl), 'Recibe Turno Largo', `${quien(respL)} · ${rl.contados} de ${rl.total} contados${rl.dif.length ? ` · <span class="bad-t">${pl(rl.dif.length, 'faltante')}</span>` : ''}${rl.repo.length ? ` · ${pl(rl.repo.length, 'repuesto')}` : ''}`)}
      ${paso(2, d.close.L ? 'done' : rxL.length ? 'wait' : '', 'Recetas Turno Largo', `${pl(rxL.length, 'receta')} · ${sum(rxL)} unid.${d.close.L ? ` · entregado ${fmtHora(d.close.L.ts)}` : ''}`)}
      ${paso(3, estado('rn', rn), 'Recibe Turno Noche', `${quien(nombreResp(S.fecha, 'N'))} · ${rn.contados} de ${rn.total} contados${rn.contados ? (rn.dif.length ? ` · <span class="bad-t">${pl(rn.dif.length, 'descuadre')}</span>` : ' · <span class="ok-t">cuadra</span>') : ''}`)}
      ${paso(4, d.close.N ? 'done' : rxN.length ? 'wait' : '', 'Recetas Turno Noche', `${pl(rxN.length, 'receta')} · ${sum(rxN)} unid.${d.close.N ? ` · entregado ${fmtHora(d.close.N.ts)}` : ''}`)}
    </div>
    ${rn.dif.length ? `${gh('Descuadre al recibir el Turno Noche')}${difs(rn.dif, 'Debía haber')}<div class="gf" style="margin:-20px 0 28px">Responsable: <b>Turno Largo</b> · ${quien(respL)}</div>` : ''}
    ${rl.dif.length ? `${gh('Faltantes al recibir el Turno Largo')}${difs(rl.dif, 'Entregó')}<div class="gf" style="margin:-20px 0 28px">Responsable: <b>Turno Noche anterior</b> · ${quien(respNprev)}</div>` : ''}
    ${bajo.length ? `${gh('Por reponer')}<div class="group">${bajo.map(x => `<div class="row"><div class="grow"><div class="t">${nom(x.it)}</div><div class="s">Hay ${x.v} de ${x.it.stock}</div></div><span class="v b">+${x.falta}</span></div>`).join('')}</div>` : ''}
    ${!d.tieneDatos ? '<div class="empty">Este día aún no tiene registros.</div>' : ''}
    <div class="group">${filaMenu('verPlanilla', '', 'blue', SVG.doc, 'Planilla completa', 'Para imprimir o descargar en Excel')}</div>`;
}

/* ---------- Vista: Planilla (igual al papel) ---------- */
function filasPlanilla() { return activos().map(it => ({ it, f: filaCompleta(S.fecha, it.id) })); }
function vPlanilla() {
  const d = dia(S.fecha); let ult = '';
  const filas = filasPlanilla().map(({ it, f }) => {
    const g = grupo(it.pres); let h = '';
    if (g !== ult) { h = `<tr class="grp-h"><td colspan="11">${g}</td></tr>`; ult = g; }
    const cell = (v, cls = '') => `<td class="n ${cls}">${n0(v)}</td>`;
    return h + `<tr><td class="num">${esc(it.cod)}</td><td class="nm">${esc(it.nom)}</td><td>${esc(it.pres)}</td><td class="n">${it.stock}</td>
      ${cell(f.rl, f.rl != null && f.rl < it.stock ? 'hl' : f.difL < 0 ? 'dif' : '')}${cell(f.rxL || (f.rl != null ? '' : null))}${cell(f.entD, 'calc')}
      ${cell(f.rn, f.difN ? 'dif' : f.rn != null && f.rn < it.stock ? 'hl' : '')}${cell(f.rxN || (f.rn != null ? '' : null))}${cell(f.entN, 'calc')}
      <td class="n" style="color:var(--red);font-weight:600">${f.difN ? sign(f.difN) : ''}</td></tr>`;
  }).join('');
  main().innerHTML = `
    <div class="no-print"><button class="back" data-act="volverResumen">${SVG.chevL}Cuadratura</button>
    ${lt('Planilla', `Turno Largo: ${esc(d.resp.L?.name || '—')} · Turno Noche: ${esc(d.resp.N?.name || '—')}`)}
    <div class="row-flex" style="margin-bottom:16px"><button class="btn sm primary" data-act="print">Imprimir</button><button class="btn sm" data-act="csv">Descargar Excel</button><span class="spacer"></span>
      <span class="muted" style="font-size:13px"><span class="tag low">amarillo</span> bajo stock · <span class="tag bad">rojo</span> descuadre</span></div></div>
    <div class="print-head"><h1>REGISTRO DE MEDICAMENTOS BOTIQUÍN ${esc((CFG.subtitulo || '').toUpperCase())}</h1>
      <div class="ph"><span>FECHA: <b>${fmtFecha(S.fecha, { day: '2-digit', month: '2-digit', year: 'numeric' })}</b></span><span>TURNO LARGO: <b>${esc(d.resp.L?.name || '')}</b></span><span>TURNO NOCHE: <b>${esc(d.resp.N?.name || '')}</b></span></div></div>
    <div class="tw"><table class="t planilla"><thead><tr><th>Código</th><th>Medicamento</th><th>Pres.</th><th class="n">Stock</th>
      <th class="n">Recibe Largo</th><th class="n">Receta</th><th class="n">Entrega día</th><th class="n">Recibe Noche</th><th class="n">Receta</th><th class="n">Entrega Noche</th><th class="n">Dif.</th></tr></thead>
      <tbody>${filas}</tbody></table></div>
    <div class="firmas"><div>Turno Largo</div><div>Turno Noche</div></div>`;
}
function exportarCsv() {
  const d = dia(S.fecha);
  const rows = [['Fecha', S.fecha], ['Turno Largo', d.resp.L?.name || ''], ['Turno Noche', d.resp.N?.name || ''], [],
    ['Código', 'Medicamento', 'Presentación', 'Stock', 'Recibe Largo', 'Receta día', 'Entrega día', 'Recibe Noche', 'Receta noche', 'Entrega Noche', 'Diferencia', 'Bajo stock']];
  for (const { it, f } of filasPlanilla()) {
    const act = f.rn ?? f.rl;
    rows.push([it.cod, it.nom, it.pres, it.stock, f.rl ?? '', f.rxL || '', f.entD ?? '', f.rn ?? '', f.rxN || '', f.entN ?? '', f.difN || '', act != null && act < it.stock ? 'SÍ' : '']);
  }
  rows.push([], ['Recetas'], ['Hora', 'Turno', 'Medicamento', 'Cantidad', 'Indicación', 'N° receta', 'Registró']);
  for (const r of [...d.rx.values()].sort((a, b) => a.ts - b.ts)) rows.push([fmtHora(r.ts), TURNOS[r.turno], itemPorId(r.item).nom, r.q, r.ind, r.ref, r.by]);
  const csv = '﻿' + rows.map(r => r.map(c => { c = String(c ?? ''); return /[;"\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c; }).join(';')).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  a.download = `botiquin_${S.fecha}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/* ---------- Vista: Más ---------- */
function vMas() {
  const sub = S.masSub;
  if (sub === 'log') return vLog();
  if (sub === 'hist') return vHist();
  if (sub === 'cat') return vCatalogo();
  if (sub === 'pers') return vPersonal();
  if (sub === 'correo') return vCorreo();
  if (sub === 'ajustes') return vAjustes();
  if (sub === 'claves') return vClaves();
  const m = (k, color, icon, t, s) => filaMenu('sub', `data-sub="${k}"`, color, icon, t, s);
  main().innerHTML = `
    ${lt('Más')}
    <div class="group"><div class="row"><span class="av" style="width:48px;height:48px;font-size:18px">${esc(iniciales(S.user))}</span>
      <div class="grow"><div class="t b">${esc(S.user)}</div><div class="s">${REMOTE ? 'Conectado al equipo' : 'Modo demostración'}</div></div>
      <button class="btn sm" data-act="salir">Cambiar</button></div></div>
    ${gh('Registros')}
    <div class="group">
      ${m('planilla', 'blue', SVG.doc, 'Planilla del día', 'Imprimir o descargar en Excel')}
      ${m('hist', 'red', SVG.cal, 'Días anteriores')}
      ${m('log', 'gray', SVG.list, 'Actividad', 'Quién hizo qué y a qué hora')}
    </div>
    ${gh('Encargados')}
    <div class="group">
      ${m('correo', 'blue', SVG.mail, 'Correos y alertas', S.cfg.correos ? esc(S.cfg.correos) : 'Sin correos configurados')}
      ${m('cat', 'green', SVG.pill, 'Medicamentos', `${activos().length} en la lista`)}
      ${m('pers', 'orange', SVG.people, 'Personal', pl(S.personal.length, 'persona'))}
      ${m('claves', 'indigo', SVG.lock, 'Claves de acceso', 'Cambiar la clave para entrar')}
    </div>
    <div class="group">${m('ajustes', 'gray', SVG.gear, 'Ajustes', REMOTE ? 'Horario de turnos y conexión' : 'Modo demostración')}</div>
    <p class="gf" style="text-align:center">Botiquín Urgencia ${VERSION}</p>`;
}
const volver = (t, sub = '') => `<button class="back" data-act="sub" data-sub="">${SVG.chevL}Más</button>${lt(t, sub)}`;
function vLog() {
  const ops = opsDe(S.fecha).slice().reverse();
  main().innerHTML = volver('Actividad', fechaCorta(S.fecha)) + `<div class="group log">${ops.length ? ops.map(o => `<div class="row"><time>${fmtHora(o.cts)}</time><div class="grow"><div class="t"><b>${esc(o.by)}</b> · ${esc(o.desc || o.t)}</div>${o.sts ? '' : '<div class="s"><span class="tag low">Pendiente de enviar</span></div>'}</div></div>`).join('') : '<div class="empty">Sin actividad este día</div>'}</div>`;
}
async function vHist() {
  if (!S.days) {
    main().innerHTML = volver('Días anteriores') + '<div class="group"><div class="empty">Cargando…</div></div>';
    try { S.days = (await api('days')).days; } catch (e) { S.days = []; toast(e.message); }
    if (S.view === 'mas' && S.masSub === 'hist') vHist();
    return;
  }
  main().innerHTML = volver('Días anteriores') + `<div class="group">${S.days.length ? S.days.map(x => {
    const f = fmtFecha(x.fecha, { weekday: 'long', day: 'numeric', month: 'long' });
    return `<button class="row tap" data-act="irDia" data-f="${x.fecha}"><div class="grow"><div class="t">${f.charAt(0).toUpperCase() + f.slice(1)}</div><div class="s">Largo: ${esc(x.L || '—')} · Noche: ${esc(x.N || '—')}</div></div><span class="v" style="font-size:15px">${x.close.rn ? 'Cerrado' : 'En curso'}</span>${SVG.chev}</button>`;
  }).join('') : '<div class="empty">Aún no hay días registrados</div>'}</div>`;
}
function vCatalogo() {
  if (!S.catEdit) {
    main().innerHTML = volver('Medicamentos', `${activos().length} en la lista`) + `
      <div class="group tight"><label class="row"><div class="grow t">Clave de encargado</div><input id="admClave" type="password" class="rin" placeholder="Requerida" autocomplete="off"></label></div>
      <div class="stack" style="margin-top:12px"><button class="btn primary big" data-act="catUnlock">Editar lista</button></div>
      <div class="tw"><table class="t"><thead><tr><th>Código</th><th>Medicamento</th><th>Pres.</th><th class="n">Stock</th></tr></thead><tbody>
      ${S.cat.map(i => `<tr style="${i.act === false ? 'opacity:.4' : ''}"><td>${esc(i.cod)}</td><td>${nom(i)}</td><td>${esc(i.pres)}</td><td class="n">${i.stock}</td></tr>`).join('')}</tbody></table></div>`;
    return;
  }
  const ed = S.catEdit.items;
  main().innerHTML = volver('Editar medicamentos') + `<div class="card">
    ${ed.map((i, n) => `<div class="cat-ed ${i.act === false ? 'off' : ''}" data-n="${n}">
      <input data-k="cod" value="${esc(i.cod)}" placeholder="Código" inputmode="numeric" aria-label="Código">
      <input class="c-nom" data-k="nom" value="${esc(i.nom)}" placeholder="Nombre" aria-label="Nombre">
      <select data-k="pres" aria-label="Presentación">${PRESENTACIONES.map(p => `<option ${p === i.pres ? 'selected' : ''}>${p}</option>`).join('')}</select>
      <input data-k="stock" value="${i.stock}" inputmode="numeric" placeholder="Stock" aria-label="Stock ideal">
      <button class="btn sm" data-act="catUp" title="Subir" aria-label="Subir">↑</button>
      <button class="btn sm ${i.act === false ? '' : 'danger'}" data-act="catAct" title="${i.act === false ? 'Activar' : 'Desactivar'}" aria-label="${i.act === false ? 'Activar' : 'Desactivar'}">${i.act === false ? '↺' : '✕'}</button>
    </div>`).join('')}</div>
    ${gf('✕ oculta un medicamento sin borrar su historial. ↑ cambia el orden.')}
    <div class="stack" style="margin-top:16px"><button class="btn big" data-act="catAdd">Agregar medicamento</button>
      <div class="pair"><button class="btn big" data-act="catCancel">Cancelar</button><button class="btn primary big" data-act="catSave">Guardar</button></div></div>`;
}
function vPersonal() {
  main().innerHTML = volver('Personal') + `
    <div class="group">${S.personal.map((p, n) => `<div class="row"><span class="av">${esc(iniciales(p))}</span><div class="grow t">${esc(p)}</div><button class="btn sm danger" data-act="persDel" data-n="${n}">Quitar</button></div>`).join('') || '<div class="empty">Sin personal</div>'}</div>
    ${gh('Agregar persona')}
    <div class="group tight"><div class="row"><input class="rin" id="persNew" placeholder="Nombre y apellido" style="text-align:left;width:100%"></div></div>
    <div class="stack" style="margin-top:12px"><button class="btn big" data-act="persAdd">Agregar</button></div>
    ${gf('Las personas se agregan solas al ingresar. Cambiar la lista requiere la clave de encargado.')}`;
}
function vCorreo() {
  main().innerHTML = volver('Correos y alertas') + `
    ${gh('Destinatarios')}
    <div class="group tight"><div class="row"><input class="rin" id="cfgCorreos" value="${esc(S.cfg.correos || '')}" placeholder="correo@ejemplo.cl, otro@ejemplo.cl" style="text-align:left;width:100%" inputmode="email" autocomplete="off" aria-label="Correos de los encargados"></div></div>
    ${gf('Separa varios correos con coma.')}
    <div style="height:22px"></div>
    ${gh('Envíos automáticos')}
    <div class="group tight">
      <label class="row"><div class="grow"><div class="t">Reporte diario</div><div class="s">Planilla del día anterior</div></div>
        <span class="mini"><select id="cfgHora" aria-label="Hora del reporte">${[7, 8, 9, 10, 12, 18, 21].map(h => `<option value="${h}" ${String(S.cfg.horaReporte || '9') === String(h) ? 'selected' : ''}>${pad(h)}:00</option>`).join('')}</select></span></label>
      <label class="row"><div class="grow"><div class="t">Alerta de descuadre</div><div class="s">Al cerrar un conteo con diferencias, indica el turno responsable</div></div>
        <input type="checkbox" class="switch" id="cfgAlerta" ${S.cfg.alertas === false ? '' : 'checked'}></label>
    </div>
    <div style="height:22px"></div>
    <div class="group tight"><label class="row"><div class="grow t">Clave de encargado</div><input id="admClave" type="password" class="rin" placeholder="Requerida" autocomplete="off"></label></div>
    <div class="stack" style="margin-top:16px"><button class="btn primary big" data-act="cfgSave">Guardar</button><button class="btn big" data-act="reporteAhora">Enviar reporte de este día ahora</button></div>
    ${REMOTE ? '' : gf('En modo demostración no se envían correos.')}`;
}
function vClaves() {
  const campo = (id, t, ph, extra = '') => `<label class="row"><div class="grow t">${t}</div><input id="${id}" class="rin" placeholder="${ph}" autocomplete="off" autocapitalize="off" spellcheck="false" ${extra}></label>`;
  main().innerHTML = volver('Claves de acceso') + `
    ${gh('Clave del equipo')}
    <div class="group tight">${campo('clvEquipo', 'Nueva clave', 'Mínimo 4 caracteres')}</div>
    ${gf('La usa todo el personal para entrar. Al cambiarla, los demás equipos la pedirán de nuevo la próxima vez que se conecten.')}
    <div style="height:22px"></div>
    ${gh('Clave de encargado')}
    <div class="group tight">${campo('clvAdmin', 'Nueva clave', 'Dejar igual', 'type="password"')}</div>
    ${gf('Opcional. Mínimo 6 caracteres y distinta a la del equipo.')}
    <div style="height:22px"></div>
    <div class="group tight"><label class="row"><div class="grow t">Clave de encargado actual</div><input id="admClave" type="password" class="rin" placeholder="Requerida" autocomplete="off"></label></div>
    <div class="stack" style="margin-top:16px"><button class="btn primary big" data-act="clvSave">Guardar claves</button></div>
    ${REMOTE ? '' : gf('En modo demostración no se usan claves.')}`;
  setTimeout(() => $('#clvEquipo')?.focus(), 50);
}
function vAjustes() {
  main().innerHTML = volver('Ajustes') + `
    ${gh('Horario de turnos')}
    <div class="group tight">
      <label class="row"><div class="grow t">Inicio Turno Largo</div><input id="ajD" type="time" class="rin" value="${LS.get('cambioDia', CFG.cambioDia)}"></label>
      <label class="row"><div class="grow t">Inicio Turno Noche</div><input id="ajN" type="time" class="rin" value="${LS.get('cambioNoche', CFG.cambioNoche)}"></label>
    </div>
    ${gf('El Turno Noche usa la planilla del día en que empieza: a las 03:00 se sigue anotando en la de ayer.')}
    <div class="stack" style="margin-top:12px"><button class="btn big" data-act="ajGuardar">Guardar horario</button></div>
    ${gh('Conexión')}
    <div class="group tight"><div class="row"><span class="sq ${REMOTE ? 'green' : 'gray'}">${SVG.cloud}</span><div class="grow"><div class="t">${REMOTE ? 'Conectado' : 'Modo demostración'}</div><div class="s">${REMOTE ? 'Los datos se comparten con todo el equipo' : 'Los datos quedan solo en este equipo'}</div></div></div>
      ${CFG.api ? '' : `<div class="row"><input id="ajApi" class="rin" value="${esc(LS.get('api', ''))}" placeholder="URL del servidor (termina en /exec)" style="text-align:left;width:100%"></div>`}</div>
    ${CFG.api ? '<div style="height:22px"></div>' : '<div class="stack" style="margin-top:12px"><button class="btn big" data-act="ajApi">Conectar</button></div>'}
    ${REMOTE ? '' : `${gh('Demostración')}<div class="group">
      <button class="row tap t-tint" data-act="demoCargar"><div class="grow t">Cargar ejemplo del 10/12/2026</div></button>
      <button class="row tap t-red" data-act="demoBorrar"><div class="grow t">Borrar datos de demostración</div></button></div>`}`;
}

/* =====================================================================
   Acciones
   ===================================================================== */
function modal(titulo, html, acciones) {
  const dlg = $('#modal');
  $('#modalTitle').textContent = titulo; $('#modalBody').innerHTML = html;
  const box = $('#modalActions'); box.innerHTML = '';
  for (const a of acciones) {
    const b = document.createElement('button'); b.className = 'btn ' + (a.cls || ''); b.textContent = a.label; b.value = a.label;
    b.addEventListener('click', ev => { if (a.fn && a.fn() === false) ev.preventDefault(); });
    box.appendChild(b);
  }
  dlg.showModal();
}
$('#modal').addEventListener('close', () => { if (renderPendiente) { renderPendiente = false; render(); } });
let toastT;
function toast(msg, ms = 2600) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms); }

function elegirResponsable(turno) {
  const actual = dia(S.fecha).resp[turno]?.name || '';
  modal(`Responsable del ${TURNOS[turno]}`, `<label class="fld"><span>Nombre y apellido</span><input id="respIn" list="respList" value="${esc(actual || S.user)}" autocomplete="off"><datalist id="respList">${S.personal.map(p => `<option value="${esc(p)}">`).join('')}</datalist></label>`, [
    { label: 'Cancelar' },
    { label: 'Guardar', cls: 'primary', fn: () => { const v = $('#respIn').value.trim().replace(/\s+/g, ' '); if (v.length < 3) return false; asignar(turno, v); } }
  ]);
}
function asignar(turno, nombre) {
  registrar('resp', { k: turno, val: nombre, desc: `Responsable ${TURNOS[turno]}: ${nombre}` });
  render();
}

function cerrarConteo() {
  const campo = S.campo, C = CONTEOS[campo], r = resumenConteo(S.fecha, campo), d = dia(S.fecha);
  const faltan = r.total - r.contados;
  if (faltan) {
    modal('Aún faltan medicamentos', `<p>Quedan <b>${pl(faltan, 'medicamento')}</b> sin contar. Si de alguno no queda nada, escribe <b>0</b>.</p>`, [
      { label: 'Ver lista', fn: () => { S.guia = null; S.filtro = 'pend'; setTimeout(() => { render(); window.scrollTo(0, 0); }); } },
      { label: 'Contar', cls: 'primary', fn: () => setTimeout(iniciarGuia) }]);
    return;
  }
  const lista = arr => `<ul>${arr.slice(0, 12).map(x => `<li>${nom(x.it)}: debía haber ${x.esp}, hay ${x.v} (${sign(x.d)})</li>`).join('')}${arr.length > 12 ? `<li>y ${arr.length - 12} más…</li>` : ''}</ul>`;
  const quien = campo === 'rn' ? `Turno Largo (${esc(d.resp.L?.name || 'sin responsable')})` : `Turno Noche anterior (${esc(dia(addDays(S.fecha, -1)).resp.N?.name || 'sin responsable')})`;
  modal('Cerrar conteo', `
    <p>${C.titulo} · responsable <b>${esc(d.resp[C.turno]?.name || S.user)}</b></p>
    ${r.dif.length ? `<div class="note bad">${pl(r.dif.length, 'descuadre')}. Corresponde al ${quien}.</div>${lista(r.dif)}<p class="muted">Se avisará por correo a los encargados.</p>` : '<div class="note ok">Todo cuadra</div>'}
    ${r.bajo.length ? `<p class="muted">${pl(r.bajo.length, 'medicamento')} quedan en la lista para reponer.</p>` : ''}`, [
    { label: 'Volver' },
    { label: 'Cerrar conteo', cls: 'primary', fn: () => {
      if (!d.resp[C.turno]) asignar(C.turno, S.user);
      registrar('close', { k: campo, desc: `Cierra ${C.titulo}${r.dif.length ? ` con ${r.dif.length} descuadres` : ' (cuadra)'}` });
      toast(r.dif.length ? 'Conteo cerrado. Se avisará del descuadre.' : 'Conteo cerrado'); render();
    } }
  ]);
}
function entregarTurno() {
  const t = S.turnoRx, d = dia(S.fecha);
  modal(`Entregar el ${TURNOS[t]}`, `<p>Se cierran las recetas de este turno. ${t === 'L' ? 'El Turno Noche recibe y cuenta.' : 'El Turno Largo de mañana recibe y cuenta.'}</p>
    ${!d.resp[t] ? `<p>Quedarás como responsable: <b>${esc(S.user)}</b>.</p>` : ''}`, [
    { label: 'Cancelar' },
    { label: 'Entregar', cls: 'primary', fn: () => { if (!d.resp[t]) asignar(t, S.user); registrar('close', { k: t, desc: `Entrega ${TURNOS[t]}` }); toast('Turno entregado'); render(); } }
  ]);
}
function agregarReceta() {
  const sel = itemPorId(S.rxSel), q = Number(String($('#rxCant').value).replace(',', '.'));
  if (!Number.isInteger(q) || q <= 0) { toast('Escribe la cantidad a entregar'); $('#rxCant').focus(); return; }
  const ref = $('#rxRef').value.trim();
  const disp = disponible(sel.id, S.turnoRx);
  const ind = S.calc?.usada ? calcTexto(S.calc, sel) : '';
  const go = () => {
    registrar('rx', { k: S.turnoRx, item: sel.id, val: q, ref, ind, desc: `Receta ${TURNOS[S.turnoRx]}: ${sel.nom} x${q}${ind ? ' (' + ind + ')' : ''}${ref ? ' N° ' + ref : ''}` });
    S.rxSel = null; S.rxQ = ''; S.calc = null; toast(`Receta agregada: ${lindo(sel.nom)} ×${q}`); render();
  };
  if (disp != null && q > disp) modal('No alcanza', `<p>Según el conteo hay <b>${disp}</b> de ${nom(sel)} y vas a registrar <b>${q}</b>.</p>`, [{ label: 'Corregir' }, { label: 'Registrar igual', cls: 'danger', fn: go }]);
  else go();
}
function pedirClave(titulo, fn) {
  if (!REMOTE) return fn('');
  modal(titulo, '<label class="fld"><span>Clave de encargado</span><input id="clvIn" type="password" autocomplete="off"></label>', [
    { label: 'Cancelar' },
    { label: 'Continuar', cls: 'primary', fn: () => { const c = $('#clvIn').value.trim(); if (!c) return false; setTimeout(() => fn(c)); } }
  ]);
  setTimeout(() => $('#clvIn')?.focus(), 50);
}

async function adminAccion(fn) {
  const clave = ($('#admClave')?.value || '').trim();
  if (REMOTE && !clave) { toast('Escribe la clave de encargado'); return; }
  try { await fn(clave); await cargarCatalogo(); return true; } catch (e) { toast(e.message, 4000); return false; }
}

/* ---------- Eventos ---------- */
document.addEventListener('click', async ev => {
  const b = ev.target.closest('[data-act]'); if (!b) return;
  const act = b.dataset.act, row = b.closest('.it');
  switch (act) {
    case 'verPlanilla': S.view = 'planilla'; render(); window.scrollTo(0, 0); break;
    case 'volverResumen': S.view = 'resumen'; render(); window.scrollTo(0, 0); break;
    case 'ir': irA(b.dataset.v, b.dataset.campo, b.dataset.t); break;
    case 'guia': iniciarGuia(); break;
    case 'contarAhora': S.view = 'conteo'; S.campo = b.dataset.campo; LS.set('view', 'conteo'); iniciarGuia(); break;
    case 'guiaSalir': S.guia = null; render(); window.scrollTo(0, 0); break;
    case 'guiaOk': guiaGuardar(b.dataset.v); break;
    case 'guiaNext': guiaGuardar($('#gq').value, true); break;
    case 'guiaPrev': S.guia.idx = Math.max(0, S.guia.idx - 1); S.guia.draft = null; render(); break;
    case 'guiaSkip': guiaMover(1); break;
    case 'gInc': case 'gDec': { const i = $('#gq'); i.value = Math.max(0, (Number(i.value) || 0) + (act === 'gInc' ? 1 : -1)); guiaEstado(); break; }

    case 'entregarDesdeInicio': S.view = 'recetas'; S.turnoRx = b.dataset.t; render(); entregarTurno(); break;
    case 'campo': S.campo = b.dataset.campo; S.filtro = 'todos'; render(); window.scrollTo(0, 0); break;
    case 'filtro': S.filtro = b.dataset.f; render(); break;
    case 'soyyo': asignar(b.dataset.turno, S.user); break;
    case 'resp': elegirResponsable(b.dataset.turno); break;
    case 'cerrar': cerrarConteo(); break;
    case 'reabrir': modal('Reabrir conteo', '<p>Quedará registrado quién lo reabrió.</p>', [{ label: 'Cancelar' }, { label: 'Reabrir', cls: 'primary', fn: () => { registrar('reopen', { k: S.campo, desc: `Reabre ${CONTEOS[S.campo].titulo}` }); render(); } }]); break;
    case 'eq': guardarConteo(row.dataset.id, b.dataset.v); render(); break;
    case 'inc': case 'dec': {
      const inp = row.querySelector('.qty'); if (inp.disabled) return;
      const base = inp.value === '' ? 0 : Number(inp.value) || 0;
      inp.value = Math.max(0, base + (act === 'inc' ? 1 : -1));
      const id = row.dataset.id; clearTimeout(debounceCnt[id]);
      debounceCnt[id] = setTimeout(() => { guardarConteo(id, inp.value); renderSeguro(); }, 700);
      break;
    }
    case 'turnoRx': S.turnoRx = b.dataset.t; render(); break;
    case 'rxPick': S.rxSel = b.dataset.id; S.rxQ = ''; S.calc = null; render(); setTimeout(() => $('#rxCant')?.focus(), 30); break;
    case 'rxCambiar': S.rxSel = null; S.calc = null; render(); setTimeout(() => $('#rxQ')?.focus(), 30); break;
    case 'rxAdd': agregarReceta(); break;
    case 'rxDel': {
      const r = dia(S.fecha).rx.get(b.dataset.id), it = itemPorId(r.item);
      modal('Eliminar receta', `<p>¿Eliminar ${nom(it)} ×${r.q}? Quedará anotado en la actividad.</p>`, [{ label: 'Cancelar' }, { label: 'Eliminar', cls: 'danger fill', fn: () => { registrar('rxdel', { ref: r.id, k: r.turno, item: r.item, desc: `Elimina receta ${it.nom} x${r.q}` }); render(); } }]);
      break;
    }
    case 'entregar': entregarTurno(); break;
    case 'reabrirT': registrar('reopen', { k: S.turnoRx, desc: `Reabre ${TURNOS[S.turnoRx]}` }); render(); break;
    case 'calcOpen': S.calc = S.calc || calcNuevo(); S.calc.open = true; render(); break;
    case 'calcClose': S.calc.open = false; render(); break;
    case 'cSet': S.calc[b.dataset.k] = Number(b.dataset.v); render(); break;
    case 'cDosis': S.calc.dosis = Math.max(0.5, S.calc.dosis + Number(b.dataset.d)); render(); break;
    case 'cDur': S.calc.dur = Number(b.dataset.n); S.calc.u = b.dataset.u; render(); break;
    case 'calcUsar': S.calc.total = Number(b.dataset.v); S.calc.usada = true; S.calc.open = false; render(); break;
    case 'csv': exportarCsv(); break;
    case 'print': window.print(); break;
    case 'sub': if (b.dataset.sub === 'planilla') { S.view = 'planilla'; render(); window.scrollTo(0, 0); break; }
      S.masSub = b.dataset.sub || null; if (S.masSub === 'hist') S.days = null; render(); window.scrollTo(0, 0); break;
    case 'irDia': cambiarFecha(b.dataset.f); S.view = 'resumen'; S.masSub = null; render(); break;
    case 'salir': mostrarLogin(); break;
    case 'catUnlock': {
      const clave = ($('#admClave').value || '').trim();
      if (REMOTE && !clave) return toast('Escribe la clave de encargado');
      S.catEdit = { clave, items: S.cat.map(i => ({ ...i })) }; render(); break;
    }
    case 'catCancel': S.catEdit = null; render(); break;
    case 'catAdd': S.catEdit.items.push({ id: '', cod: '', nom: '', pres: 'COMP', stock: 0, act: true, nuevo: true }); render(); break;
    case 'catUp': { const n = +b.closest('.cat-ed').dataset.n, a = S.catEdit.items; if (n > 0) [a[n - 1], a[n]] = [a[n], a[n - 1]]; render(); break; }
    case 'catAct': { const it = S.catEdit.items[+b.closest('.cat-ed').dataset.n]; if (it.nuevo) S.catEdit.items.splice(S.catEdit.items.indexOf(it), 1); else it.act = it.act === false; render(); break; }
    case 'catSave': {
      const items = S.catEdit.items.filter(i => i.nom.trim()).map(i => {
        const it = { id: i.id, cod: String(i.cod).trim(), nom: i.nom.trim().toUpperCase(), pres: i.pres, stock: Math.max(0, parseInt(i.stock, 10) || 0), act: i.act !== false };
        if (!it.id) it.id = it.cod && !S.cat.some(x => x.id === it.cod) ? it.cod : 'X-' + uid().slice(-6).toUpperCase();
        return it;
      });
      try { await api('saveCatalog', { admin: S.catEdit.clave, items }); await cargarCatalogo(); S.catEdit = null; toast('Lista de medicamentos guardada'); render(); } catch (e) { toast(e.message, 4000); }
      break;
    }
    case 'persDel': case 'persAdd': {
      const lista = S.personal.slice();
      if (act === 'persDel') lista.splice(+b.dataset.n, 1);
      else { const v = $('#persNew').value.trim().replace(/\s+/g, ' '); if (v.length < 3) return toast('Escribe nombre y apellido'); lista.push(v); }
      pedirClave(act === 'persDel' ? 'Quitar persona' : 'Agregar persona', async clave => {
        try { await api('savePersonal', { admin: clave, personal: lista }); await cargarCatalogo(); toast('Personal actualizado'); render(); } catch (e) { toast(e.message, 4000); }
      });
      break;
    }
    case 'cfgSave': {
      const cfg = { correos: $('#cfgCorreos').value.trim(), horaReporte: $('#cfgHora').value, alertas: $('#cfgAlerta').checked };
      const malos = cfg.correos.split(/[,;\s]+/).filter(Boolean).filter(c => !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c));
      if (malos.length) return toast('Correo no válido: ' + malos[0], 4000);
      if (await adminAccion(clave => api('saveConfig', { admin: clave, cfg }))) { toast('Guardado'); render(); }
      break;
    }
    case 'clvSave': {
      const equipo = $('#clvEquipo').value.trim(), nuevaAdmin = $('#clvAdmin').value.trim();
      if (equipo.length < 4) return toast('La clave del equipo debe tener al menos 4 caracteres', 4000);
      if (nuevaAdmin && nuevaAdmin.length < 6) return toast('La clave de encargado debe tener al menos 6 caracteres', 4000);
      if (nuevaAdmin && nuevaAdmin === equipo) return toast('La clave de encargado debe ser distinta a la del equipo', 4000);
      if (!REMOTE) return toast('En modo demostración no se usan claves');
      if (await adminAccion(async clave => { await api('saveClaves', { admin: clave, equipo, nuevaAdmin }); S.clave = equipo; LS.set('clave', equipo); })) {
        modal('Claves actualizadas', `<p>La nueva clave del equipo es <b>${esc(equipo)}</b>.</p><p>Entrégala al personal: los demás equipos la pedirán al conectarse.</p>${nuevaAdmin ? '<p>La clave de encargado también cambió.</p>' : ''}`, [{ label: 'Listo', cls: 'primary' }]);
        S.masSub = ''; render();
      }
      break;
    }
    case 'reporteAhora': try { const r = await api('sendReport', { fecha: S.fecha }); toast(r.msg || 'Reporte enviado', 4000); } catch (e) { toast(e.message, 4000); } break;
    case 'ajGuardar': LS.set('cambioDia', $('#ajD').value || CFG.cambioDia); LS.set('cambioNoche', $('#ajN').value || CFG.cambioNoche); toast('Horario guardado'); break;
    case 'ajApi': { const v = $('#ajApi').value.trim(); if (v && !/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/.test(v)) return toast('La URL debe terminar en /exec', 4000); LS.set('api', v); LS.del('srv'); LS.del('cv'); location.reload(); break; }
    case 'demoCargar': cargarEjemplo(); break;
    case 'demoBorrar': modal('Borrar datos de demostración', '<p>Se borrarán todos los registros guardados en este equipo.</p>', [{ label: 'Cancelar' }, { label: 'Borrar', cls: 'danger fill', fn: () => { ['db', 'srv', 'pending', 'cv'].forEach(k => LS.del(k)); location.reload(); } }]); break;
  }
});
document.addEventListener('change', ev => {
  const t = ev.target;
  if (t.classList.contains('qty') && t.closest('.it')) { const id = t.closest('.it').dataset.id; clearTimeout(debounceCnt[id]); guardarConteo(id, t.value); }
  if (t.closest('.cat-ed') && S.catEdit) { S.catEdit.items[+t.closest('.cat-ed').dataset.n][t.dataset.k] = t.value; }
  if (t.id === 'cDosis') { const v = Number(t.value.replace(',', '.')); if (v > 0) S.calc.dosis = v; render(); }
  if (t.id === 'cCada') { const v = parseInt(t.value, 10); if (v > 0 && v <= 168) S.calc.cada = v; render(); }
  if (t.id === 'cDur') { const v = parseInt(t.value, 10); if (v > 0 && v <= 365) S.calc.dur = v; render(); }
  if (t.id === 'cU') { S.calc.u = t.value; render(); }
});
document.addEventListener('input', ev => {
  const t = ev.target;
  if (t.id === 'gq') guiaEstado();
  if (t.id === 'q') { S.q = t.value; const pos = t.selectionStart; render(); const n = $('#q'); n.focus(); n.setSelectionRange(pos, pos); }
  if (t.id === 'rxQ') { S.rxQ = t.value; const pos = t.selectionStart; render(); const n = $('#rxQ'); n.focus(); n.setSelectionRange(pos, pos); }
});
document.addEventListener('keydown', ev => {
  const t = ev.target;
  if (ev.key === 'Enter' && t.classList.contains('qty') && t.closest('.it')) {
    ev.preventDefault();
    const all = [...document.querySelectorAll('.it .qty:not([disabled])')], i = all.indexOf(t);
    const next = all[i + 1]; const id = t.closest('.it').dataset.id;
    guardarConteo(id, t.value);
    if (next) { const nid = next.closest('.it').dataset.id; render(); const n = document.querySelector(`.it[data-id="${CSS.escape(nid)}"] .qty`); n?.focus(); n?.select(); }
    else { t.blur(); render(); }
  }
  if (ev.key === 'Enter' && t.id === 'gq') { ev.preventDefault(); guiaGuardar(t.value, true); }
  if (ev.key === 'Enter' && t.id === 'rxRef') { ev.preventDefault(); agregarReceta(); }
  if (ev.key === 'Enter' && t.id === 'rxQ') { const f = $('#rxRes button'); if (f) f.click(); }
  if (ev.key === 'Enter' && t.closest('#login')) $('#loginBtn').click();
});
document.addEventListener('focusout', () => setTimeout(() => {
  const a = document.activeElement;
  if (renderPendiente && !(a && main().contains(a) && a.matches('input,select,textarea'))) { renderPendiente = false; render(); }
}, 50));

$('#tabs').addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; S.view = b.dataset.view; if (S.view !== 'conteo') S.guia = null; if (S.view === 'mas') S.masSub = null; LS.set('view', S.view); render(); window.scrollTo(0, 0); });
function cambiarFecha(f) { if (!f) return; S.fecha = f; S.guia = null; S.rxSel = null; S.calc = null; invalidar(); render(); programarSync(50); }
$('#prevDay').onclick = () => cambiarFecha(addDays(S.fecha, -1));
$('#nextDay').onclick = () => cambiarFecha(addDays(S.fecha, 1));
$('#fechaInput').onchange = e => cambiarFecha(e.target.value);
$('#hoyBtn').onclick = () => { const t = turnoActual(); S.campo = t.turno === 'L' ? 'rl' : 'rn'; S.turnoRx = t.turno; cambiarFecha(t.fecha); };
$('#userChip').onclick = () => { S.view = 'mas'; S.masSub = null; render(); };
$('#syncPill').onclick = () => { toast(S.sync.msg || $('#syncPill span').textContent); programarSync(0); };

/* ---------- Ingreso ---------- */
function mostrarLogin(msg = '') {
  $('#login').hidden = false;
  $('#loginSub').textContent = CFG.subtitulo || '';
  $('#loginName').value = S.user || '';
  $('#loginClaveWrap').hidden = !REMOTE;
  $('#loginNames').innerHTML = S.personal.map(p => `<option value="${esc(p)}">`).join('');
  $('#loginErr').textContent = msg;
  setTimeout(() => $('#loginName').focus(), 50);
}
$('#loginBtn').onclick = async () => {
  const name = $('#loginName').value.trim().replace(/\s+/g, ' '), clave = $('#loginClave').value.trim();
  if (name.length < 3) { $('#loginErr').textContent = 'Escribe tu nombre y apellido'; return; }
  const btn = $('#loginBtn'); btn.disabled = true; btn.textContent = 'Entrando…';
  const prev = { user: S.user, clave: S.clave };
  S.user = name; if (REMOTE) S.clave = clave || S.clave;
  try {
    const r = await api('hello');
    LS.set('user', S.user); LS.set('clave', S.clave);
    S.personal = r.personal || []; LS.set('personal', S.personal);
    if (r.items?.length) { S.cat = r.items; LS.set('cat', S.cat); }
    if (r.cfg) { S.cfg = r.cfg; LS.set('scfg', S.cfg); }
    S.cv = r.cv; LS.set('cv', S.cv);
    $('#login').hidden = true; invalidar(); render(); programarSync(0);
  } catch (e) {
    Object.assign(S, prev);
    $('#loginErr').textContent = e.code === 'clave' ? 'Clave del equipo incorrecta' : e.message;
  } finally { btn.disabled = false; btn.textContent = 'Entrar'; }
};

/* ---------- Ejemplo (planilla en papel 10/12/2026) ---------- */
function cargarEjemplo() {
  const f = '2026-12-10';
  const rl = { '6250072': 10, '6100021': 10, '6100043': 0, '6250125': 2, '6250141': 5, '6100092': 3, '6250385': 5, '6250378': 20, '6250168': 7, '6250176': 20, '6250257': 6, '6251002': 5, '6250529': 0, '6250460': 2, '6350132': 3, '6350210': 0, '6350211': 3, 'X-XOLOFUNG': 2, '6100008': 35, '6150020': 15, '6100022': 40, '6157001': 230, '6150079': 20, '6150325': 24, '6150312': 100, '6150090': 20, '6150030': 60, '6150140': 19, '6150429': 105, '6150240': 30, '6150369': 26, '6150480': 522, '6150379': 13, '6150384': 50, '6150477': 30, 'X-SALBUTAMOL': 1, '6150403': 60, '6150011': 30, '6150017': 70, '6150460': 278, '6150479': 60, '6150482': 30, '6350074': 3, '6350137': 0, '6350050': 8, 'X-NEOLUCID': 1, '6350055': 2 };
  const rx = { '6157001': 34, '6150429': 15, '6150369': 14, '6150480': 117, '6350050': 1 };
  const base = parseYmd(f).getTime(), db = localDb(); let t = base + 8 * 3600e3;
  const add = (o, dt) => { t += dt; db.ops.push({ id: uid(), fecha: f, by: 'Ejemplo', cts: t, sts: new Date(t).toISOString(), k: '', item: '', val: '', ref: '', ind: '', desc: '', ...o }); };
  db.ops = db.ops.filter(o => o.fecha !== f);
  add({ t: 'resp', k: 'L', val: 'Responsable Turno Largo', desc: 'Responsable Turno Largo' }, 0);
  for (const id in rl) add({ t: 'count', k: 'rl', item: id, val: rl[id], desc: `Recibe Largo: ${itemPorId(id).nom} = ${rl[id]}` }, 5e3);
  add({ t: 'close', k: 'rl', desc: 'Cierra Recibe Turno Largo' }, 6e4);
  for (const id in rx) add({ t: 'rx', k: 'L', item: id, val: rx[id], desc: `Receta Turno Largo: ${itemPorId(id).nom} x${rx[id]}` }, 3600e3);
  add({ t: 'close', k: 'L', desc: 'Entrega Turno Largo' }, 3600e3);
  add({ t: 'resp', k: 'N', val: 'Responsable Turno Noche', desc: 'Responsable Turno Noche' }, 6e4);
  for (const id in rl) { const v = rl[id] - (rx[id] || 0); add({ t: 'count', k: 'rn', item: id, val: v, desc: `Recibe Noche: ${itemPorId(id).nom} = ${v}` }, 4e3); }
  add({ t: 'close', k: 'rn', desc: 'Cierra Recibe Turno Noche (cuadra)' }, 6e4);
  LS.set('db', db); toast('Ejemplo cargado'); cambiarFecha(f); S.view = 'resumen'; S.masSub = null; render();
}

/* ---------- Inicio ---------- */
$('#tituloApp').textContent = CFG.titulo;
document.title = CFG.titulo;
$('#demoBanner').hidden = REMOTE;
setSync(REMOTE ? 'idle' : 'demo');
render();
if (!S.user || (REMOTE && !S.clave)) mostrarLogin(); else programarSync(0);
setInterval(() => { if (document.visibilityState === 'visible') programarSync(0); }, 15000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') programarSync(0); });
window.addEventListener('online', () => programarSync(0));
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
