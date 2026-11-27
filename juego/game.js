/* Chasqui: Mensajero del Qhapaq Ñan — Phaser 3
 * Autor: Darwin Mario Guachamín Quingaluisa · ISWD823 2026B
 * Todos los gráficos y sonidos se generan por código (sin assets externos).
 */
'use strict';

const W = 960;
const H = 540;
const GROUND_Y = 480;
const PLAYER_X = 200;
const GRAVITY = 1500;
const JUMP_V = -640;
const DOUBLE_JUMP_V = -560;
const FAST_FALL_V = 900;

// Altura del centro del jugador que define el carril al cruzar un arco
const LANE_HIGH_MAX_Y = 306; // cy < 306  -> ALTO (doble salto)
const LANE_MID_MAX_Y = 416;  // cy < 416  -> MEDIO (un salto)
const LANES = [
  { key: 'alto', label: '⇈ ALTO', top: 180, bottom: 300 },
  { key: 'medio', label: '↑ MEDIO', top: 312, bottom: 410 },
  { key: 'suelo', label: '— SUELO', top: 420, bottom: 478 },
];

const COLORS = {
  inti: 0xf2b134,
  terracota: 0xc8553d,
  verde: 0x3a7d44,
  noche: 0x1e2a3a,
  piedra: 0x8d7b68,
  crema: 0xf4e9d8,
  piel: 0xd9a066,
};

const LEVELS = [
  {
    name: 'Nivel 1 · Valle de Tumipamba',
    length: 1200, speed: 260, obstacleGap: [30, 50], condorChance: 0, gateEvery: 230,
    sky: [0x5a9bc4, 0xbfe1ef], far: 0x8fb39a, near: 0x5f8a62, snow: false,
    tip: 'TUTORIAL · ESPACIO salta (2 veces = doble salto). Responde con tu ALTURA al cruzar el arco.',
  },
  {
    name: 'Nivel 2 · Páramo del Chimborazo',
    length: 1500, speed: 320, obstacleGap: [36, 55], condorChance: 0, gateEvery: 240,
    sky: [0x6f8fae, 0xd7e3ea], far: 0x9aa0ad, near: 0x6d7466, snow: true,
    tip: 'Más rocas y más velocidad. Usa ↓ para caer rápido y llegar al SUELO a tiempo.',
  },
  {
    name: 'Nivel 3 · Faldas del Cotopaxi',
    length: 1800, speed: 380, obstacleGap: [40, 58], condorChance: 0.35, gateEvery: 250,
    sky: [0xc46a4a, 0xf2c38b], far: 0x7a5c61, near: 0x4b3b40, snow: true,
    tip: '¡Cóndores! Vuelan a media altura: quédate en el suelo o pásalos con doble salto.',
  },
];

const QUESTIONS = [
  { q: '¿Cómo se llamaba la red de caminos incas?', a: ['Qhapaq Ñan', 'Ruta Spondylus', 'Camino Real'] },
  { q: '¿Qué hacían los chasquis?', a: ['Llevar mensajes', 'Cultivar maíz', 'Tejer ponchos'] },
  { q: 'Sistema inca de cuerdas con nudos para registrar datos:', a: ['Quipu', 'Tocapu', 'Ayllu'] },
  { q: '¿Qué significa "Inti" en kichwa?', a: ['Sol', 'Luna', 'Montaña'] },
  { q: '¿Cuál es el volcán más alto del Ecuador?', a: ['Chimborazo', 'Cotopaxi', 'Cayambe'] },
  { q: '¿Capital del Ecuador?', a: ['Quito', 'Guayaquil', 'Cuenca'] },
  { q: 'Islas ecuatorianas que inspiraron a Charles Darwin:', a: ['Galápagos', 'La Plata', 'Puná'] },
  { q: '¿Moneda oficial del Ecuador desde el año 2000?', a: ['Dólar', 'Sucre', 'Euro'] },
  { q: '¿En qué provincia está el complejo arqueológico Ingapirca?', a: ['Cañar', 'Imbabura', 'Loja'] },
  { q: 'Regiones naturales del Ecuador continental:', a: ['3', '2', '5'] },
  { q: 'Animal andino usado por los incas para carga:', a: ['Llama', 'Caballo', 'Buey'] },
  { q: 'Primer Grito de Independencia de Quito:', a: ['10 de agosto de 1809', '24 de mayo de 1822', '9 de octubre de 1820'] },
  { q: 'Inca capturado por los españoles en Cajamarca (1532):', a: ['Atahualpa', 'Pachacútec', 'Manco Cápac'] },
  { q: 'Volcán activo de cono casi perfecto cerca de Quito:', a: ['Cotopaxi', 'Tungurahua', 'Sangay'] },
  { q: 'Lengua ancestral más hablada en Ecuador:', a: ['Kichwa', 'Shuar', "Tsa'fiki"] },
  { q: 'Ave que corona el escudo del Ecuador:', a: ['Cóndor', 'Águila arpía', 'Colibrí'] },
  { q: 'Fiesta andina del Sol celebrada en junio:', a: ['Inti Raymi', 'Pawkar Raymi', 'Mama Negra'] },
  { q: '¿Cuántas provincias tiene el Ecuador?', a: ['24', '20', '28'] },
  { q: 'Año en que el Centro Histórico de Quito fue Patrimonio UNESCO:', a: ['1978', '1999', '1964'] },
  { q: 'Ciudad inca sobre la que se fundó Cuenca:', a: ['Tumipamba', 'Cusco', 'Caranqui'] },
];

