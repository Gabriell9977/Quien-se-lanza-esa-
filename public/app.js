const STORAGE_KEYS = {
  session: 'qle_session_v1',
  introSeen: 'qle_vzla_intro_seen_v1',
  tutorialSkip: 'qle_tutorial_skip_v1',
  soundEnabled: 'qle_sound_enabled_v1',
  musicEnabled: 'qle_music_enabled_v1',
  region: 'qle_region_v1',
  cookieNotice: 'qle_cookie_notice_ok'
};

const GUEST_NAMES = ['El Chamo', 'La Gocha', 'El Maracucho', 'La Catira', 'El Pana', 'La Dura', 'El Tigre', 'La Reina'];

const VERDICT_POOLS = {
  none: [
    '😶 ¡Cri, cri! Se quedaron dormidos todos.',
    '🫣 ¿Y el voto pa\' cuándo? Mesa muda.',
    '🕊️ ¡Nadie se atrevió a señalar! Puro miedo.',
    '😴 Ni un alma votó en esta ronda.',
    '🤐 Pacto de silencio en la mesa: 0 votos.',
    '👻 Hasta los fantasmas pasaron esta carta.',
    '🧊 Congelada la votación, ni un chisme salió.'
  ],
  landslide: [
    '🔥 ¡Unanimidad absoluta, {name}! Ni tu mamá te defendió.',
    '🌊 ¡Palo de agua, {name}! Te señalaron hasta los que no estaban mirando.',
    '🎯 ¡Te lanzaron al ruedo sin paracaídas, {name}!',
    '⚖️ ¡Frito quedaste, {name}! Cero dudas en esa mesa.',
    '🚨 ¡Ni el VAR te salva de esta, {name}!',
    '📢 ¡Todo el mundo de acuerdo! Eras tú sí o sí, {name}.',
    '💀 ¡Te pasaron por encima como aplanadora, {name}!',
    '🧨 ¡Caza de brujas en vivo contra {name}!',
    '👑 ¡Coronado por aclamación popular, {name}!',
    '📉 ¡Tu reputación acaba de caer en picada, {name}!'
  ],
  close: [
    '😅 ¡De vainita no te salvas, {name}!',
    '🤏 ¡Por un pelito te llevas la corona, {name}!',
    '⚡ ¡Casi hay empate, pero caíste tú, {name}!',
    '😬 ¡Sudando frío estabas, {name}, y aun así te tocó!',
    '🎲 ¡Votación cardíaca y salió premiado {name}!',
    '🧲 ¡Por un voto de diferencia te jalaron pa\'l baile, {name}!',
    '⏱️ ¡En el último segundo se volteó la tortilla para {name}!'
  ],
  single: [
    '🔥 ¡Te rayaste, {name}!',
    '🐓 ¡Agua pa\' ese gallo, {name}!',
    '👀 ¡Te pillaron con las manos en la masa, {name}!',
    '🎭 ¡No te hagas el loco, {name}, que fuiste tú!',
    '🏆 ¡Te tocó asumir, {name}! La mesa habló.',
    '📣 ¡Puro cuento, pero te votaron, {name}!',
    '🥊 ¡Ganaste por nocaut técnico, {name}!',
    '🍿 ¡Salió premiado {name} en esta ronda!',
    '🚀 ¡Directo al salón de la fama criolla, {name}!',
    '🫣 ¡A confesión de parte, {name}, todos te conocen!',
    '📌 ¡Te clavaron el alfiler derechito, {name}!',
    '🎤 ¡El micrófono de la vergüenza es tuyo, {name}!'
  ],
  heavyMock: [
    '🫏 ¡Te quemaron en cadena nacional, {name}!',
    '😂 ¡Burro amarrado y con leña, {name}!',
    '🔥 ¡Te dejaron sin defensa en plena sala, {name}!',
    '💀 ¡Hasta el perro de la casa votó por {name}!',
    '🎪 ¡Tremendo show montaron con {name}!'
  ],
  selfVote: [
    '🪞 ¡Te entregaste solo, {name}! Ni falta hacía que te acusaran.',
    '🙋 ¡Al menos tienes conciencia propia, {name}!'
  ],
  tie: [
    '⚡ ¡Se prendió el peo! Empate en la mesa.',
    '🤝 ¡Empate técnico! Aquí nadie es santo.',
    '⚖️ ¡Mitad y mitad! Se repartieron la rayada.',
    '🔥 ¡Tablas en el marcador! Igualitos de rayados.',
    '👀 ¡Ni pa\' ti ni pa\' mí! Empate criollo.',
    '🎭 ¡Dos pa\' la misma! No se decidieron por uno solo.',
    '💣 ¡Empate explosivo! Nadie se quiso quedar por fuera.',
    '🌀 ¡Votación dividida al milímetro! Se prendió el debate.'
  ],
  multiTie: [
    '🌪️ ¡Sálvese quien pueda! Empate múltiple en la mesa.',
    '🍻 ¡Ronda pa\' todos! Nadie se salvó del empate.'
  ]
};

const REGION_QUIPS = {
  general: { heavy: ['¡JAJAJA! ¡Burro rayado!', '¡Iii-aaa! ¡Te quemaron en vivo!', '¡Puro chisme pero es verdad!'], suffix: '' },
  ccs: { heavy: ['¡Qué molleja, mi pana!', '¡Te dejaron en el piso en Sabana Grande!', '¡Puro cuento pero te rayaron!'], suffix: ' · Modo Caracas' },
  mcbo: { heavy: ['¡Vergación, te quemaron!', '¡Qué vaina tan cómico, chamo!', '¡Ni el Puente te salva!'], suffix: ' · Modo Maracaibo' },
  andes: { heavy: ['¡Chévere, pero te tocó!', '¡Qué locura, compadre!', '¡De páramo a candela!'], suffix: ' · Modo Andes' },
  oriente: { heavy: ['¡Epa, te agarraron frío!', '¡Sabroso chisme, primo!', '¡Directo a la playa quemado!'], suffix: ' · Modo Oriente' }
};

const TUTORIAL_STEPS = [
  {
    title: '1. ¿De qué se trata?',
    body: 'En cada ronda aparece una carta criolla y todos votan en secreto por quién encaja mejor. También pueden meter cartas anónimas en la sala.'
  },
  {
    title: '2. Votos y comodines',
    body: 'Tienes 30 segundos para votar (si se acaba el tiempo, el servidor vota por ti). Usa ⚡ x2 para duplicar tu voto o 🛡️ Escudo para amortiguar si te rayan.'
  },
  {
    title: '3. Chisme, podio y tarjetas',
    body: 'Al cerrar la ronda se revela quién señaló a quién, se suman puntos al podio y puedes descargar una tarjeta lista para Estados o Stories.'
  }
];

const INTRO_QUIPS = [
  'Calentando el budare y armando el chisme…',
  'Verificando si alguien trajo efectivo o puro Pago Móvil…',
  'Afilando los tequeños para rayar al grupo…',
  '¡Listo, mi pana! Ya se prendió esta vaina.'
];

