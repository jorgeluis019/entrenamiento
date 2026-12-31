'use strict';
// Fotos de referencia y esquemas propios (posición inicial y final) por ejercicio
const PHOTOS = { warm: ['bicicleta','eliptica'], legpress: ['prensa'], rdl: ['mancuernas'], legcurl: ['pierna'], squat: ['banco','mancuernas'],
  lunge: ['mancuernas'], ballcurl: ['balon'], squeeze: ['balon'], calf: ['mancuernas'], cardio: ['trotadora'], chest: ['press'], pulldown: ['press'],
  row: ['polea_baja'], shoulder: ['banco','mancuernas'], stairs: ['escaladora'], lateral: ['balon'], tempo: ['trotadora'], easy: ['bicicleta'] };
const photosOf = e => e.photos || PHOTOS[e.id] || [];
const FIG = (() => {
  const line = (d, c, w) => '<path d="' + d + '" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round" fill="none"/>';
  const dot = (x, y, r, c) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>';
  const floor = 'M8 140H152';
  // head, body = cuerpo, gear = máquina o banco, w = carga [x,y], ball = balón [x,y,r]
  const pose = p => line(floor + (p.gear || ''), '#64748b', 4) + (p.ball ? dot(p.ball[0], p.ball[1], p.ball[2], '#1d4ed8') : '') +
    line(p.body, '#e2e8f0', 7) + dot(p.head[0], p.head[1], 9, '#e2e8f0') + (p.w ? p.w.map(q => dot(q[0], q[1], 7, '#f59e0b')).join('') : '');
  const P = (head, body, gear, w, ball) => ({ head, body, gear, w, ball });
  const seat = 'M40 96H82M46 96V140M76 96V140M36 96L30 42';
  const lying = (hip, knee, foot, ball) => P([22,128], 'M34 132L' + hip + 'L' + knee + 'L' + foot + 'M38 133L66 137', '', null, ball);
  const F = {
    legpress: [P([38,48], 'M42 62L50 100L82 78L96 108M46 68L58 96', 'M34 108H62M32 108L24 56M104 88L112 128'),
      P([38,48], 'M42 62L50 100L88 91L122 100M46 68L58 96', 'M34 108H62M32 108L24 56M130 80L138 120')],
    rdl: [P([80,32], 'M80 46L80 88L82 114L80 138M80 52L82 90', '', [[82,92]]),
      P([112,62], 'M101 68L64 86L76 112L76 138M98 70L94 110', '', [[94,112]])],
    legcurl: [P([62,32], 'M62 46L62 86L62 112L62 138M62 52L92 62', 'M94 40V140', null),
      P([62,32], 'M62 46L62 86L62 112L36 104M62 86L70 112L70 138M62 52L92 62', 'M94 40V140')],
    squat: [P([78,30], 'M76 44L72 88L76 112L76 138M76 54L90 68L86 58', 'M36 110H64M40 110V140M60 110V140', [[90,60]]),
      P([88,52], 'M82 64L58 104L90 108L84 138M82 70L98 86L94 76', 'M36 110H64M40 110V140M60 110V140', [[98,78]])],
    lunge: [P([76,28], 'M76 42L76 82L100 108L100 138M76 82L58 108L40 134M76 50L78 84', '', [[78,88]]),
      P([76,48], 'M76 62L76 102L106 110L104 138M76 102L60 130L36 132M76 70L78 104', '', [[78,108]])],
    ballcurl: [lying('72 118','94 112','116 106',[124,124,16]), lying('66 108','84 84','98 112',[106,126,14])],
    squeeze: [P([22,128], 'M34 132L72 132L96 104L112 138M38 133L66 137', '', null, [96,104,15]),
      P([22,128], 'M34 132L72 132L96 104L112 138M38 133L66 137', 'M96 72V84M90 80L96 86L102 80', null, [96,104,11])],
    calf: [P([80,32], 'M80 46L80 88L81 114L80 138L92 138M80 52L84 90', '', [[84,94]]),
      P([80,22], 'M80 36L80 78L81 104L82 128L92 138M80 42L84 80', '', [[84,84]])],
    chest: [P([48,44], 'M50 58L52 96L86 96L86 138M52 66L44 82L68 72', seat, [[70,72]]),
      P([48,44], 'M50 58L52 96L86 96L86 138M52 66L78 70L104 70', seat, [[106,70]])],
    pulldown: [P([56,48], 'M56 62L58 96L90 96L90 138M56 66L68 44L76 22', 'M44 98H74M60 98V140M76 8V16M62 8H92', [[76,22]]),
      P([50,48], 'M52 62L58 96L90 96L90 138M52 68L44 86L68 68', 'M44 98H74M60 98V140M76 8V16M62 8H92M76 16L70 66', [[68,68]])],
    row: [P([68,66], 'M64 80L50 130L84 118L112 132M64 86L88 100L108 102', 'M118 100V140M120 102H136', [[108,102]]),
      P([44,62], 'M44 76L50 130L84 118L112 132M44 82L34 108L60 102', 'M118 100V140M62 102H136', [[60,102]])],
    shoulder: [P([64,48], 'M62 62L60 100L94 100L94 138M62 70L76 86L74 60', 'M40 102H76M56 102V140M42 102L50 48', [[74,56]]),
      P([64,48], 'M62 62L60 100L94 100L94 138M62 70L74 40L72 16', 'M40 102H76M56 102V140M42 102L50 48', [[72,14]])],
    plank: [P([36,112], 'M48 116L92 124L136 136M50 118L48 136L30 136', '')],
    sideplank: [P([36,94], 'M46 102L86 118L108 136L132 136M50 106L50 136L34 136', '')],
    lateral: [P([72,42], 'M72 56L72 92L58 114L56 138M72 92L86 114L88 138M72 62L56 82M72 62L88 82', ''),
      P([88,42], 'M88 56L88 92L68 114L58 138M88 92L112 112L120 138M88 62L72 82M88 62L104 82', 'M58 128L118 128')],
    airsquat: [P([80,30], 'M80 44L80 88L82 114L80 138M80 52L108 56', ''), P([94,54], 'M86 66L60 104L92 108L84 138M86 70L122 70', '')],
    bridge: [lying('72 134','92 106','104 138'), lying('72 108','96 104','104 138')],
    brake: [P([96,40], 'M90 52L74 90L98 104L96 134M74 90L62 116L36 128M86 62L66 70M86 62L108 76', ''),
      P([74,48], 'M76 62L70 98L98 110L108 138M70 98L58 116L54 138M76 70L96 86M76 70L58 90', '')]
  };
  Object.defineProperty(F, 'draw', { value: pose });
  return F;
})();
function figures(id) {
  const list = FIG[id];
  if (!list) return null;
  const names = list.length === 1 ? ['Posición a sostener'] : ['1. Inicio', '2. Final'];
  return h('div', { class: list.length === 1 ? '' : 'two' }, list.map((p, i) => {
    const f = h('figure');
    f.innerHTML = '<svg viewBox="0 0 160 150" role="img" aria-label="' + names[i] + '">' + FIG.draw(p) + '</svg><figcaption>' + names[i] + '</figcaption>';
    return f;
  }));
}