/* ---------------- Utilidades ---------------- */

const rand = (a, b) => a + Math.random() * (b - a);
const shuffle = (arr) => {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};
const storage = {
  get(key, def) {
    try { const v = window.localStorage.getItem(key); return v === null ? def : JSON.parse(v); } catch (e) { return def; }
  },
  set(key, val) {
    try { window.localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* almacenamiento no disponible */ }
  },
};

/** Sintetizador mínimo con WebAudio: SFX y música pentatónica andina. */
class Sfx {
  constructor(scene) {
    this.ctx = scene.sound && scene.sound.context ? scene.sound.context : null;
  }
  tone(freq, dur, { type = 'square', vol = 0.06, slideTo = null, delay = 0 } = {}) {
    if (!this.ctx) return;
    try {
      const t0 = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      gain.gain.setValueAtTime(vol, t0);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    } catch (e) { /* audio bloqueado */ }
  }
  jump() { this.tone(330, 0.15, { slideTo: 660 }); }
  doubleJump() { this.tone(440, 0.15, { slideTo: 990 }); }
  quipu() { this.tone(988, 0.08, { type: 'triangle' }); this.tone(1319, 0.1, { type: 'triangle', delay: 0.07 }); }
  correct() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.12, { type: 'triangle', delay: i * 0.08 })); }
  wrong() { this.tone(220, 0.3, { type: 'sawtooth', slideTo: 110, vol: 0.05 }); }
  hit() { this.tone(160, 0.25, { type: 'sawtooth', slideTo: 60, vol: 0.07 }); }
  win() { [440, 523, 587, 659, 784, 880].forEach((f, i) => this.tone(f, 0.18, { type: 'triangle', delay: i * 0.12 })); }
  click() { this.tone(660, 0.05); }
}

const PENTATONIC = [220, 261.63, 293.66, 329.63, 392, 440, 523.25, 587.33];
const MELODY = [0, 2, 3, 4, 3, 2, 0, -1, 1, 2, 4, 5, 4, 2, 1, -1, 5, 4, 3, 2, 3, 2, 0, -1, 0, 2, 3, 2, 1, 0, 0, -1];

class Music {
  constructor(scene, sfx) {
    this.scene = scene; this.sfx = sfx; this.step = 0; this.timer = null;
  }
  start() {
    this.stop();
    this.timer = this.scene.time.addEvent({
      delay: 230, loop: true,
      callback: () => {
        if (!this.scene.registry.get('music')) return;
        const n = MELODY[this.step % MELODY.length];
        if (n >= 0) this.sfx.tone(PENTATONIC[n], 0.2, { type: 'triangle', vol: 0.025 });
        if (this.step % 4 === 0) this.sfx.tone(110, 0.25, { type: 'sine', vol: 0.03 });
        this.step++;
      },
    });
  }
  stop() { if (this.timer) { this.timer.remove(); this.timer = null; } }
}

/* ---------------- Texturas generadas ---------------- */