const LEGAL_DOCS = {
  terms: {
    title: 'Términos y Condiciones',
    sections: [
      {
        heading: '1. Titularidad y naturaleza del servicio',
        body: '¿Quién se lanza esa? es una aplicación web recreativa y gratuita desarrollada por Gabriel Marte para Sadbox Agency.'
      },
      {
        heading: '2. Edad recomendada',
        body: 'Las categorías Rumba / Curda y Sin Filtro contienen humor adulto y situaciones de fiesta, por lo que se recomiendan para mayores de 18 años.'
      },
      {
        heading: '3. Contenido generado por los usuarios',
        body: 'Cada participante es el único responsable de los apodos y las cartas anónimas que introduce en su sala. La plataforma no modera previamente ni se responsabiliza por textos creados por los jugadores dentro de mesas privadas.'
      },
      {
        heading: '4. Exención de responsabilidad y marcas',
        body: 'El servicio se ofrece tal cual ("as is"), sin garantía de disponibilidad continua o ininterrumpida. Las marcas, nombres comerciales o referencias culturales mencionadas con fines humorísticos (como TikTok, WhatsApp, Instagram, Google Maps, Pago Móvil, entre otras) pertenecen a sus respectivos propietarios.'
      },
      {
        heading: '5. Reportes y contacto',
        body: 'Para reportar uso indebido o realizar consultas sobre estos términos, puedes escribir a gabrielmarte.750.12@gmail.com.'
      }
    ]
  },
  privacy: {
    title: 'Política de Privacidad',
    sections: [
      {
        heading: '1. Responsable del tratamiento',
        body: 'Esta aplicación es operada por Gabriel Marte (Sadbox Agency). Contacto directo: gabrielmarte.750.12@gmail.com.'
      },
      {
        heading: '2. Datos mínimos de sesión',
        body: 'Únicamente procesamos el apodo, la ficha seleccionada y un identificador temporal de sesión para sincronizar la sala en tiempo real. No solicitamos correo electrónico, teléfono ni contraseña.'
      },
      {
        heading: '3. Retención y terceros',
        body: 'Los datos de partida (apodos, cartas personalizadas, votos y puntajes) permanecen en memoria solo mientras la sala está activa y se descartan al cerrarse o expirar por inactividad. No vendemos ni cedemos datos a terceros.'
      },
      {
        heading: '4. Derechos de privacidad',
        body: 'Si deseas realizar alguna solicitud o consulta sobre privacidad, puedes escribirnos a gabrielmarte.750.12@gmail.com.'
      }
    ]
  },
  cookies: {
    title: 'Política de Cookies y Almacenamiento',
    sections: [
      {
        heading: '1. Almacenamiento técnico esencial',
        body: 'Utilizamos almacenamiento local del navegador (sessionStorage y localStorage) exclusivamente para reconexión temporal a tu sala, preferencias de audio/música, toque regional y registro de aceptación de este aviso.'
      },
      {
        heading: '2. Sin rastreo publicitario',
        body: 'La comunicación en vivo se realiza mediante WebSockets (Socket.io) sin instalar cookies de seguimiento comercial ni publicidad de terceros.'
      }
    ]
  }
};

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

class StorageAdapter {
  readJson(key) {
    try {
      const raw = sessionStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  writeJson(key, value) {
    try {
      sessionStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }

  removeSession(key) {
    try {
      sessionStorage.removeItem(key);
    } catch {}
  }

  readFlag(key, useSession = false) {
    try {
      return (useSession ? sessionStorage : localStorage).getItem(key);
    } catch {
      return null;
    }
  }

  writeFlag(key, value, useSession = false) {
    try {
      (useSession ? sessionStorage : localStorage).setItem(key, value);
    } catch {}
  }
}

class PhraseSelector {
  constructor(pools) {
    this.pools = pools;
    this.lastByContext = {};
  }

  pick(contextKey, name = '') {
    const pool = this.pools[contextKey] || this.pools.single;
    const lastUsed = this.lastByContext[contextKey];
    const candidates = pool.length > 1 ? pool.filter((item) => item !== lastUsed) : pool;
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    this.lastByContext[contextKey] = chosen;
    return chosen.replace(/\{name\}/g, String(name || ''));
  }
}

class AudioController {
  constructor(storage) {
    this.storage = storage;
    this.soundEnabled = storage.readFlag(STORAGE_KEYS.soundEnabled) !== '0';
    this.musicEnabled = storage.readFlag(STORAGE_KEYS.musicEnabled) !== '0';
    this.ctx = null;
    this.timerId = null;
    this.watchdogId = null;
    this.step = 0;
    this.bars = [
      [293.66, 369.99, 440.0],
      [293.66, 369.99, 587.33],
      [220.0, 277.18, 329.63],
      [220.0, 329.63, 440.0],
      [196.0, 246.94, 293.66],
      [293.66, 369.99, 440.0]
    ];
    this.bass = [146.83, 146.83, 110.0, 110.0, 98.0, 146.83];
  }

  ensureContext() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx || this.ctx.state === 'closed') this.ctx = new AudioCtx();
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  tone(freq, duration = 0.14, type = 'triangle', delay = 0, gainPeak = 0.12) {
    if (!this.soundEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playVote() { this.tone(587, 0.11, 'sine', 0, 0.1); }
  playReact() { this.tone(780, 0.08, 'sine', 0, 0.07); }
  playVerdict() {
    this.tone(440, 0.12, 'triangle', 0, 0.12);
    this.tone(554, 0.12, 'triangle', 0.11, 0.12);
    this.tone(659, 0.24, 'triangle', 0.22, 0.14);
  }

  playBeat() {
    if (!this.musicEnabled || document.hidden) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state === 'suspended') return;

    const now = ctx.currentTime;
    const barIdx = Math.floor(this.step / 6) % this.bars.length;
    const beatInBar = this.step % 6;
    const chord = this.bars[barIdx];
    const root = this.bass[barIdx];

    if (beatInBar === 0 || beatInBar === 3) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(beatInBar === 0 ? root : root * 1.5, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.055, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.26);
    }

    const noteFreq = chord[beatInBar % chord.length];
    const strum = ctx.createOscillator();
    const strumGain = ctx.createGain();
    strum.type = 'sine';
    strum.frequency.setValueAtTime(noteFreq, now);
    strumGain.gain.setValueAtTime(0.001, now);
    strumGain.gain.exponentialRampToValueAtTime(beatInBar % 2 === 0 ? 0.026 : 0.015, now + 0.01);
    strumGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    strum.connect(strumGain);
    strumGain.connect(ctx.destination);
    strum.start(now);
    strum.stop(now + 0.16);

    const bufferSize = Math.floor(ctx.sampleRate * 0.035);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) data[i] = Math.random() * 2 - 1;

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 5500;

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(beatInBar === 2 || beatInBar === 5 ? 0.022 : 0.009, now);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);

    this.step = (this.step + 1) % 60000;
  }

  startMusic() {
    if (!this.musicEnabled || document.hidden) return;
    this.ensureContext();
    if (!this.timerId) {
      this.playBeat();
      this.timerId = setInterval(() => this.playBeat(), 210);
    }
    if (!this.watchdogId) {
      this.watchdogId = setInterval(() => {
        if (!this.musicEnabled || document.hidden) return;
        if (this.ctx?.state === 'suspended') this.ctx.resume().catch(() => {});
        if (!this.timerId) this.timerId = setInterval(() => this.playBeat(), 210);
      }, 2500);
    }
  }

  stopMusic() {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  toggleMusic() {
    this.musicEnabled = !this.musicEnabled;
    this.storage.writeFlag(STORAGE_KEYS.musicEnabled, this.musicEnabled ? '1' : '0');
    if (this.musicEnabled) this.startMusic();
    else this.stopMusic();
    return this.musicEnabled;
  }

  toggleSound() {
    this.soundEnabled = !this.soundEnabled;
    this.storage.writeFlag(STORAGE_KEYS.soundEnabled, this.soundEnabled ? '1' : '0');
    return this.soundEnabled;
  }
}

class ShareCardExporter {
  truncateToWidth(ctx, text, maxWidth) {
    const clean = String(text || '').trim();
    if (ctx.measureText(clean).width <= maxWidth) return clean;
    let cut = clean;
    while (cut.length > 1 && ctx.measureText(`${cut}…`).width > maxWidth) {
      cut = cut.slice(0, -1).trimEnd();
    }
    return `${cut}…`;
  }

