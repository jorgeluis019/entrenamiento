'use strict';
const DAY = 86400000, START = Date.UTC(2027, 0, 4);
const iso = t => new Date(t).toISOString().slice(0, 10);
const MONTHS = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const DOW = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];
function label(d) { const x = new Date(d + 'T00:00:00Z'); return DOW[x.getUTCDay()] + ' ' + x.getUTCDate() + ' de ' + MONTHS[x.getUTCMonth()]; }
const weekOf = d => Math.floor((Date.parse(d) - START) / (7 * DAY));
function phase(w) {
  const low = '6 × 30 s fuertes/90 s suaves', mid = '8 × 30 s fuertes/90 s suaves';
  const p = (name, sets, rpe, int, z2) => ({ name, sets, rpe, int, z2 });
  const pre = [[2,'5 a 6',low,15],[2,'6 a 7',low,20],[3,'6 a 7',mid,20],[3,'7 a 8',mid,25],[2,'5 a 6',low,15]];
  if (w <= 4) return p('Pretemporada · semana ' + (w + 1), ...pre[w]);
  if (w >= 24 && w <= 27) return p('Receso y recarga · semana ' + (w - 23), ...pre[w - 23]);
  if (w >= 45) return p('Transición · semana ' + (w - 44), 2, '4 a 5', low, 20);
  const t = w < 24 ? 1 : 2, k = w < 24 ? w - 4 : w - 27, rest = k % 4 === 0;
  return p('Torneo ' + t + ' · semana ' + k + (rest ? ' (descarga)' : ''), rest ? 2 : 3, rest ? '5 a 6' : '6 a 7', rest ? low : mid, rest ? 15 : 20);
}
const SESSIONS = (() => {
  const out = [];
  for (let w = 0; w < 52; w++) {
    if (w === 23) continue;
    const days = [0,1,2,3,4].map(i => new Date(START + (w * 7 + i) * DAY))
      .filter(x => x.getUTCFullYear() === 2027 && x.getUTCDate() % 2 === 1);
    days.forEach((x, n) => {
      let type = n === 0 ? 'A' : 'B';
      if (n === 2) type = x.getUTCDay() === 5 ? 'C' : 'M';
      out.push({ date: iso(x.getTime()), w, type });
    });
  }
  return out;
})();
const MATCHES = (() => {
  const out = [];
  for (const [a, b] of [['2027-02-06','2027-06-12'], ['2027-07-17','2027-11-13']])
    for (let t = Date.parse(a); t <= Date.parse(b); t += 7 * DAY) out.push(iso(t));
  return out;
})();
// ex(id, nombre, dosis, meta de repeticiones, registra carga)
const ex = (id, name, dose, reps, load) => ({ id, name, dose, reps, load });
function content(s) {
  const p = phase(s.w), S = p.sets + ' series × ';
  const warm = ex('warm', 'Calentamiento', 'Bicicleta o elíptica 10 min + movilidad 5 min');
  const end = ex('end', 'Estiramiento', '5 min');
  const lift = (id, name, n, extra) => ex(id, name, S + n + (extra || ''), n, true);
  const short = (id, name, n, extra) => ex(id, name, '2 series × ' + n + (extra || ''), n, true);
  const machine = (id, name, extra) => ({ ...ex(id, name, S + '12 a 15' + (extra || ''), 12, true), machine: true });
  // Trotadora para intervalos desde la semana 3; las dos primeras semanas de recarga vuelven a bicicleta o elíptica
  const run = s.w >= 2 && s.w !== 24 && s.w !== 25;
  if (s.type === 'A') {
    const list = [warm,
      machine('legpress', 'Prensa de pierna'),
      lift('rdl', 'Peso muerto rumano con dos mancuernas', 10),
      machine('legcurl', 'Curl femoral de pie en máquina', ' por pierna'),
      short('squat', 'Sentadilla al banco con mancuerna', 12),
      short('lunge', 'Zancada estática con apoyo', 8, ' por pierna')];
    if (s.w >= 2) list.push(ex('ballcurl', 'Curl femoral con balón grande', '2 series × 8'));
    list.push(ex('squeeze', 'Apretar balón grande entre rodillas', '2 series × 20 s, alternando con pantorrillas'),
      short('calf', 'Elevación de pantorrillas', 15),
      ex('cardio', 'Cardio continuo en trotadora', p.z2 + ' min de caminata y trote suave, a un ritmo que permita hablar'), end);
    return { focus: 'Piernas y aeróbico', rpe: p.rpe, list };
  }
  if (s.type === 'B') return { focus: 'Intervalos, tren superior y core', rpe: p.rpe, list: [warm,
    { ...ex('int', run ? 'Intervalos en trotadora' : 'Intervalos en bicicleta o elíptica', p.int), photos: run ? ['trotadora'] : ['bicicleta', 'eliptica'] },
    machine('chest', 'Press de pecho en máquina'),
    machine('pulldown', 'Jalón al pecho en polea'),
    machine('row', 'Remo en polea baja'),
    lift('shoulder', 'Press de hombro sentado con mancuernas', 10),
    ex('plank', 'Plancha frontal', S + '20 a 30 s'),
    ex('sideplank', 'Plancha lateral con rodillas apoyadas', S + '15 s por lado'),
    ex('stairs', 'Escaladora suave', '10 min'), end] };
  if (s.type === 'C') return { focus: 'Activación (35 a 45 min)', rpe: '3 a 4', list: [warm,
    ex('lateral', 'Desplazamiento lateral con banda', '2 series × 10 m por lado'),
    ex('airsquat', 'Sentadilla sin peso', '2 series × 10'),
    ex('bridge', 'Puente de glúteo', '2 series × 12'),
    ex('brake', 'Arranques y frenadas cortas', '4 repeticiones × 5 m, intensidad media'),
    ex('tempo', 'Cambios de ritmo en trotadora', '6 × 15 s ágiles/45 s suaves'), end] };
  return { focus: 'Movilidad y recuperación', rpe: '3 a 4', list: [
    ex('easy', 'Bicicleta suave', '20 min'), ex('mob', 'Movilidad de cadera y tobillo', '10 min'), end] };
}
const TIPS = {
  cardio: 'Iniciar alternando 2 min de caminata y 1 min de trote; aumentar el trote cada semana solo si no hay molestias.',
  int: 'Aumentar la intensidad de forma gradual: rápido pero controlado, sin llegar al esfuerzo máximo. En trotadora, usar la llave de seguridad.',
  squat: 'Sentarse y levantarse del banco con la mancuerna al pecho.',
  rdl: 'Cadera atrás, espalda recta y rodillas un poco flexionadas.',
  lunge: 'Un pie adelante y otro atrás; bajar recto, sujetándose si hace falta.',
  legpress: 'Ajustar el asiento para iniciar con la rodilla cerca de 90°. Espalda apoyada y empujar sin bloquear las rodillas.',
  legcurl: 'De pie y sujetándose, rodillo sobre el tobillo por detrás. Flexionar una rodilla sin mover la cadera y volver lento.',
  ballcurl: 'Boca arriba, talones sobre el balón, cadera arriba y acercar el balón.',
  squeeze: 'Acostado, rodillas flexionadas; apretar sin contener la respiración.',
  calf: 'Subir en punta de pies y bajar lento.',
  chest: 'Manijas a la altura del pecho; empujar sin bloquear los codos.',
  pulldown: 'Barra a la parte alta del pecho, nunca detrás de la cabeza, sin balancearse.',
  row: 'Sentado frente a la polea baja, pies apoyados, rodillas algo flexionadas, espalda recta y codos pegados.',
  shoulder: 'Banco con espaldar; subir las mancuernas sin arquear la zona lumbar.',
  plank: 'Cuerpo alineado, sin hundir la cadera y respirando.',
  sideplank: 'Codo bajo el hombro y cadera arriba.',
  lateral: 'Rodillas flexionadas, sin juntar los pies.',
  brake: 'Frenar con pasos cortos y rodillas flexionadas.'
};