function makeTextures(scene) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });

  const chasqui = (key, phase) => {
    g.clear();
    g.fillStyle(COLORS.noche); g.fillRect(11, 1, 16, 6);           // cabello
    g.fillStyle(COLORS.piel); g.fillRect(12, 5, 14, 11);            // cara
    g.fillStyle(COLORS.inti); g.fillRect(11, 5, 16, 2);             // vincha
    g.fillStyle(0xffffff); g.fillRect(27, 2, 3, 6);                 // pluma
    g.fillStyle(COLORS.noche); g.fillRect(21, 9, 3, 3);             // ojo
    g.fillStyle(COLORS.terracota); g.fillRect(9, 16, 20, 18);       // unku
    g.fillStyle(COLORS.inti); g.fillRect(9, 22, 20, 3);
    g.fillStyle(COLORS.crema); g.fillRect(12, 27, 4, 4); g.fillRect(19, 27, 4, 4);
    g.fillStyle(COLORS.verde); g.fillRect(3, 17, 7, 11);            // chuspa (bolso)
    g.fillStyle(COLORS.inti); g.fillRect(3, 20, 7, 2);
    g.fillStyle(COLORS.piel); g.fillRect(28, 18, 6, 4);             // brazo
    g.fillStyle(0xf7e7a1); g.fillRect(32, 15, 3, 8);                // pututu (caracola)
    g.fillStyle(COLORS.piel);
    if (phase === 0) { g.fillRect(11, 34, 6, 12); g.fillRect(21, 34, 6, 7); g.fillRect(24, 40, 7, 5); }
    else if (phase === 1) { g.fillRect(21, 34, 6, 12); g.fillRect(12, 34, 6, 7); g.fillRect(7, 40, 7, 5); }
    else { g.fillRect(10, 34, 6, 9); g.fillRect(22, 34, 6, 9); }
    g.fillStyle(0x5c3a21);
    if (phase === 0) { g.fillRect(10, 45, 8, 3); } else if (phase === 1) { g.fillRect(20, 45, 8, 3); }
    g.generateTexture(key, 36, 48);
  };
  chasqui('chasqui0', 0);
  chasqui('chasqui1', 1);
  chasqui('chasquiJ', 2);

  // Roca
  g.clear();
  g.fillStyle(0x5e5146); g.fillPoints([{ x: 2, y: 36 }, { x: 6, y: 14 }, { x: 18, y: 2 }, { x: 34, y: 6 }, { x: 42, y: 22 }, { x: 44, y: 36 }], true);
  g.fillStyle(COLORS.piedra); g.fillPoints([{ x: 8, y: 30 }, { x: 10, y: 15 }, { x: 19, y: 7 }, { x: 31, y: 10 }, { x: 36, y: 24 }, { x: 30, y: 31 }], true);
  g.fillStyle(0xb7a690); g.fillRect(16, 11, 8, 4);
  g.generateTexture('roca', 44, 36);

  // Cóndor (2 frames)
  const condor = (key, up) => {
    g.clear();
    g.fillStyle(COLORS.noche);
    if (up) g.fillTriangle(6, 2, 26, 14, 40, 14); else g.fillTriangle(4, 26, 26, 14, 40, 14);
    if (up) g.fillTriangle(50, 2, 30, 14, 20, 14); else g.fillTriangle(52, 26, 30, 14, 20, 14);
    g.fillEllipse(28, 15, 26, 10);
    g.fillStyle(0xffffff); g.fillRect(8, 12, 6, 3);
    g.fillStyle(0xffffff); g.fillEllipse(42, 12, 6, 5);             // collar
    g.fillStyle(0xd7836b); g.fillCircle(47, 11, 3);                  // cabeza
    g.fillStyle(COLORS.inti); g.fillTriangle(50, 10, 55, 12, 50, 13);
    g.generateTexture(key, 56, 28);
  };
  condor('condor0', true);
  condor('condor1', false);

  // Quipu
  g.clear();
  g.fillStyle(0x8a5a2b); g.fillRect(0, 2, 22, 4);
  [COLORS.terracota, COLORS.inti, COLORS.verde, 0xffffff, COLORS.terracota].forEach((c, i) => {
    g.fillStyle(c); g.fillRect(2 + i * 4, 6, 2, 18);
    g.fillStyle(COLORS.noche); g.fillRect(1 + i * 4, 10 + (i % 3) * 4, 4, 3);
  });
  g.generateTexture('quipu', 22, 26);

  // Corazón
  g.clear();
  g.fillStyle(0xe63946); g.fillCircle(5, 5, 5); g.fillCircle(13, 5, 5); g.fillTriangle(0, 7, 18, 7, 9, 17);
  g.generateTexture('heart', 18, 18);
  g.clear();
  g.fillStyle(0x555555); g.fillCircle(5, 5, 5); g.fillCircle(13, 5, 5); g.fillTriangle(0, 7, 18, 7, 9, 17);
  g.generateTexture('heartEmpty', 18, 18);

  // Suelo: camino de piedra del Qhapaq Ñan
  g.clear();
  g.fillStyle(COLORS.verde); g.fillRect(0, 0, 64, 8);
  g.fillStyle(0x2d6235); g.fillRect(0, 6, 64, 3);
  g.fillStyle(0x7a5236); g.fillRect(0, 9, 64, 51);
  g.fillStyle(0x9b8b78);
  [[2, 12, 18, 9], [23, 11, 20, 10], [46, 12, 16, 9], [8, 25, 22, 9], [33, 24, 26, 10]].forEach(([x, y, w, h]) => g.fillRoundedRect(x, y, w, h, 3));
  g.fillStyle(0x6a4630); g.fillRect(0, 40, 64, 20);
  g.generateTexture('ground', 64, 60);

  // Montañas por nivel (tileables)
  LEVELS.forEach((lvl, i) => {
    mountains(g, `far${i}`, lvl.far, 230, 6, lvl.snow, 11 + i);
    mountains(g, `near${i}`, lvl.near, 170, 4, false, 29 + i);
  });

  g.destroy();
}