  wrapText(ctx, text, maxWidth, maxLines) {
    const words = String(text || '').trim().split(/\s+/).filter(Boolean);
    if (!words.length) return [];

    const lines = [];
    let current = '';

    for (let i = 0; i < words.length; i += 1) {
      const word = words[i];
      const testLine = current ? `${current} ${word}` : word;
      if (ctx.measureText(testLine).width <= maxWidth) {
        current = testLine;
        continue;
      }

      if (current) {
        lines.push(current);
        current = '';
        if (lines.length === maxLines) {
          lines[maxLines - 1] = this.truncateToWidth(ctx, `${lines[maxLines - 1]} ${words.slice(i).join(' ')}`, maxWidth);
          return lines;
        }
      }

      if (ctx.measureText(word).width > maxWidth) {
        lines.push(this.truncateToWidth(ctx, word, maxWidth));
        if (lines.length === maxLines) return lines;
      } else {
        current = word;
      }
    }

    if (current) {
      if (lines.length < maxLines) lines.push(current);
      else lines[maxLines - 1] = this.truncateToWidth(ctx, `${lines[maxLines - 1]} ${current}`, maxWidth);
    }

    return lines;
  }

  drawBlock(ctx, text, x, y, maxWidth, maxLines, spec, lineMultiplier = 1.3) {
    let lines = [];
    let usedSize = spec.sizes[spec.sizes.length - 1];

    for (const size of spec.sizes) {
      ctx.font = spec.build(size);
      const candidate = this.wrapText(ctx, text, maxWidth, maxLines);
      const fitsAll = candidate.length < maxLines || !candidate[candidate.length - 1]?.endsWith('…');
      lines = candidate;
      usedSize = size;
      if (fitsAll) break;
    }

    ctx.font = spec.build(usedSize);
    const step = Math.round(usedSize * lineMultiplier);
    lines.forEach((line, idx) => ctx.fillText(line, x, y + idx * step));
    return y + lines.length * step;
  }

  download(mode, room) {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext('2d');
    ctx.textBaseline = 'top';

    const cardX = 56;
    const cardY = 84;
    const cardW = 968;
    const cardH = 1182;
    const padX = 52;
    const contentX = cardX + padX;
    const contentW = cardW - padX * 2;
    const footerLineY = cardY + cardH - 96;
    const bottomLimit = footerLineY - 24;

    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, '#f5b700');
    grad.addColorStop(0.5, '#1d4ed8');
    grad.addColorStop(1, '#e63946');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = 'rgba(12, 16, 29, 0.9)';
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 42);
    ctx.fill();

    ctx.strokeStyle = 'rgba(245, 183, 0, 0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 42);
    ctx.stroke();

    ctx.fillStyle = '#f5b700';
    ctx.font = '800 30px "Bricolage Grotesque", sans-serif';
    ctx.fillText(this.truncateToWidth(ctx, '¿QUIÉN SE LANZA ESA?', contentW), contentX, cardY + 46);

    ctx.fillStyle = '#ffffff';
    const heading = mode === 'podium' ? 'PODIO DE LA NOCHE 🏆' : 'VEREDICTO DE LA MESA 🔥';
    let cursorY = this.drawBlock(
      ctx,
      heading,
      contentX,
      cardY + 94,
      contentW,
      2,
      { sizes: [56, 46], build: (s) => `800 ${s}px "Bricolage Grotesque", sans-serif` },
      1.22
    );

    cursorY += 18;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fillRect(contentX, cursorY, contentW, 3);
    cursorY += 28;

    if (mode === 'podium') {
      const sorted = [...(room?.players || [])].sort((a, b) => b.score - a.score);
      const medals = ['🥇', '🥈', '🥉'];

      if (sorted.length) {
        ctx.fillStyle = '#f5b700';
        cursorY = this.drawBlock(
          ctx,
          `Rey/Reina del chisme: ${sorted[0].avatar?.emoji || ''} ${sorted[0].name} (${sorted[0].score} pts)`,
          contentX,
          cursorY,
          contentW,
          2,
          { sizes: [36, 30], build: (s) => `800 ${s}px "Plus Jakarta Sans", sans-serif` },
          1.28
        );
        cursorY += 22;
      }

      const rowH = 86;
      const rowGap = 16;
      for (let i = 0; i < sorted.length; i += 1) {
        const remaining = sorted.length - i;
        const needsMoreNote = remaining > 1 && cursorY + rowH + 44 > bottomLimit;
        if (cursorY + rowH > bottomLimit || needsMoreNote) {
          ctx.fillStyle = '#94a3b8';
          ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
          ctx.fillText(`+${remaining} jugadores más en la mesa`, contentX, cursorY + 8);
          break;
        }

        const p = sorted[i];
        ctx.fillStyle = i === 0 ? 'rgba(245, 183, 0, 0.16)' : 'rgba(255, 255, 255, 0.06)';
        ctx.beginPath();
        ctx.roundRect(contentX, cursorY, contentW, rowH, 20);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.font = '700 32px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(this.truncateToWidth(ctx, `${medals[i] || `#${i + 1}`} ${p.avatar?.emoji || '🫓'} ${p.name}`, contentW - 210), contentX + 24, cursorY + 25);

        ctx.fillStyle = '#f5b700';
        ctx.font = '800 32px "Plus Jakarta Sans", sans-serif';
        const scoreText = `${p.score} pts`;
        ctx.fillText(scoreText, contentX + contentW - 24 - ctx.measureText(scoreText).width, cursorY + 25);
        cursorY += rowH + rowGap;
      }
    } else {
      const questionText = room?.currentQuestion?.text || 'Carta criolla';
      ctx.fillStyle = '#f1f5f9';
      cursorY = this.drawBlock(
        ctx,
        `“${questionText}”`,
        contentX,
        cursorY,
        contentW,
        4,
        { sizes: [38, 32, 28], build: (s) => `700 ${s}px "Plus Jakarta Sans", sans-serif` },
        1.3
      );

      cursorY += 24;
      const res = room?.lastResults;
      let verdictSummary = 'Ronda completada en la mesa.';
      if (res) {
        if (!res.winners?.length || res.maxVotes === 0) {
          verdictSummary = 'Nadie se atrevió a señalar en esta ronda.';
        } else if (res.winners.length === 1) {
          const w = res.winners[0];
          verdictSummary = `Señalado: ${w.avatar?.emoji || '🔥'} ${w.name} (${w.votes} ${w.votes === 1 ? 'voto' : 'votos'})`;
        } else {
          const names = res.winners.map((w) => `${w.avatar?.emoji || ''} ${w.name}`).join(', ');
          verdictSummary = `Empate (${res.maxVotes} votos): ${names}`;
        }
      }

      const verdictLines = this.wrapText(ctx, verdictSummary, contentW - 56, 3);
      const boxH = Math.min(200, Math.max(108, verdictLines.length * 46 + 44));
      if (cursorY + boxH <= bottomLimit) {
        ctx.fillStyle = 'rgba(245, 183, 0, 0.14)';
        ctx.beginPath();
        ctx.roundRect(contentX, cursorY, contentW, boxH, 24);
        ctx.fill();

        ctx.fillStyle = '#f5b700';
        cursorY = this.drawBlock(
          ctx,
          verdictSummary,
          contentX + 28,
          cursorY + 24,
          contentW - 56,
          3,
          { sizes: [34, 29], build: (s) => `800 ${s}px "Plus Jakarta Sans", sans-serif` },
          1.28
        ) + 28;
      }

      const votes = res?.voteDetails || [];
      if (cursorY + 64 <= bottomLimit) {
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '800 28px "Bricolage Grotesque", sans-serif';
        ctx.fillText('QUIÉN VOTÓ POR QUIÉN', contentX, cursorY);
        cursorY += 44;

        if (!votes.length) {
          ctx.fillStyle = '#94a3b8';
          ctx.font = '600 27px "Plus Jakarta Sans", sans-serif';
          ctx.fillText('No hubo votos registrados en esta ronda.', contentX, cursorY);
        } else {
          const itemH = 56;
          const itemGap = 12;
          for (let i = 0; i < votes.length; i += 1) {
            const remaining = votes.length - i;
            const needsMore = remaining > 1 && cursorY + itemH + 40 > bottomLimit;
            if (cursorY + itemH > bottomLimit || needsMore) {
              ctx.fillStyle = '#94a3b8';
              ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
              ctx.fillText(`+${remaining} votos más en la ronda`, contentX, cursorY + 6);
              break;
            }

            const v = votes[i];
            const x2Tag = v.weight === 2 ? ' ⚡x2' : '';
            const autoTag = v.autoVoted ? ' 💤auto' : '';
            const line = `${v.voterAvatar?.emoji || ''} ${v.voterName} → ${v.targetAvatar?.emoji || ''} ${v.targetName}${x2Tag}${autoTag}`;

            ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
            ctx.beginPath();
            ctx.roundRect(contentX, cursorY, contentW, itemH, 14);
            ctx.fill();

            ctx.fillStyle = '#f8fafc';
            ctx.font = '600 27px "Plus Jakarta Sans", sans-serif';
            ctx.fillText(this.truncateToWidth(ctx, line, contentW - 36), contentX + 18, cursorY + 14);
            cursorY += itemH + itemGap;
          }
        }
      }
    }

    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fillRect(contentX, footerLineY, contentW, 2);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('¿Quién se lanza esa? · Sandbox Agency', contentX, footerLineY + 24);

