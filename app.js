'use strict';
const KEY = 'entreno2027';
let db = { sessions: {}, matches: {}, weight: {}, exported: null };
try { db = Object.assign(db, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { alert('No fue posible guardar en el celular.'); } };
const now = new Date();
const TODAY = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
let tab = 'hoy';
let idx = Math.max(0, SESSIONS.findIndex(s => s.date >= TODAY));
if (TODAY > SESSIONS[SESSIONS.length - 1].date) idx = SESSIONS.length - 1;
let month = Number(SESSIONS[idx].date.slice(5, 7)) - 1;
let matchDate = [...MATCHES].reverse().find(d => d <= TODAY) || MATCHES[0];
const open = {};

function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el[k] = v;
    else if (v !== undefined && v !== false) el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat().filter(x => x !== null && x !== undefined && x !== false));
  return el;
}
const num = v => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : 0; };
const card = (...k) => h('div', { class: 'card' }, ...k);
function field(text, obj, key, mode, after) {
  return h('label', {}, text, h('input', { inputmode: mode || 'text', value: obj[key] === undefined ? '' : obj[key],
    oninput: e => { obj[key] = e.target.value; save(); if (after) after(); } }));
}
function check(text, obj, key, after) {
  return h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: !!obj[key],
    onchange: e => { obj[key] = e.target.checked; save(); if (after) after(); } }), h('span', {}, text));
}
function painText(v) {
  if (v === undefined || v === '') return '';
  const n = num(v);
  if (n >= 5) return 'Dolor de 5 o más: suspender y consultar si persiste.';
  if (n >= 3) return 'Dolor de 3 a 4: reducir la carga.';
  return 'Dolor de 0 a 2: se puede continuar.';
}
// Progresión: dos sesiones seguidas con las repeticiones completas, esfuerzo <= 7 y dolor <= 2
function advice(e, date) {
  const prev = SESSIONS.filter(s => s.date < date).map(s => db.sessions[s.date]).filter(r => r && r.ex && r.ex[e.id] && r.ex[e.id].done);
  if (!prev.length) return '';
  const last = prev[prev.length - 1].ex[e.id];
  let text = last.kg ? 'Última carga: ' + last.kg + ' (' + (last.reps || 's/d') + ' rep). ' : '';
  const ok = r => num(r.ex[e.id].reps) >= e.reps && num(r.rpe) >= 1 && num(r.rpe) <= 7 && r.pain !== undefined && r.pain !== '' && num(r.pain) <= 2;
  const two = prev.slice(-2);
  if (two.length === 2 && two.every(ok) && two[0].ex[e.id].kg === last.kg)
    text += 'Si la técnica fue buena, subir una placa o 2.5 kg (con mancuernas de 10 kg, bajar más lento).';
  return text;
}
function figure(title, shin, x, y, arrow) {
  const f = h('figure');
  f.innerHTML = '<svg viewBox="0 0 160 150" role="img" aria-label="' + title + '"><path d="M20 140H140M36 140V96M92 140V96M20 140V20" stroke="#64748b" stroke-width="5" fill="none"/><path d="M36 94H96M40 92L30 34" stroke="#3b82f6" stroke-width="9" stroke-linecap="round" fill="none"/><circle cx="47" cy="27" r="10" fill="#e2e8f0"/><path d="M48 40L55 82" stroke="#e2e8f0" stroke-width="10" stroke-linecap="round"/><path d="M51 52L66 74L60 90" stroke="#e2e8f0" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M58 83H101" stroke="#f59e0b" stroke-width="11" stroke-linecap="round"/><path d="' + shin + '" stroke="#e2e8f0" stroke-width="8" stroke-linecap="round"/><circle cx="' + x + '" cy="' + y + '" r="8" fill="#3b82f6"/>' + arrow + '</svg><figcaption>' + title + '</figcaption>';
  return f;
}
function today() {
  const s = SESSIONS[idx], c = content(s);
  const rec = db.sessions[s.date] || (db.sessions[s.date] = { ex: {} });
  if (!rec.ex) rec.ex = {};
  const go = d => { idx = Math.min(SESSIONS.length - 1, Math.max(0, idx + d)); render(true); };
  const done = c.list.filter(e => rec.ex[e.id] && rec.ex[e.id].done).length;
  const counter = h('span', {}, done + ' de ' + c.list.length);
  const pain = h('div', { class: 'tip', role: 'status' }, painText(rec.pain));
  const load = h('div', { class: 'tip', role: 'status' });
  const setLoad = () => { const v = Math.round(num(rec.rpe) * num(rec.min)); load.textContent = v ? 'Carga de la sesión: ' + v : ''; };
  setLoad();
  return [
    h('div', { class: 'row' }, h('button', { 'aria-label': 'Sesión anterior', onclick: () => go(-1) }, '<'),
      h('div', { class: 'grow', style: 'text-align:center' }, h('strong', {}, label(s.date) + (s.date === TODAY ? ' (hoy)' : '')), h('div', { class: 'muted' }, 'RPE objetivo ' + c.rpe)),
      h('button', { 'aria-label': 'Sesión siguiente', onclick: () => go(1) }, '>')),
    h('div', { class: 'row' }, h('strong', { class: 'grow' }, c.focus), counter),
    ...c.list.map(e => {
      const r = rec.ex[e.id] || (rec.ex[e.id] = {});
      const tip = e.load ? advice(e, s.date) : '';
      const kids = [h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: !!r.done,
        onchange: ev => { r.done = ev.target.checked; save(); counter.textContent = c.list.filter(x => rec.ex[x.id].done).length + ' de ' + c.list.length; } }),
        h('span', {}, h('strong', {}, e.name), h('div', { class: 'muted' }, e.dose)))];
      if (tip) kids.push(h('div', { class: 'tip' }, tip));
      if (e.load) kids.push(h('div', { class: 'two' }, field('Carga (kg o placa)', r, 'kg', 'decimal'), field('Rep. por serie', r, 'reps', 'numeric')));
      if (TIPS[e.id]) {
        kids.push(h('button', { 'aria-expanded': String(!!open[e.id]), onclick: () => { open[e.id] = !open[e.id]; render(); } }, open[e.id] ? 'Ocultar ayuda' : 'Ver ayuda'));
        if (open[e.id]) {
          if (e.id === 'legext') kids.push(h('div', { class: 'two' },
            figure('1. Inicio', 'M101 85L103 122', 110, 120, ''),
            figure('2. Final', 'M101 82L141 76', 141, 85, '<path d="M126 126Q146 116 148 100M141 106L148 99L153 108" stroke="#93c5fd" stroke-width="3" fill="none"/>')));
          kids.push(h('div', { class: 'muted' }, TIPS[e.id]));
        }
      }
      return card(...kids);
    }),
    card(h('h2', {}, 'Cierre de la sesión'),
      h('div', { class: 'two' }, field('Esfuerzo (1 a 10)', rec, 'rpe', 'numeric', setLoad), field('Duración (min)', rec, 'min', 'numeric', setLoad)),
      field('Dolor (0 a 10)', rec, 'pain', 'numeric', () => { pain.textContent = painText(rec.pain); }), pain,
      field('Molestias', rec, 'note'), load, h('div', { class: 'muted' }, 'Los datos se guardan al escribirlos.'))
  ];
}
function plan() {
  const list = [...SESSIONS.map(s => ({ date: s.date, s })), ...MATCHES.map(d => ({ date: d }))]
    .filter(x => Number(x.date.slice(5, 7)) - 1 === month).sort((a, b) => a.date.localeCompare(b.date));
  return [
    h('div', { class: 'months' }, MONTHS.map((m, i) => h('button', { class: i === month ? 'on' : '', onclick: () => { month = i; render(true); } }, m.slice(0, 3)))),
    h('div', { class: 'list card' }, h('h2', {}, MONTHS[month] + ' 2027'), list.map(x => {
      const r = x.s ? db.sessions[x.date] : db.matches[x.date];
      const saved = r && (num(r.min) > 0) ? ' · registrado' : '';
      return h('button', { onclick: () => { if (x.s) { idx = SESSIONS.indexOf(x.s); tab = 'hoy'; } else { matchDate = x.date; tab = 'partido'; } render(true); } },
        h('strong', {}, label(x.date)), h('div', {}, (x.s ? content(x.s).focus : 'Partido') + saved),
        x.s ? h('div', { class: 'muted' }, phase(x.s.w).name) : null);
    }))
  ];
}
const WARMUP = [
  ['Carrera, 8 min', ['Trote en línea recta', 'Abrir y cerrar cadera al trotar', 'Desplazamientos laterales', 'Avanzar y retroceder rápido']],
  ['Fuerza, saltos y equilibrio, 10 min', ['Plancha frontal y lateral', 'Equilibrio en una pierna', 'Sentadillas', 'Saltos suaves con buena caída']],
  ['Carrera final, 2 min', ['Progresiones al 75 %', 'Zancadas largas saltando', 'Cambios de dirección']]
];
function matchView() {
  const i = MATCHES.indexOf(matchDate);
  const rec = db.matches[matchDate] || (db.matches[matchDate] = {});
  const pain = h('div', { class: 'tip', role: 'status' }, painText(rec.pain));
  const head = h('div', { class: 'card warn', hidden: !rec.head }, 'Posible conmoción: no regresar al juego ese día y consultar al médico. Con vómito, desmayo, convulsión o dolor que empeora, ir a urgencias.');
  const go = d => { matchDate = MATCHES[Math.min(MATCHES.length - 1, Math.max(0, i + d))]; render(true); };
  return [
    h('div', { class: 'row' }, h('button', { 'aria-label': 'Partido anterior', onclick: () => go(-1) }, '<'),
      h('strong', { class: 'grow', style: 'text-align:center' }, label(matchDate)),
      h('button', { 'aria-label': 'Partido siguiente', onclick: () => go(1) }, '>')),
    card(h('h2', {}, 'Calentamiento previo (unos 20 min)'), h('div', { class: 'muted' }, 'Versión simplificada, basada en el programa FIFA 11+.'),
      WARMUP.map(([t, l]) => h('div', {}, h('strong', {}, t), h('ul', {}, l.map(x => h('li', {}, x)))))),
    card(h('h2', {}, 'Registro del partido'),
      h('div', { class: 'two' }, field('Minutos jugados', rec, 'min', 'numeric'), field('Esfuerzo (1 a 10)', rec, 'rpe', 'numeric')),
      field('Dolor (0 a 10)', rec, 'pain', 'numeric', () => { pain.textContent = painText(rec.pain); }), pain,
      check('Golpe en la cabeza', rec, 'head', () => { head.hidden = !rec.head; }),
      field('Observaciones', rec, 'note')),
    head
  ];
}
function progress() {
  const weeks = {};
  const add = (date, r) => { const v = num(r.rpe) * num(r.min); if (v > 0) { const w = weekOf(date); weeks[w] = (weeks[w] || 0) + Math.round(v); } };
  Object.entries(db.sessions).forEach(([d, r]) => add(d, r));
  Object.entries(db.matches).forEach(([d, r]) => add(d, r));
  const ids = Object.keys(weeks).map(Number).sort((a, b) => a - b).slice(-8);
  const max = Math.max(1, ...ids.map(w => weeks[w]));
  const m = MONTHS[month];
  return [
    card(h('h2', {}, 'Carga semanal (esfuerzo × minutos)'), h('div', { class: 'muted' }, 'Incluye entrenamientos y partidos.'),
      ids.length ? ids.map(w => h('div', {}, h('div', { class: 'row' }, h('span', { class: 'grow' }, 'Semana del ' + label(iso(START + w * 7 * DAY)).slice(4)), h('span', {}, String(weeks[w]))),
        h('div', { class: 'bar' }, h('i', { style: 'width:' + Math.round(100 * weeks[w] / max) + '%' })))) : h('div', {}, 'Aún no hay registros.')),
    card(h('h2', {}, 'Peso corporal'), field('Peso de ' + m + ' (kg)', db.weight, String(month), 'decimal'),
      Object.keys(db.weight).sort((a, b) => a - b).filter(k => db.weight[k]).map(k => h('div', { class: 'muted' }, MONTHS[k] + ': ' + db.weight[k] + ' kg')))
  ];
}
function download(name, text, type) {
  const a = h('a', { href: URL.createObjectURL(new Blob([text], { type })), download: name });
  document.body.append(a); a.click(); a.remove();
}
function backup() {
  db.exported = TODAY; save();
  download('respaldo_entrenamiento_' + TODAY + '.json', JSON.stringify(db), 'application/json');
  render();
}
function csv() {
  const q = v => { let s = String(v === undefined ? '' : v); if (/^[=+\-@]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
  const rows = [['fecha','tipo','ejercicio','carga','repeticiones','esfuerzo','minutos','dolor','nota']];
  Object.keys(db.sessions).sort().forEach(d => {
    const r = db.sessions[d];
    if (num(r.min) > 0 || r.pain || r.note) rows.push([d, 'sesion', '', '', '', r.rpe, r.min, r.pain, r.note]);
    Object.entries(r.ex || {}).forEach(([id, e]) => { if (e.done || e.kg || e.reps) rows.push([d, 'ejercicio', id, e.kg, e.reps]); });
  });
  Object.keys(db.matches).sort().forEach(d => { const r = db.matches[d]; if (r.min || r.pain || r.head || r.note) rows.push([d, 'partido', r.head ? 'golpe en la cabeza' : '', '', '', r.rpe, r.min, r.pain, r.note]); });
  download('registro_entrenamiento_' + TODAY + '.csv', '\ufeff' + rows.map(r => r.map(q).join(',')).join('\r\n'), 'text/csv');
}
function restore(file) {
  if (!file) return;
  file.text().then(t => {
    const d = JSON.parse(t), isObj = o => o && typeof o === 'object' && !Array.isArray(o);
    if (!isObj(d) || !isObj(d.sessions) || !isObj(d.matches) || !isObj(d.weight) ||
        ![...Object.values(d.sessions), ...Object.values(d.matches)].every(isObj)) throw new Error();
    if (!confirm('Se reemplazarán los datos actuales por los del respaldo. ¿Continuar?')) return;
    db = { sessions: d.sessions, matches: d.matches, weight: d.weight, exported: d.exported || null }; save(); render(); alert('Respaldo restaurado.');
  }).catch(() => alert('El archivo no es un respaldo válido.'));
}
function guide() {
  const block = (title, items, cls) => h('div', { class: 'card ' + (cls || '') }, h('h2', {}, title), h('ul', {}, items.map(x => h('li', {}, x))));
  return [
    block('Señales de alarma', ['Dolor en el pecho, desmayo, mareo o ahogo inusual: suspender y buscar atención de inmediato (línea 123).'], 'warn'),
    block('Regla de dolor (0 a 10)', ['0 a 2: continuar.', '3 a 4: reducir la carga.', '5 o más: suspender.']),
    block('Golpes en la cabeza', ['Ante mareo, confusión o dolor de cabeza: salir del partido, no regresar ese día y consultar al médico.']),
    block('Progresión', ['Dos sesiones con todas las repeticiones, buena técnica, esfuerzo de 7 o menos y dolor de 2 o menos: subir una placa o 2.5 kg.']),
    card(h('h2', {}, 'Copia de seguridad'), h('div', { class: 'muted' }, 'Última copia: ' + (db.exported || 'ninguna') + '. Se recomienda una al mes.'),
      h('button', { class: 'primary', onclick: backup }, 'Guardar copia'),
      h('button', { onclick: csv }, 'Exportar a CSV'),
      h('label', { class: 'file' }, 'Restaurar copia', h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: e => restore(e.target.files[0]) })))
  ];
}
const TABS = [['hoy','Hoy','Sesión del día',today], ['plan','Plan','Calendario 2027',plan], ['partido','Partido','Partido',matchView], ['prog','Progreso','Progreso',progress], ['guia','Guía','Guía',guide]];
function render(top) {
  const t = TABS.find(x => x[0] === tab), view = document.getElementById('view'), pos = view.scrollTop;
  document.getElementById('title').textContent = t[2];
  document.getElementById('sub').textContent = tab === 'hoy' ? phase(SESSIONS[idx].w).name : 'Fútbol 11 · 2027';
  const due = Object.keys(db.sessions).some(d => num(db.sessions[d].min) > 0) && (!db.exported || Date.parse(TODAY) - Date.parse(db.exported) > 30 * DAY);
  const notice = due && tab === 'hoy' ? h('button', { onclick: () => { tab = 'guia'; render(true); } }, 'Pendiente la copia de seguridad del mes') : null;
  view.replaceChildren(...[notice, ...t[3]()].filter(Boolean));
  view.scrollTop = top ? 0 : pos;
  document.getElementById('nav').replaceChildren(...TABS.map(x => h('button', { class: x[0] === tab ? 'on' : '', onclick: () => { tab = x[0]; render(true); } }, x[1])));
}
render(true);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