function mountains(g, key, color, maxH, peaks, snow, seed) {
  let s = seed;
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  const w = 960; const h = 260;
  g.clear();
  const pts = [{ x: 0, y: h }, { x: 0, y: h - 60 }];
  const step = w / peaks;
  const tops = [];
  for (let p = 0; p < peaks; p++) {
    const px = p * step + step / 2;
    const py = h - (maxH * (0.55 + rnd() * 0.45));
    pts.push({ x: p * step + step * 0.15, y: h - 70 - rnd() * 30 });
    pts.push({ x: px, y: py });
    tops.push({ x: px, y: py });
  }
  pts.push({ x: w, y: h - 60 }, { x: w, y: h });
  g.fillStyle(color); g.fillPoints(pts, true);
  if (snow) {
    g.fillStyle(0xf5f7fa);
    tops.forEach((t) => g.fillTriangle(t.x, t.y, t.x - 22, t.y + 26, t.x + 22, t.y + 26));
  }
  g.generateTexture(key, w, h);
}

function drawSky(scene, lvl) {
  const sky = scene.add.graphics();
  sky.fillGradientStyle(lvl.sky[0], lvl.sky[0], lvl.sky[1], lvl.sky[1], 1);
  sky.fillRect(0, 0, W, H);
  scene.add.circle(880, 130, 40, COLORS.inti, 0.95);
  scene.add.circle(880, 130, 54, COLORS.inti, 0.18);
}

const TEXT = (size, color = '#ffffff', extra = {}) => ({
  fontFamily: '"Trebuchet MS", Verdana, sans-serif', fontSize: `${size}px`, color,
  stroke: '#1e2a3a', strokeThickness: Math.max(2, Math.round(size / 6)), ...extra,
});

/* ---------------- Escenas ---------------- */

class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }
  create() {
    makeTextures(this);
    if (this.registry.get('music') === undefined) this.registry.set('music', true);
    this.scene.start('Menu');
  }
}

class MenuScene extends Phaser.Scene {
  constructor() { super('Menu'); }
  create() {
    const lvl = LEVELS[0];
    drawSky(this, lvl);
    this.far = this.add.tileSprite(0, H - 320, W, 260, 'far1').setOrigin(0);
    this.near = this.add.tileSprite(0, H - 250, W, 260, 'near0').setOrigin(0);
    this.ground = this.add.tileSprite(0, GROUND_Y, W, 60, 'ground').setOrigin(0);
    this.runner = this.add.image(PLAYER_X, GROUND_Y - 24, 'chasqui0').setScale(1.4);

    this.add.rectangle(W / 2, 200, 720, 250, COLORS.noche, 0.72).setStrokeStyle(3, COLORS.inti);
    this.add.text(W / 2, 110, 'CHASQUI', TEXT(64, '#f2b134')).setOrigin(0.5);
    this.add.text(W / 2, 160, 'Mensajero del Qhapaq Ñan', TEXT(26)).setOrigin(0.5);
    this.add.text(W / 2, 205, 'Lleva el quipu de Tumipamba a Quitu respondiendo\ncon tu salto: la ALTURA a la que cruzas el arco es tu respuesta.', TEXT(16, '#f4e9d8', { align: 'center' })).setOrigin(0.5);
    this.add.text(W / 2, 262, 'ESPACIO / ↑ / toque: saltar (x2 doble salto)   ↓: caída rápida   P: pausa   M: música', TEXT(14, '#bfe1ef')).setOrigin(0.5);
    const best = storage.get('chasqui_best', 0);
    this.add.text(W / 2, 300, `Mejor puntaje: ${best}`, TEXT(16, '#f2b134')).setOrigin(0.5);

    const start = this.add.text(W / 2, 390, '▶  PRESIONA ESPACIO PARA CORRER', TEXT(26, '#ffffff')).setOrigin(0.5);
    this.tweens.add({ targets: start, alpha: 0.35, duration: 650, yoyo: true, repeat: -1 });

    this.sfx = new Sfx(this);
    const go = () => {
      this.sfx.click();
      this.registry.set('questions', shuffle(QUESTIONS));
      this.registry.set('qIndex', 0);
      this.scene.start('Game', { level: 0, score: 0, lives: 3, stats: { correct: 0, asked: 0, quipus: 0 } });
    };
    this.input.keyboard.once('keydown-SPACE', go);
    this.input.keyboard.once('keydown-ENTER', go);
    this.input.keyboard.once('keydown-UP', go);
    this.input.once('pointerdown', go);
    this.frame = 0;
  }
  update(time, delta) {
    this.far.tilePositionX += delta * 0.01;
    this.near.tilePositionX += delta * 0.04;
    this.ground.tilePositionX += delta * 0.2;
    if (Math.floor(time / 120) % 2 !== this.frame) {
      this.frame = Math.floor(time / 120) % 2;
      this.runner.setTexture(`chasqui${this.frame}`);
    }
  }
}