    const link = document.createElement('a');
    link.download = `quien-se-lanza-${mode}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }
}

class TutorialController {
  constructor(storage, steps) {
    this.storage = storage;
    this.steps = steps;
    this.stepIndex = 0;
    this.modal = document.getElementById('tutorial-modal');
    this.promptView = document.getElementById('tutorial-prompt-view');
    this.stepsView = document.getElementById('tutorial-steps-view');
    this.stepContent = document.getElementById('tutorial-step-content');
    this.dots = document.getElementById('tutorial-dots');
    this.dontShow = document.getElementById('tutorial-dont-show');
    this.btnOpenSteps = document.getElementById('btn-open-tutorial-steps');
    this.btnSkip = document.getElementById('btn-skip-tutorial');
    this.btnClose = document.getElementById('btn-close-tutorial');
    this.btnPrev = document.getElementById('btn-prev-tutorial');
    this.btnNext = document.getElementById('btn-next-tutorial');
    this.bindEvents();
  }

  bindEvents() {
    this.btnOpenSteps?.addEventListener('click', () => {
      this.promptView.classList.add('hidden');
      this.stepsView.classList.remove('hidden');
      this.renderStep();
    });
    this.btnSkip?.addEventListener('click', () => this.close());
    this.btnClose?.addEventListener('click', () => this.close());
    this.modal?.addEventListener('click', (e) => {
      if (e.target === this.modal) this.close();
    });
    this.btnPrev?.addEventListener('click', () => {
      if (this.stepIndex > 0) {
        this.stepIndex -= 1;
        this.renderStep();
      }
    });
    this.btnNext?.addEventListener('click', () => {
      if (this.stepIndex < this.steps.length - 1) {
        this.stepIndex += 1;
        this.renderStep();
      } else {
        this.close();
      }
    });
  }

  renderStep() {
    const step = this.steps[this.stepIndex] || this.steps[0];
    this.stepContent.replaceChildren(
      createEl('h4', '', step.title),
      createEl('p', '', step.body)
    );
    this.dots.replaceChildren(
      ...this.steps.map((_, idx) => createEl('span', `tutorial-dot ${idx === this.stepIndex ? 'active' : ''}`))
    );
    this.btnPrev.disabled = this.stepIndex === 0;
    this.btnNext.textContent = this.stepIndex === this.steps.length - 1 ? '¡Listo!' : 'Siguiente →';
  }

  open(startDirectlyInSteps = false) {
    this.stepIndex = 0;
    this.promptView.classList.toggle('hidden', startDirectlyInSteps);
    this.stepsView.classList.toggle('hidden', !startDirectlyInSteps);
    if (startDirectlyInSteps) this.renderStep();
    this.modal?.classList.remove('hidden');
  }

  maybeOfferAfterIntro() {
    if (this.storage.readFlag(STORAGE_KEYS.tutorialSkip) !== '1') this.open(false);
  }

  close() {
    if (this.dontShow?.checked) this.storage.writeFlag(STORAGE_KEYS.tutorialSkip, '1');
    this.modal?.classList.add('hidden');
  }
}

class IntroController {
  constructor(storage, onComplete) {
    this.storage = storage;
    this.onComplete = onComplete;
    this.root = document.getElementById('vzla-intro');
    this.quip = document.getElementById('intro-quip');
    this.meterFill = document.getElementById('intro-meter-fill');
    this.btnSkip = document.getElementById('btn-skip-intro');
    this.dismissed = false;
    this.timers = [];
    this.btnSkip?.addEventListener('click', () => this.dismiss());
  }

  dismiss() {
    if (this.dismissed) return;
    this.dismissed = true;
    this.storage.writeFlag(STORAGE_KEYS.introSeen, '1', true);
    this.timers.forEach((id) => clearTimeout(id));
    this.timers = [];

    if (!this.root) return this.onComplete();
    this.root.classList.add('is-leaving');
    setTimeout(() => {
      this.root.remove();
      this.onComplete();
    }, 500);
  }

  run() {
    const seen = this.storage.readFlag(STORAGE_KEYS.introSeen, true) === '1';
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!this.root || seen || reduced) {
      this.root?.remove();
      return this.onComplete();
    }

    requestAnimationFrame(() => {
      if (this.meterFill) this.meterFill.style.width = '35%';
    });
    this.timers.push(
      setTimeout(() => { if (this.quip) this.quip.textContent = INTRO_QUIPS[1]; if (this.meterFill) this.meterFill.style.width = '68%'; }, 850),
      setTimeout(() => { if (this.quip) this.quip.textContent = INTRO_QUIPS[2]; if (this.meterFill) this.meterFill.style.width = '92%'; }, 1750),
      setTimeout(() => { if (this.quip) this.quip.textContent = INTRO_QUIPS[3]; if (this.meterFill) this.meterFill.style.width = '100%'; }, 2450),
      setTimeout(() => this.dismiss(), 3050)
    );
  }
}

class GameApp {
  constructor() {
    this.socket = io({
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 600,
      reconnectionDelayMax: 3000
    });
    this.storage = new StorageAdapter();
    this.phrases = new PhraseSelector(VERDICT_POOLS);
    this.audio = new AudioController(this.storage);
    this.exporter = new ShareCardExporter();
    this.tutorial = new TutorialController(this.storage, TUTORIAL_STEPS);
    this.intro = new IntroController(this.storage, () => this.tutorial.maybeOfferAfterIntro());

    this.state = {
      playerId: null,
      sessionToken: null,
      selectedAvatar: null,
      selectedVoteId: null,
      region: this.storage.readFlag(STORAGE_KEYS.region) || 'general',
      customCards: [],
      powerups: { doubleUsed: false, doubleArmed: false, shieldUsed: false, shieldArmed: false },
      roundTimerSec: 30,
      roundTimerId: null,
      lastReactAt: 0,
      meta: { categories: {}, avatars: [] },
      room: null
    };

    this.screens = {
      home: document.getElementById('screen-home'),
      lobby: document.getElementById('screen-lobby'),
      voting: document.getElementById('screen-voting'),
      results: document.getElementById('screen-results'),
      podium: document.getElementById('screen-podium')
    };

    this.els = {
      btnOpenTutorial: document.getElementById('btn-open-tutorial'),
      btnToggleMusic: document.getElementById('btn-toggle-music'),
      btnToggleSound: document.getElementById('btn-toggle-sound'),
      reactionLayer: document.getElementById('reaction-layer'),
      topbarActions: document.getElementById('topbar-actions'),
      roomPillCode: document.getElementById('room-pill-code'),
      btnLeaveRoom: document.getElementById('btn-leave-room'),
      toast: document.getElementById('toast'),
      playerName: document.getElementById('player-name'),
      avatarPicker: document.getElementById('avatar-picker'),
      btnCreateRoom: document.getElementById('btn-create-room'),
      roomCodeInput: document.getElementById('room-code-input'),
      btnJoinRoom: document.getElementById('btn-join-room'),
      lobbyCode: document.getElementById('lobby-code'),
      btnCopyLink: document.getElementById('btn-copy-link'),
      lobbyPlayerCount: document.getElementById('lobby-player-count'),
      lobbyPlayers: document.getElementById('lobby-players'),
      regionSelector: document.getElementById('region-selector'),
      categorySelector: document.getElementById('category-selector'),
      roundsSelector: document.getElementById('rounds-selector'),
      customCardInput: document.getElementById('custom-card-input'),
      btnAddCustomCard: document.getElementById('btn-add-custom-card'),
      customCardsCount: document.getElementById('custom-cards-count'),
      lobbyHostControls: document.getElementById('lobby-host-controls'),
      lobbyGuestWait: document.getElementById('lobby-guest-wait'),
      btnStartGame: document.getElementById('btn-start-game'),
      votingRoundBadge: document.getElementById('voting-round-badge'),
      votingCategoryBadge: document.getElementById('voting-category-badge'),
      votingTimerBadge: document.getElementById('voting-timer-badge'),
      votingQuestionText: document.getElementById('voting-question-text'),
      voteProgressFill: document.getElementById('vote-progress-fill'),
      voteProgressLabel: document.getElementById('vote-progress-label'),
      votingPromptTitle: document.getElementById('voting-prompt-title'),
      btnPowerDouble: document.getElementById('btn-power-double'),
      btnPowerShield: document.getElementById('btn-power-shield'),
      votingPlayers: document.getElementById('voting-players'),
      votingHostControls: document.getElementById('voting-host-controls'),
      btnForceReveal: document.getElementById('btn-force-reveal'),
      resultsWinnerBox: document.getElementById('results-winner-box'),
      resultsQuestionRecap: document.getElementById('results-question-recap'),
      resultsBars: document.getElementById('results-bars'),
      resultsChisme: document.getElementById('results-chisme'),
      btnShareRoundCard: document.getElementById('btn-share-round-card'),
      resultsHostControls: document.getElementById('results-host-controls'),
      resultsGuestWait: document.getElementById('results-guest-wait'),
      btnNextRound: document.getElementById('btn-next-round'),
      podiumBadges: document.getElementById('podium-badges'),
      podiumList: document.getElementById('podium-list'),
      btnSharePodiumCard: document.getElementById('btn-share-podium-card'),
      podiumHostControls: document.getElementById('podium-host-controls'),
      podiumGuestWait: document.getElementById('podium-guest-wait'),
      btnPlayAgain: document.getElementById('btn-play-again'),
      legalModal: document.getElementById('legal-modal'),
      legalModalTitle: document.getElementById('legal-modal-title'),
      legalModalBody: document.getElementById('legal-modal-body'),
      btnCloseLegal: document.getElementById('btn-close-legal'),
      cookieBanner: document.getElementById('cookie-banner'),
      btnCookieAccept: document.getElementById('btn-cookie-accept')
    };

    this.toastTimer = null;
    this.bindEvents();
  }

  saveSession(patch) {
    const prev = this.storage.readJson(STORAGE_KEYS.session) || {};
    this.storage.writeJson(STORAGE_KEYS.session, { ...prev, ...patch });
  }

  clearSession() {
    this.storage.removeSession(STORAGE_KEYS.session);
  }

  isHost() {
    return Boolean(this.state.room && this.state.playerId && this.state.room.hostId === this.state.playerId);
  }

  showToast(msg) {
    this.els.toast.textContent = msg;
    this.els.toast.classList.remove('hidden');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.els.toast.classList.add('hidden'), 2800);
  }

  showScreen(name) {
    Object.entries(this.screens).forEach(([key, el]) => {
      el.classList.toggle('active', key === name);
    });
  }

  getEffectivePlayerName() {
    const raw = this.els.playerName.value.trim();
    if (raw) return raw;
    const pick = GUEST_NAMES[Math.floor(Math.random() * GUEST_NAMES.length)];
    this.els.playerName.value = pick;
    return pick;
  }

  syncAudioButtons() {
    if (this.els.btnToggleMusic) {
      this.els.btnToggleMusic.textContent = this.audio.musicEnabled ? '🎵' : '🔇';
      this.els.btnToggleMusic.classList.toggle('is-music-on', this.audio.musicEnabled);
      this.els.btnToggleMusic.setAttribute('aria-pressed', String(this.audio.musicEnabled));
    }
    if (this.els.btnToggleSound) {
      this.els.btnToggleSound.textContent = this.audio.soundEnabled ? '🔊' : '🔇';
      this.els.btnToggleSound.setAttribute('aria-pressed', String(this.audio.soundEnabled));
    }
  }

  spawnFloatingReaction(emoji, playerName = '', avatar = '') {
    if (!this.els.reactionLayer) return;
    const el = createEl('div', 'floating-react');
    el.style.left = `${12 + Math.random() * 76}%`;
    el.appendChild(createEl('span', '', emoji));

    if (playerName) {
      const tag = createEl('small', '', `${avatar ? `${avatar} ` : ''}${playerName}`);
      tag.style.display = 'block';
      tag.style.fontSize = '0.72rem';
      tag.style.fontWeight = '800';
      tag.style.textAlign = 'center';
      tag.style.background = 'rgba(12, 16, 29, 0.88)';
      tag.style.color = '#f5b700';
      tag.style.padding = '2px 7px';
      tag.style.borderRadius = '999px';
      tag.style.border = '1px solid rgba(245, 183, 0, 0.5)';
      el.appendChild(tag);
    }

    this.els.reactionLayer.appendChild(el);
    this.audio.playReact();
    setTimeout(() => el.remove(), 2400);
  }

  syncRoundTimer(room) {
    clearInterval(this.state.roundTimerId);
    const update = () => {
      const endsAt = this.state.room?.roundEndsAt ?? room?.roundEndsAt;
      const sec = endsAt ? Math.max(0, Math.ceil((endsAt - Date.now()) / 1000)) : 30;
      this.state.roundTimerSec = sec;
      this.els.votingTimerBadge.textContent = `⏱️ ${sec}s`;
      if (sec <= 0) clearInterval(this.state.roundTimerId);
    };
    update();
    this.state.roundTimerId = setInterval(update, 250);
  }

  attemptSessionReconnect(saved) {
    if (!saved?.code || !saved?.sessionToken) return;
    this.socket.emit('room:join', {
      code: saved.code,
      name: saved.name || 'Jugador',
      playerId: saved.playerId || null,
      sessionToken: saved.sessionToken
    }, (res) => {
      if (res?.ok) {
        this.state.playerId = res.playerId;
        this.state.sessionToken = res.sessionToken;
        this.state.selectedAvatar = res.avatar || this.state.selectedAvatar;
        if (res.name && this.els.playerName) this.els.playerName.value = res.name;
        this.state.powerups.doubleUsed = Boolean(res.usedDouble);
        this.state.powerups.shieldArmed = Boolean(res.hasShield);
        this.state.powerups.shieldUsed = Boolean(res.usedShield ?? res.hasShield);
        this.state.selectedVoteId = res.votedTargetId || null;
        this.saveSession({
          code: res.code,
          playerId: res.playerId,
          sessionToken: res.sessionToken,
          name: res.name,
          avatar: res.avatar
        });
        this.renderAvatarPicker();
        if (this.audio.musicEnabled) this.audio.startMusic();
        this.showToast('Reconectado a tu mesa con tu progreso 🔥');
      } else if (res?.error) {
        this.clearSession();
      }
    });
  }

  renderAvatarPicker() {
    const buttons = this.state.meta.avatars.map((av) => {
      const btn = createEl('button', `avatar-btn ${this.state.selectedAvatar?.id === av.id ? 'selected' : ''}`);
      btn.type = 'button';
      btn.append(createEl('span', 'emoji', av.emoji), createEl('span', 'label', av.label));
      btn.addEventListener('click', () => {
        this.state.selectedAvatar = av;
        this.renderAvatarPicker();
      });
      return btn;
    });
    this.els.avatarPicker.replaceChildren(...buttons);
  }

  syncRegionButtons() {
    this.els.regionSelector?.querySelectorAll('.pill-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.region === this.state.region);
    });
  }

  renderLobby(room) {
    this.els.lobbyCode.textContent = room.code;
    this.els.lobbyPlayerCount.textContent = String(room.players.length);
    this.els.customCardsCount.textContent = String(room.customCardsCount ?? this.state.customCards.length);

    const chips = room.players.map((p) => {
      const chip = createEl('div', 'player-chip');
      const isMe = p.id === this.state.playerId;
      const suffix = p.connected === false ? ' (reconectando...)' : '';
      chip.append(
        createEl('span', 'avatar-emo', p.avatar?.emoji || '🫓'),
        createEl('span', '', isMe ? `${p.name} (Tú)${suffix}` : `${p.name}${suffix}`)
      );
      if (p.id === room.hostId) {
        const crown = createEl('span', 'host-crown', '👑');
        crown.title = 'Anfitrión';
        chip.appendChild(crown);
      }
      return chip;
    });
    this.els.lobbyPlayers.replaceChildren(...chips);

    const host = this.isHost();
    const catOptions = [
      { id: 'all', name: '¡De todo un poco!', emoji: '🎲', description: 'Mezcla todas las categorías' },
      ...Object.values(this.state.meta.categories)
    ];

    const catButtons = catOptions.map((cat) => {
      const btn = createEl('button', `cat-btn ${room.settings.category === cat.id ? 'active' : ''}`);
      btn.type = 'button';
      btn.append(
        createEl('span', 'cat-title', `${cat.emoji} ${cat.name}`),
        createEl('span', 'cat-desc', cat.description)
      );
      if (host) {
        btn.addEventListener('click', () => this.socket.emit('room:updateSettings', { category: cat.id }));
      }
      return btn;
    });
    this.els.categorySelector.replaceChildren(...catButtons);

    this.els.roundsSelector.querySelectorAll('.pill-btn').forEach((btn) => {
      const val = Number(btn.dataset.rounds);
      btn.classList.toggle('active', room.settings.totalRounds === val);
      btn.disabled = !host;
    });

    this.els.lobbyHostControls.classList.toggle('hidden', !host);
    this.els.lobbyGuestWait.classList.toggle('hidden', host);
    this.els.btnStartGame.disabled = room.players.length < 2;
  }

  renderVoting(room) {
    const host = this.isHost();
    const q = room.currentQuestion;
    const catInfo = this.state.meta.categories[q?.category] || { emoji: '🎲', name: 'Criollo' };

    this.els.votingRoundBadge.textContent = `Ronda ${room.currentRound} de ${room.totalRounds}`;
    this.els.votingCategoryBadge.textContent = `${catInfo.emoji} ${catInfo.name}`;
    this.els.votingQuestionText.textContent = q?.text || '';

    const total = room.players.filter((p) => p.connected !== false).length || room.players.length;
    const pct = total > 0 ? Math.round((room.votedCount / total) * 100) : 0;
    this.els.voteProgressFill.style.width = `${pct}%`;
    this.els.voteProgressLabel.textContent = `${room.votedCount} de ${total} panas ya votaron`;

    const me = room.players.find((p) => p.id === this.state.playerId);
    const doubleUsed = Boolean(me?.usedDouble ?? this.state.powerups.doubleUsed);
    const shieldUsed = Boolean(me?.usedShield ?? me?.hasShield ?? this.state.powerups.shieldUsed);

    this.els.btnPowerDouble.disabled = doubleUsed;
    this.els.btnPowerDouble.classList.toggle('is-active', this.state.powerups.doubleArmed);
    this.els.btnPowerShield.disabled = shieldUsed;
    this.els.btnPowerShield.classList.toggle('is-active', this.state.powerups.shieldArmed || Boolean(me?.hasShield));

    this.els.votingPromptTitle.textContent = me?.hasVoted
      ? '¡Voto listo! Puedes cambiarlo antes de que cierren:'
      : '¿Por quién votas?';

    const voteButtons = room.players.map((p) => {
      const btn = createEl('button', `vote-btn ${this.state.selectedVoteId === p.id ? 'selected' : ''}`);
      btn.type = 'button';
      const left = createEl('span', 'left');
      left.append(createEl('span', 'emo', p.avatar?.emoji || '🫓'), createEl('span', '', p.id === this.state.playerId ? `${p.name} (Yo)` : p.name));
      const status = this.state.selectedVoteId === p.id
        ? (this.state.powerups.doubleArmed ? '⚡ Elegido x2' : '✅ Elegido')
        : 'Votar';
      btn.append(left, createEl('span', 'muted-label', status));
      btn.addEventListener('click', () => {
        this.state.selectedVoteId = p.id;
        const weight = this.state.powerups.doubleArmed ? 2 : 1;
        if (this.state.powerups.doubleArmed) {
          this.state.powerups.doubleArmed = false;
          this.state.powerups.doubleUsed = true;
        }
        this.audio.playVote();
        this.socket.emit('game:vote', { targetId: p.id, weight });
        this.renderVoting(this.state.room);
      });
      return btn;
    });
    this.els.votingPlayers.replaceChildren(...voteButtons);

    this.els.votingHostControls.classList.toggle('hidden', !host);
  }

  renderResults(room) {
    clearInterval(this.state.roundTimerId);
    this.audio.playVerdict();

    const res = room.lastResults;
    if (!res) return;

    const regionPack = REGION_QUIPS[this.state.region] || REGION_QUIPS.general;
    const totalVotes = res.voteDetails.length;
    this.els.resultsWinnerBox.replaceChildren();

    const title = createEl('div', 'winner-title');
    const sub = createEl('div', 'winner-sub');

    if (res.maxVotes === 0 || res.winners.length === 0 || totalVotes === 0) {
      title.textContent = this.phrases.pick('none');
      sub.textContent = '0 votos registrados en esta ronda.';
    } else if (res.winners.length === 1) {
      const w = res.winners[0];
      const secondVotes = res.breakdown[1]?.votes || 0;
      const isLandslide = totalVotes >= 2 && (w.votes === totalVotes || w.votes / totalVotes >= 0.65);
      const isClose = !isLandslide && w.votes - secondVotes === 1 && secondVotes > 0;
      const isHeavyMock = w.votes >= 2 && w.votes / totalVotes >= 0.5;
      const votedSelf = res.voteDetails.some((v) => v.voterName === w.name && v.targetName === w.name);

      if (isHeavyMock) {
        const burroStage = createEl('div', 'burro-stage');
        const bubble = createEl('div', 'burro-bubble', regionPack.heavy[Math.floor(Math.random() * regionPack.heavy.length)]);
        const actor = createEl('div', 'burro-actor');
        actor.append(
          createEl('span', 'burro-emoji', '🫏'),
          createEl('span', 'burro-laugh l1', '😂'),
          createEl('span', 'burro-laugh l2', '🤣')
        );
        burroStage.append(bubble, actor);
        this.els.resultsWinnerBox.appendChild(burroStage);
      }

      let contextKey = 'single';
      if (votedSelf && Math.random() < 0.45) contextKey = 'selfVote';
      else if (isHeavyMock && Math.random() < 0.55) contextKey = 'heavyMock';
      else if (isLandslide) contextKey = 'landslide';
      else if (isClose) contextKey = 'close';

      title.textContent = `${w.avatar?.emoji || '🔥'} ${this.phrases.pick(contextKey, w.name)}${regionPack.suffix}`;
      const pct = Math.round((w.votes / totalVotes) * 100);
      sub.textContent = isLandslide
        ? `¡Goleada! ${w.votes} de ${totalVotes} votos (${pct}%)`
        : `Recibió ${w.votes} de ${totalVotes} ${totalVotes === 1 ? 'voto' : 'votos'} (${pct}%)`;
    } else {
      const names = res.winners.map((w) => `${w.avatar?.emoji || ''} ${w.name}`).join(' y ');
      const tieKey = res.winners.length >= 3 ? 'multiTie' : 'tie';
      title.textContent = `${this.phrases.pick(tieKey)}${regionPack.suffix}`;
      sub.textContent = `${names} empataron con ${res.maxVotes} votos c/u`;
    }

    this.els.resultsWinnerBox.append(title, sub);
    const customTag = room.currentQuestion?.category === 'custom' ? ' · 🃏 Carta anónima' : '';
    this.els.resultsQuestionRecap.textContent = `${room.currentQuestion?.text || ''}${customTag}`;

    const barDenom = totalVotes || 1;
    const bars = res.breakdown.map((item) => {
      const row = createEl('div', 'bar-row');
      const top = createEl('div', 'bar-row-top');
      top.append(createEl('span', '', `${item.avatar?.emoji || ''} ${item.name}`), createEl('span', '', `${item.votes} votos`));
      const track = createEl('div', 'bar-track');
      const fill = createEl('div', 'bar-fill');
      fill.style.width = `${Math.round((item.votes / barDenom) * 100)}%`;
      track.appendChild(fill);
      row.append(top, track);
      return row;
    });
    this.els.resultsBars.replaceChildren(...bars);

    if (!res.voteDetails.length) {
      this.els.resultsChisme.replaceChildren(createEl('div', 'chisme-item', 'No hubo votos que chismear.'));
    } else {
      const items = res.voteDetails.map((v) => {
        const x2Tag = v.weight === 2 ? ' ⚡(x2)' : '';
        const autoTag = v.autoVoted ? ' 💤(auto)' : '';
        return createEl('div', 'chisme-item', `${v.voterAvatar?.emoji || ''} ${v.voterName} señaló a ${v.targetAvatar?.emoji || ''} ${v.targetName}${x2Tag}${autoTag}`);
      });
      this.els.resultsChisme.replaceChildren(...items);
    }

    const host = this.isHost();
    const isLast = room.currentRound >= room.totalRounds;
    this.els.btnNextRound.textContent = isLast ? '🏆 Ver podio final' : 'Siguiente carta ➡️';
    this.els.resultsHostControls.classList.toggle('hidden', !host);
    this.els.resultsGuestWait.classList.toggle('hidden', host);
  }

  renderPodium(room) {
    clearInterval(this.state.roundTimerId);
    const sorted = [...room.players].sort((a, b) => b.score - a.score);
    const medals = ['🥇', '🥈', '🥉'];

    if (sorted.length) {
      const top = sorted[0];
      const last = sorted[sorted.length - 1];
      this.els.podiumBadges.replaceChildren(
        createEl('span', 'award-chip', `🔥 Culpable profesional: ${top.name}`),
        createEl('span', 'award-chip', `🛡️ El intocable: ${last.name}`)
      );
    } else {
      this.els.podiumBadges.replaceChildren();
    }

    const rows = sorted.map((p, idx) => {
      const row = createEl('div', `podium-row ${idx === 0 ? 'first' : ''}`);
      const left = createEl('div', 'podium-left');
      left.append(
        createEl('span', '', medals[idx] || `#${idx + 1}`),
        createEl('span', '', p.avatar?.emoji || '🫓'),
        createEl('span', '', p.name)
      );
      row.append(left, createEl('span', 'podium-score', `${p.score} pts`));
      return row;
    });
    this.els.podiumList.replaceChildren(...rows);

    const host = this.isHost();
    this.els.podiumHostControls.classList.toggle('hidden', !host);
    this.els.podiumGuestWait.classList.toggle('hidden', host);
  }

  openLegalModal(docKey) {
    const doc = LEGAL_DOCS[docKey];
    if (!doc) return;
    this.els.legalModalTitle.textContent = doc.title;
    const nodes = doc.sections.flatMap((s) => [createEl('h4', '', s.heading), createEl('p', '', s.body)]);
    this.els.legalModalBody.replaceChildren(...nodes);
    this.els.legalModal.classList.remove('hidden');
  }

  bindEvents() {
    const unlockAudio = () => {
      const ctx = this.audio.ensureContext();
      if (ctx?.state === 'suspended') ctx.resume().catch(() => {});
      if (this.audio.musicEnabled && !document.hidden) this.audio.startMusic();
    };
    ['pointerdown', 'keydown', 'touchstart'].forEach((ev) => {
      window.addEventListener(ev, unlockAudio, { passive: true });
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.audio.stopMusic();
      else if (this.audio.musicEnabled) this.audio.startMusic();
    });

    this.els.btnToggleMusic?.addEventListener('click', () => {
      const on = this.audio.toggleMusic();
      this.syncAudioButtons();
      this.showToast(on ? 'Música criolla activada 🎵' : 'Música de fondo apagada');
    });

    this.els.btnToggleSound?.addEventListener('click', () => {
      const on = this.audio.toggleSound();
      this.syncAudioButtons();
      this.showToast(on ? 'Efectos de sonido activados 🔊' : 'Efectos silenciados 🔇');
    });

    this.els.btnOpenTutorial?.addEventListener('click', () => this.tutorial.open(true));

    document.querySelectorAll('.react-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const now = Date.now();
        if (now - this.state.lastReactAt < 450) return;
        this.state.lastReactAt = now;

        const emoji = btn.dataset.react;
        if (!this.state.room?.code) {
          const myName = this.els.playerName.value.trim() || 'Tú';
          this.spawnFloatingReaction(emoji, myName, this.state.selectedAvatar?.emoji || '');
          return;
        }
        this.socket.emit('game:react', { emoji });
      });
    });

    this.socket.on('game:react', ({ emoji, playerName, avatar }) => {
      if (!emoji) return;
      this.spawnFloatingReaction(emoji, playerName || '', avatar || '');
      if (playerName) this.showToast(`${avatar ? `${avatar} ` : ''}${playerName} lanzó ${emoji}`);
    });

    this.socket.on('connect', () => {
      const saved = this.storage.readJson(STORAGE_KEYS.session);
      if (saved?.code && saved?.sessionToken && (!this.state.room || this.state.room.code !== saved.code)) {
        this.attemptSessionReconnect(saved);
      }
      if (this.audio.musicEnabled) this.audio.startMusic();
    });

    this.els.regionSelector?.querySelectorAll('.pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.state.region = btn.dataset.region;
        this.storage.writeFlag(STORAGE_KEYS.region, this.state.region);
        this.syncRegionButtons();
        this.showToast(`Toque regional: ${btn.textContent}`);
      });
    });

    this.els.btnAddCustomCard?.addEventListener('click', () => {
      const text = this.els.customCardInput.value.trim();
      if (text.length < 8) {
        this.showToast('Escribe una carta un poquito más larga.');
        return;
      }
      this.state.customCards.push(text);
      this.els.customCardsCount.textContent = String(this.state.customCards.length);
      this.els.customCardInput.value = '';
      this.socket.emit('room:addCustomCard', { text });
      this.showToast('¡Carta anónima añadida al mazo! 🃏');
    });

    this.els.btnPowerDouble?.addEventListener('click', () => {
      if (this.state.powerups.doubleUsed) return;
      this.state.powerups.doubleArmed = !this.state.powerups.doubleArmed;
      this.showToast(this.state.powerups.doubleArmed ? '⚡ Doble rayada armada para este voto' : 'Doble rayada cancelada');
      if (this.state.room) this.renderVoting(this.state.room);
    });

    this.els.btnPowerShield?.addEventListener('click', () => {
      if (this.state.powerups.shieldUsed) return;
      this.state.powerups.shieldArmed = true;
      this.state.powerups.shieldUsed = true;
      this.socket.emit('game:useShield');
      this.showToast('🛡️ Escudo activado para esta ronda');
      if (this.state.room) this.renderVoting(this.state.room);
    });

    this.els.btnShareRoundCard?.addEventListener('click', () => {
      this.exporter.download('ronda', this.state.room);
      this.showToast('¡Tarjeta descargada! Súbela a tu Estado 📸');
    });

    this.els.btnSharePodiumCard?.addEventListener('click', () => {
      this.exporter.download('podium', this.state.room);
      this.showToast('¡Tarjeta descargada! Súbela a tu Estado 📸');
    });

    this.els.btnCreateRoom.addEventListener('click', () => {
      if (this.audio.musicEnabled) this.audio.startMusic();
      const name = this.getEffectivePlayerName();
      this.socket.emit('room:create', { name, avatar: this.state.selectedAvatar }, (res) => {
        if (!res?.ok) return this.showToast(res?.error || 'No se pudo crear la sala.');
        this.state.playerId = res.playerId;
        this.state.sessionToken = res.sessionToken;
        this.state.powerups = { doubleUsed: false, doubleArmed: false, shieldUsed: false, shieldArmed: false };
        this.saveSession({
          code: res.code,
          playerId: res.playerId,
          name: res.name,
          avatar: res.avatar,
          sessionToken: res.sessionToken
        });
      });
    });

    this.els.btnJoinRoom.addEventListener('click', () => {
      if (this.audio.musicEnabled) this.audio.startMusic();
      const name = this.getEffectivePlayerName();
      const code = this.els.roomCodeInput.value.trim().toUpperCase();
      const saved = this.storage.readJson(STORAGE_KEYS.session);
      const sameRoom = saved?.code === code;
      this.socket.emit('room:join', {
        code,
        name,
        avatar: this.state.selectedAvatar,
        playerId: sameRoom ? saved.playerId : null,
        sessionToken: sameRoom ? saved.sessionToken : null
      }, (res) => {
        if (!res?.ok) return this.showToast(res?.error || 'No se pudo entrar a la sala.');
        this.state.playerId = res.playerId;
        this.state.sessionToken = res.sessionToken;
        this.state.powerups = {
          doubleUsed: Boolean(res.usedDouble),
          doubleArmed: false,
          shieldUsed: Boolean(res.usedShield ?? res.hasShield),
          shieldArmed: Boolean(res.hasShield)
        };
        this.state.selectedVoteId = res.votedTargetId || null;
        this.saveSession({
          code: res.code,
          playerId: res.playerId,
          name: res.name,
          avatar: res.avatar,
          sessionToken: res.sessionToken
        });
      });
    });

    this.els.btnCopyLink.addEventListener('click', async () => {
      if (!this.state.room) return;
      const url = `${window.location.origin}/?sala=${encodeURIComponent(this.state.room.code)}`;
      try {
        await navigator.clipboard.writeText(url);
        this.showToast('¡Link copiado! Mándalo por WhatsApp 🔥');
      } catch {
        this.showToast(`Código: ${this.state.room.code}`);
      }
    });

    this.els.roundsSelector.querySelectorAll('.pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!this.isHost()) return;
        this.socket.emit('room:updateSettings', { totalRounds: Number(btn.dataset.rounds) });
      });
    });

    this.els.btnStartGame.addEventListener('click', () => {
      this.state.powerups = { doubleUsed: false, doubleArmed: false, shieldUsed: false, shieldArmed: false };
      this.state.selectedVoteId = null;
      this.socket.emit('game:start', {}, (res) => {
        if (res && !res.ok) this.showToast(res.error);
      });
    });

    this.els.btnForceReveal.addEventListener('click', () => this.socket.emit('game:forceReveal'));
    this.els.btnNextRound.addEventListener('click', () => this.socket.emit('game:nextRound'));
    this.els.btnPlayAgain.addEventListener('click', () => {
      this.state.powerups = { doubleUsed: false, doubleArmed: false, shieldUsed: false, shieldArmed: false };
      this.state.selectedVoteId = null;
      this.socket.emit('game:playAgain');
    });

    this.els.btnLeaveRoom.addEventListener('click', () => {
      clearInterval(this.state.roundTimerId);
      this.socket.emit('room:leave', {}, () => {
        this.clearSession();
        this.state.room = null;
        this.state.playerId = null;
        this.state.sessionToken = null;
        this.state.selectedVoteId = null;
        this.els.topbarActions.classList.add('hidden');
        this.showScreen('home');
      });
    });

    this.socket.on('room:state', (room) => {
      const prevRound = this.state.room?.currentRound;
      const prevPhase = this.state.room?.phase;
      this.state.room = room;

      if (room.phase === 'voting' && (prevRound !== room.currentRound || prevPhase !== 'voting')) {
        this.state.selectedVoteId = null;
        this.state.powerups.doubleArmed = false;
        this.state.powerups.shieldArmed = false;
      }

      const me = room.players.find((p) => p.id === this.state.playerId);
      if (me) {
        this.state.powerups.doubleUsed = Boolean(me.usedDouble);
        this.state.powerups.shieldUsed = Boolean(me.usedShield ?? me.hasShield);
      }

      this.els.topbarActions.classList.remove('hidden');
      this.els.roomPillCode.textContent = room.code;
      this.showScreen(room.phase);

      if (room.phase === 'lobby') this.renderLobby(room);
      else if (room.phase === 'voting') {
        this.syncRoundTimer(room);
        this.renderVoting(room);
      } else if (room.phase === 'results') this.renderResults(room);
      else if (room.phase === 'podium') this.renderPodium(room);
    });

    document.querySelectorAll('[data-legal]').forEach((btn) => {
      btn.addEventListener('click', () => this.openLegalModal(btn.dataset.legal));
    });
    this.els.btnCloseLegal?.addEventListener('click', () => this.els.legalModal.classList.add('hidden'));
    this.els.legalModal?.addEventListener('click', (e) => {
      if (e.target === this.els.legalModal) this.els.legalModal.classList.add('hidden');
    });

    if (!this.storage.readFlag(STORAGE_KEYS.cookieNotice)) this.els.cookieBanner?.classList.remove('hidden');
    this.els.btnCookieAccept?.addEventListener('click', () => {
      this.storage.writeFlag(STORAGE_KEYS.cookieNotice, '1');
      this.els.cookieBanner?.classList.add('hidden');
    });
  }

  async init() {
    this.syncAudioButtons();
    try {
      const res = await fetch('/api/meta', { cache: 'no-store' });
      if (res.ok) this.state.meta = await res.json();
    } catch {
      this.showToast('No se pudo cargar la metadata inicial.');
    }

    const saved = this.storage.readJson(STORAGE_KEYS.session);
    this.state.selectedAvatar = saved?.avatar || this.state.meta.avatars[0];
    if (saved?.name && this.els.playerName && !this.els.playerName.value) this.els.playerName.value = saved.name;

    this.renderAvatarPicker();
    this.syncRegionButtons();

    const params = new URLSearchParams(window.location.search);
    const sala = params.get('sala');
    if (sala) this.els.roomCodeInput.value = sala.toUpperCase();

    if (saved?.code && saved?.sessionToken) {
      if (this.socket.connected) this.attemptSessionReconnect(saved);
      else this.socket.once('connect', () => this.attemptSessionReconnect(this.storage.readJson(STORAGE_KEYS.session)));
    }

    this.intro.run();
  }
}

const app = new GameApp();
app.init();