class GameScene extends Phaser.Scene {
  constructor() { super('Game'); }

  init(data) {
    this.levelIndex = data.level;
    this.level = LEVELS[data.level];
    this.score = data.score;
    this.lives = data.lives;
    this.stats = data.stats;
    this.distance = 0;
    this.speed = this.level.speed;
    this.jumpsLeft = 2;
    this.invulnerableUntil = 0;
    this.finished = false;
    this.gates = [];
    this.gateCrossings = [];
    this.nextGateAt = this.levelIndex === 0 ? 90 : 120;
    this.nextObstacleAt = 60;
    this.nextQuipuAt = 25;
  }

  create() {
    this.sfx = new Sfx(this);
    this.music = new Music(this, this.sfx);
    this.music.start();
    this.physics.world.gravity.y = GRAVITY;
    this.physics.world.setBounds(0, 0, W, H + 200);

    drawSky(this, this.level);
    this.far = this.add.tileSprite(0, H - 330, W, 260, `far${this.levelIndex}`).setOrigin(0);
    this.near = this.add.tileSprite(0, H - 250, W, 260, `near${this.levelIndex}`).setOrigin(0);
    this.groundTile = this.add.tileSprite(0, GROUND_Y, W, 60, 'ground').setOrigin(0).setDepth(5);

    const ground = this.add.rectangle(W / 2, GROUND_Y + 30, W * 2, 60);
    this.physics.add.existing(ground, true);

    this.player = this.physics.add.sprite(PLAYER_X, GROUND_Y - 24, 'chasqui0').setDepth(10);
    this.player.body.setSize(26, 44).setOffset(5, 4);
    this.physics.add.collider(this.player, ground, () => { this.jumpsLeft = 2; });

    this.obstacles = this.physics.add.group({ allowGravity: false, immovable: true });
    this.quipus = this.physics.add.group({ allowGravity: false });
    this.physics.add.overlap(this.player, this.obstacles, (p, o) => this.hitObstacle(o));
    this.physics.add.overlap(this.player, this.quipus, (p, q) => this.collectQuipu(q));

    this.keys = this.input.keyboard.addKeys('SPACE,UP,W,DOWN,S,P,ESC,M');
    this.input.on('pointerdown', (pointer) => {
      if (pointer.y > H - 120 && pointer.x > W - 160) return;
      this.tryJump();
    });
    this.input.keyboard.on('keydown-P', () => this.pause());
    this.input.keyboard.on('keydown-ESC', () => this.pause());
    this.input.keyboard.on('keydown-M', () => this.registry.set('music', !this.registry.get('music')));

    this.buildHud();
    this.showBanner(this.level.name, this.level.tip);
    this.runFrame = 0;
    this.events.once('shutdown', () => this.music.stop());
  }

  /* ---------- HUD ---------- */
  buildHud() {
    this.hearts = [0, 1, 2].map((i) => this.add.image(24 + i * 24, 26, 'heart').setDepth(50));
    this.scoreText = this.add.text(16, 44, '', TEXT(18, '#f2b134')).setDepth(50);
    this.levelText = this.add.text(W - 16, 12, this.level.name, TEXT(16)).setOrigin(1, 0).setDepth(50);
    this.add.rectangle(W - 316, 46, 300, 10, COLORS.noche, 0.6).setOrigin(0, 0.5).setDepth(50).setStrokeStyle(1, 0xffffff, 0.6);
    this.progress = this.add.rectangle(W - 316, 46, 0, 10, COLORS.inti).setOrigin(0, 0.5).setDepth(51);
    this.add.image(W - 324, 46, 'quipu').setScale(0.7).setDepth(51);

    this.qPanel = this.add.rectangle(W / 2, 100, 560, 64, COLORS.noche, 0.85).setStrokeStyle(2, COLORS.inti).setDepth(50).setVisible(false);
    this.qText = this.add.text(W / 2, 100, '', TEXT(18, '#ffffff', { align: 'center', wordWrap: { width: 530 } })).setOrigin(0.5).setDepth(51);
    this.toast = this.add.text(W / 2, 150, '', TEXT(22, '#ffffff')).setOrigin(0.5).setDepth(60).setAlpha(0);
    this.updateHud();
  }

  updateHud() {
    this.hearts.forEach((h, i) => h.setTexture(i < this.lives ? 'heart' : 'heartEmpty'));
    this.scoreText.setText(`Puntos: ${this.score}   Quipus: ${this.stats.quipus}`);
    this.progress.width = 300 * Phaser.Math.Clamp(this.distance / this.level.length, 0, 1);
  }

  showBanner(title, sub) {
    const box = this.add.rectangle(W / 2, 250, 780, 110, COLORS.noche, 0.8).setStrokeStyle(2, COLORS.inti).setDepth(70);
    const t1 = this.add.text(W / 2, 228, title, TEXT(28, '#f2b134')).setOrigin(0.5).setDepth(71);
    const t2 = this.add.text(W / 2, 272, sub, TEXT(15, '#ffffff', { align: 'center', wordWrap: { width: 740 } })).setOrigin(0.5).setDepth(71);
    this.time.delayedCall(this.levelIndex === 0 ? 4200 : 3000, () => {
      this.tweens.add({ targets: [box, t1, t2], alpha: 0, duration: 500, onComplete: () => [box, t1, t2].forEach((o) => o.destroy()) });
    });
  }

  flashToast(msg, color) {
    this.toast.setText(msg).setColor(color).setAlpha(1).setY(150);
    this.tweens.killTweensOf(this.toast);
    this.tweens.add({ targets: this.toast, alpha: 0, y: 130, delay: 1300, duration: 500 });
  }

  /* ---------- Entrada ---------- */
  tryJump() {
    if (this.finished || this.jumpsLeft <= 0) return;
    const onGround = this.player.body.blocked.down || this.player.body.touching.down;
    if (onGround) this.jumpsLeft = 2;
    if (this.jumpsLeft === 2) {
      this.player.setVelocityY(JUMP_V); this.sfx.jump();
    } else {
      this.player.setVelocityY(DOUBLE_JUMP_V); this.sfx.doubleJump();
    }
    this.jumpsLeft--;
  }

  pause() {
    if (this.finished) return;
    this.scene.launch('Pause');
    this.scene.pause();
  }

  /* ---------- Bucle ---------- */
  update(time, delta) {
    if (this.finished) return;
    const dt = Math.min(delta, 50) / 1000; // evita saltos tras lag o cambio de pestaña
    const dx = this.speed * dt;

    const k = this.keys;
    if (Phaser.Input.Keyboard.JustDown(k.SPACE) || Phaser.Input.Keyboard.JustDown(k.UP) || Phaser.Input.Keyboard.JustDown(k.W)) this.tryJump();
    const onGround = this.player.body.blocked.down || this.player.body.touching.down;
    if ((k.DOWN.isDown || k.S.isDown) && !onGround && this.player.body.velocity.y < FAST_FALL_V) {
      this.player.setVelocityY(FAST_FALL_V);
    }
    this.player.x = PLAYER_X;
    this.player.setVelocityX(0);

    // Animación
    if (!onGround) this.player.setTexture('chasquiJ');
    else {
      const f = Math.floor(time / 110) % 2;
      this.player.setTexture(`chasqui${f}`);
    }
    if (time < this.invulnerableUntil) this.player.setAlpha(Math.floor(time / 90) % 2 ? 0.3 : 1);
    else this.player.setAlpha(1);

    // Parallax
    this.far.tilePositionX += dx * 0.08;
    this.near.tilePositionX += dx * 0.25;
    this.groundTile.tilePositionX += dx;

    this.distance += dx / 10;
    this.spawnByDistance();

    this.obstacles.getChildren().forEach((o) => {
      o.x -= dx * (o.getData('kind') === 'condor' ? 1.15 : 1);
      if (o.getData('kind') === 'condor') o.setTexture(Math.floor(time / 160) % 2 ? 'condor0' : 'condor1');
      if (o.x < -80) o.destroy();
    });
    this.quipus.getChildren().forEach((q) => { q.x -= dx; if (q.x < -40) q.destroy(); });
    this.gates.forEach((g) => {
      g.container.x -= dx;
      if (!g.resolved && g.container.x <= PLAYER_X) this.resolveGate(g);
    });
    this.gates = this.gates.filter((g) => {
      if (g.container.x < -120) { g.container.destroy(); return false; }
      return true;
    });

    this.updateHud();
    if (this.distance >= this.level.length && this.gates.every((g) => g.resolved)) this.completeLevel();
  }

  /* ---------- Generación ---------- */
  spawnByDistance() {
    const d = this.distance;
    const remaining = this.level.length - d;

    if (d >= this.nextGateAt && remaining > 140) {
      this.spawnGate();
      this.nextGateAt = d + this.level.gateEvery * rand(0.9, 1.1);
    }
    if (d >= this.nextObstacleAt && remaining > 40) {
      const crossAt = d + (1000 - PLAYER_X) / 10;
      const nearGate = this.gateCrossings.some((c) => crossAt > c - 45 && crossAt < c + 30);
      if (!nearGate) this.spawnObstacle();
      this.nextObstacleAt = d + rand(this.level.obstacleGap[0], this.level.obstacleGap[1]);
    }
    if (d >= this.nextQuipuAt && remaining > 20) {
      const y = Math.random() < 0.6 ? GROUND_Y - 30 : GROUND_Y - 130;
      const q = this.quipus.create(1000, y, 'quipu').setDepth(8);
      this.tweens.add({ targets: q, angle: { from: -8, to: 8 }, duration: 400, yoyo: true, repeat: -1 });
      this.nextQuipuAt = d + rand(14, 26);
    }
  }

  spawnObstacle() {
    const isCondor = Math.random() < this.level.condorChance;
    if (isCondor) {
      const y = Math.random() < 0.75 ? 392 : 300;
      const c = this.obstacles.create(1000, y, 'condor0').setDepth(9);
      c.body.setSize(44, 16).setOffset(6, 6);
      c.setData('kind', 'condor');
    } else {
      const r = this.obstacles.create(1000, GROUND_Y - 18, 'roca').setDepth(9);
      r.body.setSize(30, 24).setOffset(7, 11);
      r.setData('kind', 'roca');
    }
  }

  nextQuestion() {
    let list = this.registry.get('questions');
    let idx = this.registry.get('qIndex');
    if (idx >= list.length) { list = shuffle(QUESTIONS); idx = 0; this.registry.set('questions', list); }
    this.registry.set('qIndex', idx + 1);
    return list[idx];
  }

  spawnGate() {
    const question = this.nextQuestion();
    const answers = shuffle(question.a.map((text, i) => ({ text, correct: i === 0 })));
    const container = this.add.container(1150, 0).setDepth(7);
    const g = this.add.graphics();
    // Puerta trapezoidal inca: dos pilares de piedra y dintel
    g.fillStyle(0x6e5f50);
    g.fillPoints([{ x: -78, y: GROUND_Y }, { x: -70, y: 170 }, { x: -58, y: 170 }, { x: -60, y: GROUND_Y }], true);
    g.fillPoints([{ x: 78, y: GROUND_Y }, { x: 70, y: 170 }, { x: 58, y: 170 }, { x: 60, y: GROUND_Y }], true);
    g.fillRect(-80, 160, 160, 14);
    g.lineStyle(2, 0x4a3f35); g.strokeRect(-80, 160, 160, 14);
    container.add(g);

    const laneColors = [0x2a9d8f, COLORS.inti, COLORS.terracota];
    const parts = LANES.map((lane, i) => {
      const bg = this.add.rectangle(0, (lane.top + lane.bottom) / 2, 116, lane.bottom - lane.top, laneColors[i], 0.88)
        .setStrokeStyle(2, 0xffffff, 0.8);
      const tag = this.add.text(0, lane.top + 4, lane.label, TEXT(11, '#ffffff')).setOrigin(0.5, 0);
      const txt = this.add.text(0, (lane.top + lane.bottom) / 2 + 6, answers[i].text, TEXT(15, '#ffffff', { align: 'center', wordWrap: { width: 108 } })).setOrigin(0.5);
      container.add([bg, tag, txt]);
      return { bg, txt };
    });

    this.qPanel.setVisible(true);
    this.qText.setText(question.q);
    const gate = { container, answers, parts, question, resolved: false };
    this.gates.push(gate);
    this.gateCrossings.push(this.distance + (1150 - PLAYER_X) / 10);
  }

  resolveGate(gate) {
    gate.resolved = true;
    const cy = this.player.y;
    const lane = cy < LANE_HIGH_MAX_Y ? 0 : (cy < LANE_MID_MAX_Y ? 1 : 2);
    const chosen = gate.answers[lane];
    const correctIdx = gate.answers.findIndex((a) => a.correct);
    this.stats.asked++;
    gate.parts[correctIdx].bg.setFillStyle(0x2ecc71, 1);
    if (chosen.correct) {
      this.stats.correct++;
      this.score += 100;
      this.sfx.correct();
      this.flashToast('¡Correcto! +100', '#7CFC9A');
    } else {
      gate.parts[lane].bg.setFillStyle(0xe63946, 1);
      this.sfx.wrong();
      this.flashToast(`Era: ${gate.answers[correctIdx].text}`, '#ff9aa2');
      this.loseLife(false);
    }
    this.time.delayedCall(900, () => {
      if (this.gates.every((g) => g.resolved)) {
        this.qPanel.setVisible(false);
        this.qText.setText('');
      }
    });
  }

  /* ---------- Colisiones ---------- */
  hitObstacle(o) {
    if (this.time.now < this.invulnerableUntil || o.getData('hit')) return;
    o.setData('hit', true);
    this.sfx.hit();
    this.cameras.main.shake(180, 0.01);
    this.loseLife(true);
  }

  collectQuipu(q) {
    q.destroy();
    this.stats.quipus++;
    this.score += 10;
    this.sfx.quipu();
  }

  loseLife(fromHit) {
    this.lives--;
    this.invulnerableUntil = this.time.now + 1500;
    if (fromHit) this.player.setVelocityY(-300);
    this.updateHud();
    if (this.lives <= 0) this.gameOver();
  }

  /* ---------- Fin de nivel / juego ---------- */
  completeLevel() {
    this.finished = true;
    const bonus = this.lives * 200;
    this.score += bonus;
    this.sfx.win();
    const last = this.levelIndex === LEVELS.length - 1;
    const box = this.add.rectangle(W / 2, 250, 620, 140, COLORS.noche, 0.85).setStrokeStyle(2, COLORS.inti).setDepth(80);
    this.add.text(W / 2, 220, last ? '¡Llegaste a Quitu!' : '¡Tambo alcanzado!', TEXT(32, '#f2b134')).setOrigin(0.5).setDepth(81);
    this.add.text(W / 2, 270, `Bono por vidas: +${bonus}`, TEXT(20)).setOrigin(0.5).setDepth(81);
    this.physics.pause();
    this.time.delayedCall(2200, () => {
      box.destroy();
      if (last) this.scene.start('End', { win: true, score: this.score, stats: this.stats });
      else this.scene.start('Game', { level: this.levelIndex + 1, score: this.score, lives: this.lives, stats: this.stats });
    });
  }

  gameOver() {
    this.finished = true;
    this.physics.pause();
    this.player.setTint(0xff6b6b);
    this.time.delayedCall(900, () => this.scene.start('End', { win: false, score: this.score, stats: this.stats, level: this.levelIndex }));
  }
}

class PauseScene extends Phaser.Scene {
  constructor() { super('Pause'); }
  create() {
    this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.55);
    this.add.text(W / 2, H / 2 - 40, 'PAUSA', TEXT(48, '#f2b134')).setOrigin(0.5);
    this.add.text(W / 2, H / 2 + 20, 'P / ESC / toque: continuar     M: música     Q: menú principal', TEXT(18)).setOrigin(0.5);
    const resume = () => { this.scene.resume('Game'); this.scene.stop(); };
    this.input.keyboard.once('keydown-P', resume);
    this.input.keyboard.once('keydown-ESC', resume);
    this.input.once('pointerdown', resume);
    this.input.keyboard.on('keydown-M', () => this.registry.set('music', !this.registry.get('music')));
    this.input.keyboard.once('keydown-Q', () => { this.scene.stop('Game'); this.scene.start('Menu'); });
  }
}

class EndScene extends Phaser.Scene {
  constructor() { super('End'); }
  create(data) {
    const lvl = LEVELS[data.win ? 2 : (data.level || 0)];
    drawSky(this, lvl);
    this.add.tileSprite(0, H - 250, W, 260, `near${data.win ? 2 : (data.level || 0)}`).setOrigin(0);
    this.add.tileSprite(0, GROUND_Y, W, 60, 'ground').setOrigin(0);
    const best = Math.max(storage.get('chasqui_best', 0), data.score);
    storage.set('chasqui_best', best);

    this.add.rectangle(W / 2, 230, 660, 300, COLORS.noche, 0.82).setStrokeStyle(3, data.win ? COLORS.inti : COLORS.terracota);
    this.add.text(W / 2, 115, data.win ? '¡MENSAJE ENTREGADO!' : 'EL MENSAJE SE PERDIÓ', TEXT(40, data.win ? '#f2b134' : '#ff9aa2')).setOrigin(0.5);
    this.add.text(W / 2, 165, data.win ? 'El quipu llegó a Quitu. El Qhapaq Ñan sigue vivo.' : 'Los caminos del Inca esperan otro intento.', TEXT(18, '#f4e9d8')).setOrigin(0.5);
    const s = data.stats;
    const pct = s.asked ? Math.round((s.correct / s.asked) * 100) : 0;
    this.add.text(W / 2, 235, `Puntaje: ${data.score}     Mejor: ${best}\nRespuestas correctas: ${s.correct}/${s.asked} (${pct}%)     Quipus: ${s.quipus}`, TEXT(20, '#ffffff', { align: 'center', lineSpacing: 10 })).setOrigin(0.5);
    const again = this.add.text(W / 2, 330, 'ESPACIO / toque: jugar otra vez', TEXT(22, '#f2b134')).setOrigin(0.5);
    this.tweens.add({ targets: again, alpha: 0.35, duration: 650, yoyo: true, repeat: -1 });

    const sfx = new Sfx(this);
    if (data.win) sfx.win();
    const restart = () => this.scene.start('Menu');
    this.time.delayedCall(500, () => {
      this.input.keyboard.once('keydown-SPACE', restart);
      this.input.keyboard.once('keydown-ENTER', restart);
      this.input.once('pointerdown', restart);
    });
  }
}

/* ---------------- Arranque ---------------- */

window.CHASQUI = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: W,
  height: H,
  backgroundColor: '#1e2a3a',
  pixelArt: false,
  physics: { default: 'arcade', arcade: { gravity: { y: GRAVITY }, debug: false } },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [BootScene, MenuScene, GameScene, PauseScene, EndScene],
});
