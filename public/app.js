const socket = io({
  reconnection: true,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 600,
  reconnectionDelayMax: 3000
});

const SESSION_STORAGE_KEY = 'qle_session_v1';
const INTRO_SEEN_KEY = 'qle_vzla_intro_seen_v1';
const TUTORIAL_SKIP_KEY = 'qle_tutorial_skip_v1';
const SOUND_PREF_KEY = 'qle_sound_enabled_v1';
const MUSIC_PREF_KEY = 'qle_music_enabled_v1';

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
  general: {
    heavy: ['¡JAJAJA! ¡Burro rayado!', '¡Iii-aaa! ¡Te quemaron en vivo!', '¡Puro chisme pero es verdad!'],
    suffix: ''
  },
  ccs: {
    heavy: ['¡Qué molleja, mi pana!', '¡Te dejaron en el piso en Sabana Grande!', '¡Puro cuento pero te rayaron!'],
    suffix: ' · Modo Caracas'
  },
  mcbo: {
    heavy: ['¡Vergación, te quemaron!', '¡Qué vaina tan cómico, chamo!', '¡Ni el Puente te salva!'],
    suffix: ' · Modo Maracaibo'
  },
  andes: {
    heavy: ['¡Chévere, pero te tocó!', '¡Qué locura, compadre!', '¡De páramo a candela!'],
    suffix: ' · Modo Andes'
  },
  oriente: {
    heavy: ['¡Epa, te agarraron frío!', '¡Sabroso chisme, primo!', '¡Directo a la playa quemado!'],
    suffix: ' · Modo Oriente'
  }
};

const TUTORIAL_STEPS = [
  {
    title: '1. ¿De qué se trata?',
    body: 'En cada ronda aparece una pregunta criolla y todos eligen en secreto a quién del grupo le cae mejor el guante. También pueden meter cartas anónimas en la sala.'
  },
  {
    title: '2. Votos y comodines',
    body: 'Tienes 30 segundos para votar (si se acaba el tiempo, el servidor vota por ti). Usa ⚡ Doble rayada para sumar x2 o 🛡️ Escudo anti-raye para amortiguar un golpe.'
  },
  {
    title: '3. Chisme, podio y tarjetas',
    body: 'Al cerrar la ronda se revela quién votó por quién, se suman puntos al podio y puedes descargar una tarjeta PNG lista para Estados o Stories.'
  }
];

const lastPhraseByContext = {};

function pickContextualPhrase(contextKey, name = '') {
  const pool = VERDICT_POOLS[contextKey] || VERDICT_POOLS.single;
  const lastUsed = lastPhraseByContext[contextKey];
  const candidates = pool.length > 1 ? pool.filter((item) => item !== lastUsed) : pool;
  const chosen = candidates[Math.floor(Math.random() * candidates.length)];
  lastPhraseByContext[contextKey] = chosen;
  return chosen.replace(/\{name\}/g, name);
}

function loadSavedSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveSession(data) {
  try {
    const prev = loadSavedSession() || {};
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({ ...prev, ...data }));
  } catch {}
}

function clearSavedSession() {
  try {
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {}
}

const soundEngine = {
  enabled: localStorage.getItem(SOUND_PREF_KEY) !== '0',
  ctx: null,
  ensureCtx() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx || this.ctx.state === 'closed') {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  },
  ensure() {
    if (!this.enabled) return null;
    return this.ensureCtx();
  },
  tone(freq, duration = 0.14, type = 'triangle', delay = 0, gainPeak = 0.12) {
    const ctx = this.ensure();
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
  },
  vote() { this.tone(587, 0.11, 'sine', 0, 0.1); },
  verdict() {
    this.tone(440, 0.12, 'triangle', 0, 0.12);
    this.tone(554, 0.12, 'triangle', 0.11, 0.12);
    this.tone(659, 0.24, 'triangle', 0.22, 0.14);
  },
  react() { this.tone(780, 0.08, 'sine', 0, 0.07); }
};

const musicEngine = {
  enabled: localStorage.getItem(MUSIC_PREF_KEY) !== '0',
  timerId: null,
  watchdogId: null,
  step: 0,
  bars: [
    [293.66, 369.99, 440.0],
    [293.66, 369.99, 587.33],
    [220.0, 277.18, 329.63],
    [220.0, 329.63, 440.0],
    [196.0, 246.94, 293.66],
    [293.66, 369.99, 440.0]
  ],
  bass: [146.83, 146.83, 110.0, 110.0, 98.0, 146.83],

  playBeat() {
    if (!this.enabled || document.hidden) return;
    const ctx = soundEngine.ensureCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
      return;
    }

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
  },

  start() {
    if (!this.enabled || document.hidden) return;
    const ctx = soundEngine.ensureCtx();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (!this.timerId) {
      this.playBeat();
      this.timerId = setInterval(() => this.playBeat(), 210);
    }
    if (!this.watchdogId) {
      this.watchdogId = setInterval(() => {
        if (!this.enabled || document.hidden) return;
        const c = soundEngine.ctx;
        if (c && c.state === 'suspended') c.resume().catch(() => {});
        if (!this.timerId) {
          this.timerId = setInterval(() => this.playBeat(), 210);
        }
      }, 2500);
    }
  },

  stop() {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  },

  toggle() {
    this.enabled = !this.enabled;
    localStorage.setItem(MUSIC_PREF_KEY, this.enabled ? '1' : '0');
    if (this.enabled) this.start();
    else this.stop();
    return this.enabled;
  }
};

function unlockAudioOnGesture() {
  const ctx = soundEngine.ensureCtx();
  if (ctx && ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  if (musicEngine.enabled && !document.hidden) {
    musicEngine.start();
  }
}

['pointerdown', 'keydown', 'touchstart'].forEach((ev) => {
  window.addEventListener(ev, unlockAudioOnGesture, { passive: true });
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) musicEngine.stop();
  else if (musicEngine.enabled) musicEngine.start();
});

const state = {
  playerId: null,
  sessionToken: null,
  selectedAvatar: null,
  selectedVoteId: null,
  region: localStorage.getItem('qle_region_v1') || 'general',
  customCards: [],
  powerups: { doubleUsed: false, doubleArmed: false, shieldUsed: false, shieldArmed: false },
  roundTimerSec: 30,
  roundTimerId: null,
  lastReactAt: 0,
  meta: { categories: {}, avatars: [] },
  room: null
};

const screens = {
  home: document.getElementById('screen-home'),
  lobby: document.getElementById('screen-lobby'),
  voting: document.getElementById('screen-voting'),
  results: document.getElementById('screen-results'),
  podium: document.getElementById('screen-podium')
};

const els = {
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
  btnPlayAgain: document.getElementById('btn-play-again')
};

function syncMusicButton() {
  if (!els.btnToggleMusic) return;
  els.btnToggleMusic.textContent = musicEngine.enabled ? '🎵' : '🔇';
  els.btnToggleMusic.classList.toggle('is-music-on', musicEngine.enabled);
  els.btnToggleMusic.setAttribute('aria-pressed', String(musicEngine.enabled));
}

function syncSoundButton() {
  if (!els.btnToggleSound) return;
  els.btnToggleSound.textContent = soundEngine.enabled ? '🔊' : '🔇';
  els.btnToggleSound.setAttribute('aria-pressed', String(soundEngine.enabled));
}

els.btnToggleMusic?.addEventListener('click', () => {
  const on = musicEngine.toggle();
  syncMusicButton();
  showToast(on ? 'Música criolla activada 🎵' : 'Música de fondo apagada');
});

els.btnToggleSound?.addEventListener('click', () => {
  soundEngine.enabled = !soundEngine.enabled;
  localStorage.setItem(SOUND_PREF_KEY, soundEngine.enabled ? '1' : '0');
  syncSoundButton();
  showToast(soundEngine.enabled ? 'Efectos de sonido activados 🔊' : 'Efectos silenciados 🔇');
});

let toastTimer = null;
function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.add('hidden'), 2800);
}

function showScreen(name) {
  Object.entries(screens).forEach(([key, el]) => {
    el.classList.toggle('active', key === name);
  });
}

function getEffectivePlayerName() {
  const raw = els.playerName.value.trim();
  if (raw) return raw;
  const pick = GUEST_NAMES[Math.floor(Math.random() * GUEST_NAMES.length)];
  els.playerName.value = pick;
  return pick;
}

function spawnFloatingReaction(emoji, playerName = '', avatar = '') {
  if (!els.reactionLayer) return;
  const el = document.createElement('div');
  el.className = 'floating-react';
  el.style.left = `${12 + Math.random() * 76}%`;

  const emoSpan = document.createElement('span');
  emoSpan.textContent = emoji;
  el.appendChild(emoSpan);

  if (playerName) {
    const tag = document.createElement('small');
    tag.style.display = 'block';
    tag.style.fontSize = '0.72rem';
    tag.style.fontWeight = '800';
    tag.style.textAlign = 'center';
    tag.style.background = 'rgba(12, 16, 29, 0.88)';
    tag.style.color = '#f5b700';
    tag.style.padding = '2px 7px';
    tag.style.borderRadius = '999px';
    tag.style.border = '1px solid rgba(245, 183, 0, 0.5)';
    tag.textContent = `${avatar ? `${avatar} ` : ''}${playerName}`;
    el.appendChild(tag);
  }

  els.reactionLayer.appendChild(el);
  soundEngine.react();
  setTimeout(() => el.remove(), 2400);
}

document.querySelectorAll('.react-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const now = Date.now();
    if (now - state.lastReactAt < 450) return;
    state.lastReactAt = now;

    const emoji = btn.dataset.react;
    if (!state.room?.code) {
      const myName = els.playerName.value.trim() || 'Tú';
      spawnFloatingReaction(emoji, myName, state.selectedAvatar?.emoji || '');
      return;
    }
    socket.emit('game:react', { emoji });
  });
});

socket.on('game:react', ({ emoji, playerName, avatar }) => {
  if (!emoji) return;
  spawnFloatingReaction(emoji, playerName || '', avatar || '');
  if (playerName) showToast(`${avatar ? `${avatar} ` : ''}${playerName} lanzó ${emoji}`);
});

function syncRoundTimer(room) {
  clearInterval(state.roundTimerId);
  const update = () => {
    const endsAt = state.room?.roundEndsAt ?? room?.roundEndsAt;
    const sec = endsAt ? Math.max(0, Math.ceil((endsAt - Date.now()) / 1000)) : 30;
    state.roundTimerSec = sec;
    els.votingTimerBadge.textContent = `⏱️ ${sec}s`;
    if (sec <= 0) clearInterval(state.roundTimerId);
  };
  update();
  state.roundTimerId = setInterval(update, 250);
}

function attemptSessionReconnect(saved) {
  if (!saved?.code || !saved?.sessionToken) return;
  socket.emit('room:join', {
    code: saved.code,
    name: saved.name || 'Jugador',
    playerId: saved.playerId || null,
    sessionToken: saved.sessionToken
  }, (res) => {
    if (res?.ok) {
      state.playerId = res.playerId;
      state.sessionToken = res.sessionToken;
      state.selectedAvatar = res.avatar || state.selectedAvatar;
      if (res.name && els.playerName) els.playerName.value = res.name;
      state.powerups.doubleUsed = Boolean(res.usedDouble);
      state.powerups.shieldArmed = Boolean(res.hasShield);
      state.powerups.shieldUsed = Boolean(res.hasShield);
      state.selectedVoteId = res.votedTargetId || null;
      saveSession({
        code: res.code,
        playerId: res.playerId,
        sessionToken: res.sessionToken,
        name: res.name,
        avatar: res.avatar
      });
      renderAvatarPicker();
      if (musicEngine.enabled) musicEngine.start();
      showToast('Reconectado a tu mesa con tu progreso 🔥');
    } else if (res?.error) {
      clearSavedSession();
    }
  });
}

async function initMeta() {
  syncMusicButton();
  syncSoundButton();
  const res = await fetch('/api/meta');
  state.meta = await res.json();

  const saved = loadSavedSession();
  state.selectedAvatar = saved?.avatar || state.meta.avatars[0];
  if (saved?.name && els.playerName && !els.playerName.value) {
    els.playerName.value = saved.name;
  }

  renderAvatarPicker();
  syncRegionButtons();

  const params = new URLSearchParams(window.location.search);
  const sala = params.get('sala');
  if (sala) els.roomCodeInput.value = sala.toUpperCase();

  if (saved?.code && saved?.sessionToken) {
    if (socket.connected) attemptSessionReconnect(saved);
    else socket.once('connect', () => attemptSessionReconnect(loadSavedSession()));
  }
}

socket.on('connect', () => {
  const saved = loadSavedSession();
  if (saved?.code && saved?.sessionToken && (!state.room || state.room.code !== saved.code)) {
    attemptSessionReconnect(saved);
  }
  if (musicEngine.enabled) musicEngine.start();
});

function renderAvatarPicker() {
  els.avatarPicker.innerHTML = '';
  state.meta.avatars.forEach((av) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `avatar-btn ${state.selectedAvatar?.id === av.id ? 'selected' : ''}`;
    btn.innerHTML = `<span class="emoji">${av.emoji}</span><span class="label">${av.label}</span>`;
    btn.addEventListener('click', () => {
      state.selectedAvatar = av;
      renderAvatarPicker();
    });
    els.avatarPicker.appendChild(btn);
  });
}

function syncRegionButtons() {
  els.regionSelector?.querySelectorAll('.pill-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.region === state.region);
  });
}

els.regionSelector?.querySelectorAll('.pill-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.region = btn.dataset.region;
    localStorage.setItem('qle_region_v1', state.region);
    syncRegionButtons();
    showToast(`Toque regional: ${btn.textContent}`);
  });
});

els.btnAddCustomCard?.addEventListener('click', () => {
  const text = els.customCardInput.value.trim();
  if (text.length < 8) {
    showToast('Escribe una carta un poquito más larga.');
    return;
  }
  state.customCards.push(text);
  els.customCardsCount.textContent = String(state.customCards.length);
  els.customCardInput.value = '';
  socket.emit('room:addCustomCard', { text });
  showToast('¡Carta anónima añadida al mazo! 🃏');
});

function isHost() {
  return Boolean(state.room && state.playerId && state.room.hostId === state.playerId);
}

function renderLobby(room) {
  els.lobbyCode.textContent = room.code;
  els.lobbyPlayerCount.textContent = room.players.length;
  els.customCardsCount.textContent = String(room.customCardsCount ?? state.customCards.length);

  els.lobbyPlayers.innerHTML = '';
  room.players.forEach((p) => {
    const chip = document.createElement('div');
    chip.className = 'player-chip';
    const isMe = p.id === state.playerId;
    const suffix = p.connected === false ? ' (reconectando...)' : '';
    const label = isMe ? `${p.name} (Tú)${suffix}` : `${p.name}${suffix}`;
    chip.innerHTML = `<span class="avatar-emo">${p.avatar?.emoji || '🫓'}</span><span>${label}</span>`;
    if (p.id === room.hostId) {
      chip.innerHTML += '<span class="host-crown" title="Anfitrión">👑</span>';
    }
    els.lobbyPlayers.appendChild(chip);
  });

  const host = isHost();
  const catOptions = [
    { id: 'all', name: '¡De todo un poco!', emoji: '🎲', description: 'Mezcla todas las categorías' },
    ...Object.values(state.meta.categories)
  ];

  els.categorySelector.innerHTML = '';
  catOptions.forEach((cat) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `cat-btn ${room.settings.category === cat.id ? 'active' : ''}`;
    btn.innerHTML = `<span class="cat-title">${cat.emoji} ${cat.name}</span><span class="cat-desc">${cat.description}</span>`;
    if (host) {
      btn.addEventListener('click', () => socket.emit('room:updateSettings', { category: cat.id }));
    }
    els.categorySelector.appendChild(btn);
  });

  els.roundsSelector.querySelectorAll('.pill-btn').forEach((btn) => {
    const val = Number(btn.dataset.rounds);
    btn.classList.toggle('active', room.settings.totalRounds === val);
    btn.disabled = !host;
  });

  els.lobbyHostControls.classList.toggle('hidden', !host);
  els.lobbyGuestWait.classList.toggle('hidden', host);
  els.btnStartGame.disabled = room.players.length < 2;
}

function renderVoting(room) {
  const host = isHost();
  const q = room.currentQuestion;
  const catInfo = state.meta.categories[q?.category] || { emoji: '🎲', name: 'Criollo' };

  els.votingRoundBadge.textContent = `Ronda ${room.currentRound} de ${room.totalRounds}`;
  els.votingCategoryBadge.textContent = `${catInfo.emoji} ${catInfo.name}`;
  els.votingQuestionText.textContent = q?.text || '';

  const total = room.players.filter((p) => p.connected !== false).length || room.players.length;
  const voted = room.votedCount;
  const pct = total > 0 ? Math.round((voted / total) * 100) : 0;
  els.voteProgressFill.style.width = `${pct}%`;
  els.voteProgressLabel.textContent = `${voted} de ${total} panas ya votaron`;

  const me = room.players.find((p) => p.id === state.playerId);
  const doubleUsed = Boolean(me?.usedDouble ?? state.powerups.doubleUsed);
  const shieldUsed = Boolean(me?.hasShield ?? state.powerups.shieldUsed);

  els.btnPowerDouble.disabled = doubleUsed;
  els.btnPowerDouble.classList.toggle('is-active', state.powerups.doubleArmed);
  els.btnPowerShield.disabled = shieldUsed;
  els.btnPowerShield.classList.toggle('is-active', state.powerups.shieldArmed || Boolean(me?.hasShield));

  els.votingPromptTitle.textContent = me?.hasVoted
    ? '¡Voto listo! Puedes cambiarlo antes de que cierren:'
    : '¿Por quién votas?';

  els.votingPlayers.innerHTML = '';
  room.players.forEach((p) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `vote-btn ${state.selectedVoteId === p.id ? 'selected' : ''}`;
    const label = p.id === state.playerId ? `${p.name} (Yo)` : p.name;
    const status = state.selectedVoteId === p.id
      ? (state.powerups.doubleArmed ? '⚡ Elegido x2' : '✅ Elegido')
      : 'Votar';
    btn.innerHTML = `<span class="left"><span class="emo">${p.avatar?.emoji || '🫓'}</span><span>${label}</span></span><span class="muted-label">${status}</span>`;
    btn.addEventListener('click', () => {
      state.selectedVoteId = p.id;
      const weight = state.powerups.doubleArmed ? 2 : 1;
      if (state.powerups.doubleArmed) {
        state.powerups.doubleArmed = false;
        state.powerups.doubleUsed = true;
      }
      soundEngine.vote();
      socket.emit('game:vote', { targetId: p.id, weight });
      renderVoting(state.room);
    });
    els.votingPlayers.appendChild(btn);
  });

  els.votingHostControls.classList.toggle('hidden', !host);
}

els.btnPowerDouble?.addEventListener('click', () => {
  if (state.powerups.doubleUsed) return;
  state.powerups.doubleArmed = !state.powerups.doubleArmed;
  showToast(state.powerups.doubleArmed ? '⚡ Doble rayada armada para este voto' : 'Doble rayada cancelada');
  if (state.room) renderVoting(state.room);
});

els.btnPowerShield?.addEventListener('click', () => {
  if (state.powerups.shieldUsed) return;
  state.powerups.shieldArmed = true;
  state.powerups.shieldUsed = true;
  socket.emit('game:useShield');
  showToast('🛡️ Escudo activado para esta ronda');
  if (state.room) renderVoting(state.room);
});

function renderResults(room) {
  clearInterval(state.roundTimerId);
  soundEngine.verdict();

  const res = room.lastResults;
  if (!res) return;

  const regionPack = REGION_QUIPS[state.region] || REGION_QUIPS.general;
  const totalVotes = res.voteDetails.length;
  els.resultsWinnerBox.innerHTML = '';

  const title = document.createElement('div');
  title.className = 'winner-title';
  const sub = document.createElement('div');
  sub.className = 'winner-sub';

  if (res.maxVotes === 0 || res.winners.length === 0 || totalVotes === 0) {
    title.textContent = pickContextualPhrase('none');
    sub.textContent = '0 votos registrados en esta ronda.';
  } else if (res.winners.length === 1) {
    const w = res.winners[0];
    const secondVotes = res.breakdown[1]?.votes || 0;
    const isLandslide = totalVotes >= 2 && (w.votes === totalVotes || w.votes / totalVotes >= 0.65);
    const isClose = !isLandslide && w.votes - secondVotes === 1 && secondVotes > 0;
    const isHeavyMock = w.votes >= 2 && w.votes / totalVotes >= 0.5;
    const votedSelf = res.voteDetails.some((v) => v.voterName === w.name && v.targetName === w.name);

    if (isHeavyMock) {
      const burroStage = document.createElement('div');
      burroStage.className = 'burro-stage';
      const quip = regionPack.heavy[Math.floor(Math.random() * regionPack.heavy.length)];
      burroStage.innerHTML = `
        <div class="burro-bubble">${quip}</div>
        <div class="burro-actor">
          <span class="burro-emoji">🫏</span>
          <span class="burro-laugh l1">😂</span>
          <span class="burro-laugh l2">🤣</span>
        </div>`;
      els.resultsWinnerBox.appendChild(burroStage);
    }

    let contextKey = 'single';
    if (votedSelf && Math.random() < 0.45) contextKey = 'selfVote';
    else if (isHeavyMock && Math.random() < 0.55) contextKey = 'heavyMock';
    else if (isLandslide) contextKey = 'landslide';
    else if (isClose) contextKey = 'close';

    const phrase = pickContextualPhrase(contextKey, w.name);
    title.textContent = `${w.avatar?.emoji || '🔥'} ${phrase}${regionPack.suffix}`;
    const pct = Math.round((w.votes / totalVotes) * 100);
    sub.textContent = isLandslide
      ? `¡Goleada! ${w.votes} de ${totalVotes} votos (${pct}%)`
      : `Recibió ${w.votes} de ${totalVotes} ${totalVotes === 1 ? 'voto' : 'votos'} (${pct}%)`;
  } else {
    const names = res.winners.map((w) => `${w.avatar?.emoji || ''} ${w.name}`).join(' y ');
    const tieKey = res.winners.length >= 3 ? 'multiTie' : 'tie';
    title.textContent = `${pickContextualPhrase(tieKey)}${regionPack.suffix}`;
    sub.textContent = `${names} empataron con ${res.maxVotes} votos c/u`;
  }

  els.resultsWinnerBox.append(title, sub);
  const customTag = room.currentQuestion?.category === 'custom' ? ' · 🃏 Carta anónima' : '';
  els.resultsQuestionRecap.textContent = `${room.currentQuestion?.text || ''}${customTag}`;

  const barDenom = totalVotes || 1;
  els.resultsBars.innerHTML = '';
  res.breakdown.forEach((item) => {
    const row = document.createElement('div');
    row.className = 'bar-row';
    const pct = Math.round((item.votes / barDenom) * 100);
    row.innerHTML = `
      <div class="bar-row-top"><span>${item.avatar?.emoji || ''} ${item.name}</span><span>${item.votes} votos</span></div>
      <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>`;
    els.resultsBars.appendChild(row);
  });

  els.resultsChisme.innerHTML = '';
  if (!res.voteDetails.length) {
    els.resultsChisme.innerHTML = '<div class="chisme-item">No hubo votos que chismear.</div>';
  } else {
    res.voteDetails.forEach((v) => {
      const item = document.createElement('div');
      item.className = 'chisme-item';
      const x2Tag = v.weight === 2 ? ' ⚡(x2)' : '';
      const autoTag = v.autoVoted ? ' 💤(auto)' : '';
      item.textContent = `${v.voterAvatar?.emoji || ''} ${v.voterName} señaló a ${v.targetAvatar?.emoji || ''} ${v.targetName}${x2Tag}${autoTag}`;
      els.resultsChisme.appendChild(item);
    });
  }

  const host = isHost();
  const isLast = room.currentRound >= room.totalRounds;
  els.btnNextRound.textContent = isLast ? '🏆 Ver podio final' : 'Siguiente pregunta ➡️';
  els.resultsHostControls.classList.toggle('hidden', !host);
  els.resultsGuestWait.classList.toggle('hidden', host);
}

function renderPodium(room) {
  clearInterval(state.roundTimerId);
  const sorted = [...room.players].sort((a, b) => b.score - a.score);
  const medals = ['🥇', '🥈', '🥉'];

  els.podiumBadges.innerHTML = '';
  if (sorted.length) {
    const top = sorted[0];
    const last = sorted[sorted.length - 1];
    els.podiumBadges.innerHTML = `
      <span class="award-chip">🔥 Culpable profesional: ${top.name}</span>
      <span class="award-chip">🛡️ El intocable: ${last.name}</span>`;
  }

  els.podiumList.innerHTML = '';
  sorted.forEach((p, idx) => {
    const row = document.createElement('div');
    row.className = `podium-row ${idx === 0 ? 'first' : ''}`;
    row.innerHTML = `
      <div class="podium-left"><span>${medals[idx] || `#${idx + 1}`}</span><span>${p.avatar?.emoji || '🫓'}</span><span>${p.name}</span></div>
      <span class="podium-score">${p.score} pts</span>`;
    els.podiumList.appendChild(row);
  });

  const host = isHost();
  els.podiumHostControls.classList.toggle('hidden', !host);
  els.podiumGuestWait.classList.toggle('hidden', host);
}

function truncateToWidth(ctx, text, maxWidth) {
  const clean = String(text || '').trim();
  if (ctx.measureText(clean).width <= maxWidth) return clean;
  let cut = clean;
  while (cut.length > 1 && ctx.measureText(`${cut}…`).width > maxWidth) {
    cut = cut.slice(0, -1).trimEnd();
  }
  return `${cut}…`;
}

function wrapCanvasText(ctx, text, maxWidth, maxLines) {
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
        lines[maxLines - 1] = truncateToWidth(ctx, `${lines[maxLines - 1]} ${words.slice(i).join(' ')}`, maxWidth);
        return lines;
      }
    }

    if (ctx.measureText(word).width > maxWidth) {
      lines.push(truncateToWidth(ctx, word, maxWidth));
      if (lines.length === maxLines) return lines;
    } else {
      current = word;
    }
  }

  if (current) {
    if (lines.length < maxLines) lines.push(current);
    else lines[maxLines - 1] = truncateToWidth(ctx, `${lines[maxLines - 1]} ${current}`, maxWidth);
  }

  return lines;
}

function drawWrappedBlock(ctx, text, x, y, maxWidth, maxLines, fontSpecBuilder, lineMultiplier = 1.3) {
  const sizes = fontSpecBuilder.sizes;
  let lines = [];
  let usedSize = sizes[sizes.length - 1];

  for (const size of sizes) {
    ctx.font = fontSpecBuilder.build(size);
    const candidate = wrapCanvasText(ctx, text, maxWidth, maxLines);
    const fitsAllWords = candidate.length < maxLines || !candidate[candidate.length - 1]?.endsWith('…');
    lines = candidate;
    usedSize = size;
    if (fitsAllWords) break;
  }

  ctx.font = fontSpecBuilder.build(usedSize);
  const step = Math.round(usedSize * lineMultiplier);
  lines.forEach((line, idx) => {
    ctx.fillText(line, x, y + idx * step);
  });

  return y + lines.length * step;
}

function downloadShareCard(mode) {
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

  const room = state.room;

  // Encabezado sin código de sala para evitar colados
  ctx.fillStyle = '#f5b700';
  ctx.font = '800 30px "Bricolage Grotesque", sans-serif';
  ctx.fillText(truncateToWidth(ctx, '¿QUIÉN SE LANZA ESA?', contentW), contentX, cardY + 46);

  ctx.fillStyle = '#ffffff';
  const heading = mode === 'podium' ? 'PODIO DE LA NOCHE 🏆' : 'VEREDICTO DE LA MESA 🔥';
  let cursorY = drawWrappedBlock(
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
      cursorY = drawWrappedBlock(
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
      const leftText = truncateToWidth(
        ctx,
        `${medals[i] || `#${i + 1}`} ${p.avatar?.emoji || '🫓'} ${p.name}`,
        contentW - 210
      );
      ctx.fillText(leftText, contentX + 24, cursorY + 25);

      ctx.fillStyle = '#f5b700';
      ctx.font = '800 32px "Plus Jakarta Sans", sans-serif';
      const scoreText = `${p.score} pts`;
      const scoreW = ctx.measureText(scoreText).width;
      ctx.fillText(scoreText, contentX + contentW - 24 - scoreW, cursorY + 25);

      cursorY += rowH + rowGap;
    }
  } else {
    const questionText = room?.currentQuestion?.text || 'Carta criolla';
    ctx.fillStyle = '#f1f5f9';
    cursorY = drawWrappedBlock(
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

    const verdictLines = wrapCanvasText(ctx, verdictSummary, contentW - 56, 3);
    const boxH = Math.min(200, Math.max(108, verdictLines.length * 46 + 44));
    if (cursorY + boxH <= bottomLimit) {
      ctx.fillStyle = 'rgba(245, 183, 0, 0.14)';
      ctx.beginPath();
      ctx.roundRect(contentX, cursorY, contentW, boxH, 24);
      ctx.fill();

      ctx.fillStyle = '#f5b700';
      drawWrappedBlock(
        ctx,
        verdictSummary,
        contentX + 28,
        cursorY + 24,
        contentW - 56,
        3,
        { sizes: [34, 29], build: (s) => `800 ${s}px "Plus Jakarta Sans", sans-serif` },
        1.28
      );
      cursorY += boxH + 28;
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
          ctx.fillText(truncateToWidth(ctx, line, contentW - 36), contentX + 18, cursorY + 14);

          cursorY += itemH + itemGap;
        }
      }
    }
  }

  // Pie fijo dentro del recuadro
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.fillRect(contentX, footerLineY, contentW, 2);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('¿Quién se lanza esa? · Sandbox Agency', contentX, footerLineY + 24);

  const link = document.createElement('a');
  link.download = `quien-se-lanza-${mode}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
  showToast('¡Tarjeta descargada! Súbela a tu Estado 📸');
}

els.btnShareRoundCard?.addEventListener('click', () => downloadShareCard('ronda'));
els.btnSharePodiumCard?.addEventListener('click', () => downloadShareCard('podium'));

els.btnCreateRoom.addEventListener('click', () => {
  if (musicEngine.enabled) musicEngine.start();
  const name = getEffectivePlayerName();
  socket.emit('room:create', { name, avatar: state.selectedAvatar }, (res) => {
    if (!res?.ok) return showToast(res?.error || 'No se pudo crear la sala.');
    state.playerId = res.playerId;
    state.sessionToken = res.sessionToken;
    state.powerups = { doubleUsed: false, doubleArmed: false, shieldUsed: false, shieldArmed: false };
    saveSession({
      code: res.code,
      playerId: res.playerId,
      name: res.name,
      avatar: res.avatar,
      sessionToken: res.sessionToken
    });
  });
});

els.btnJoinRoom.addEventListener('click', () => {
  if (musicEngine.enabled) musicEngine.start();
  const name = getEffectivePlayerName();
  const code = els.roomCodeInput.value.trim().toUpperCase();
  const saved = loadSavedSession();
  const sameRoom = saved?.code === code;
  socket.emit('room:join', {
    code,
    name,
    avatar: state.selectedAvatar,
    playerId: sameRoom ? saved.playerId : null,
    sessionToken: sameRoom ? saved.sessionToken : null
  }, (res) => {
    if (!res?.ok) return showToast(res?.error || 'No se pudo entrar a la sala.');
    state.playerId = res.playerId;
    state.sessionToken = res.sessionToken;
    state.powerups = {
      doubleUsed: Boolean(res.usedDouble),
      doubleArmed: false,
      shieldUsed: Boolean(res.hasShield),
      shieldArmed: Boolean(res.hasShield)
    };
    state.selectedVoteId = res.votedTargetId || null;
    saveSession({
      code: res.code,
      playerId: res.playerId,
      name: res.name,
      avatar: res.avatar,
      sessionToken: res.sessionToken
    });
  });
});

els.btnCopyLink.addEventListener('click', async () => {
  if (!state.room) return;
  const url = `${window.location.origin}/?sala=${encodeURIComponent(state.room.code)}`;
  try {
    await navigator.clipboard.writeText(url);
    showToast('¡Link copiado! Mándalo por WhatsApp 🔥');
  } catch {
    showToast(`Código: ${state.room.code}`);
  }
});

els.roundsSelector.querySelectorAll('.pill-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (!isHost()) return;
    socket.emit('room:updateSettings', { totalRounds: Number(btn.dataset.rounds) });
  });
});

els.btnStartGame.addEventListener('click', () => {
  state.powerups = { doubleUsed: false, doubleArmed: false, shieldUsed: false, shieldArmed: false };
  state.selectedVoteId = null;
  socket.emit('game:start', {}, (res) => {
    if (res && !res.ok) showToast(res.error);
  });
});

els.btnForceReveal.addEventListener('click', () => socket.emit('game:forceReveal'));
els.btnNextRound.addEventListener('click', () => socket.emit('game:nextRound'));
els.btnPlayAgain.addEventListener('click', () => {
  state.powerups = { doubleUsed: false, doubleArmed: false, shieldUsed: false, shieldArmed: false };
  state.selectedVoteId = null;
  socket.emit('game:playAgain');
});

els.btnLeaveRoom.addEventListener('click', () => {
  clearInterval(state.roundTimerId);
  socket.emit('room:leave', {}, () => {
    clearSavedSession();
    state.room = null;
    state.playerId = null;
    state.sessionToken = null;
    state.selectedVoteId = null;
    els.topbarActions.classList.add('hidden');
    showScreen('home');
  });
});

socket.on('room:state', (room) => {
  const prevRound = state.room?.currentRound;
  const prevPhase = state.room?.phase;
  state.room = room;

  if (room.phase === 'voting' && (prevRound !== room.currentRound || prevPhase !== 'voting')) {
    state.selectedVoteId = null;
    state.powerups.doubleArmed = false;
    state.powerups.shieldArmed = false;
  }

  const me = room.players.find((p) => p.id === state.playerId);
  if (me) {
    state.powerups.doubleUsed = Boolean(me.usedDouble);
    state.powerups.shieldUsed = Boolean(me.hasShield);
  }

  els.topbarActions.classList.remove('hidden');
  els.roomPillCode.textContent = room.code;
  showScreen(room.phase);

  if (room.phase === 'lobby') renderLobby(room);
  else if (room.phase === 'voting') {
    syncRoundTimer(room);
    renderVoting(room);
  } else if (room.phase === 'results') renderResults(room);
  else if (room.phase === 'podium') renderPodium(room);
});

// Mini tutorial opcional post-intro
const tutorialModal = document.getElementById('tutorial-modal');
const tutorialPromptView = document.getElementById('tutorial-prompt-view');
const tutorialStepsView = document.getElementById('tutorial-steps-view');
const tutorialStepContent = document.getElementById('tutorial-step-content');
const tutorialDots = document.getElementById('tutorial-dots');
const tutorialDontShow = document.getElementById('tutorial-dont-show');
const btnOpenTutorialSteps = document.getElementById('btn-open-tutorial-steps');
const btnSkipTutorial = document.getElementById('btn-skip-tutorial');
const btnCloseTutorial = document.getElementById('btn-close-tutorial');
const btnPrevTutorial = document.getElementById('btn-prev-tutorial');
const btnNextTutorial = document.getElementById('btn-next-tutorial');

let tutorialStepIndex = 0;

function renderTutorialStep() {
  const step = TUTORIAL_STEPS[tutorialStepIndex] || TUTORIAL_STEPS[0];
  tutorialStepContent.innerHTML = `<h4>${step.title}</h4><p>${step.body}</p>`;
  tutorialDots.innerHTML = TUTORIAL_STEPS.map((_, idx) => (
    `<span class="tutorial-dot ${idx === tutorialStepIndex ? 'active' : ''}"></span>`
  )).join('');
  btnPrevTutorial.disabled = tutorialStepIndex === 0;
  btnNextTutorial.textContent = tutorialStepIndex === TUTORIAL_STEPS.length - 1 ? '¡Listo!' : 'Siguiente →';
}

function openTutorialModal(startDirectlyInSteps = false) {
  tutorialStepIndex = 0;
  tutorialPromptView.classList.toggle('hidden', startDirectlyInSteps);
  tutorialStepsView.classList.toggle('hidden', !startDirectlyInSteps);
  if (startDirectlyInSteps) renderTutorialStep();
  tutorialModal.classList.remove('hidden');
}

function closeTutorialModal() {
  if (tutorialDontShow?.checked) {
    try { localStorage.setItem(TUTORIAL_SKIP_KEY, '1'); } catch {}
  }
  tutorialModal.classList.add('hidden');
}

btnOpenTutorialSteps?.addEventListener('click', () => {
  tutorialPromptView.classList.add('hidden');
  tutorialStepsView.classList.remove('hidden');
  renderTutorialStep();
});
btnSkipTutorial?.addEventListener('click', closeTutorialModal);
btnCloseTutorial?.addEventListener('click', closeTutorialModal);
els.btnOpenTutorial?.addEventListener('click', () => openTutorialModal(true));

btnPrevTutorial?.addEventListener('click', () => {
  if (tutorialStepIndex > 0) {
    tutorialStepIndex -= 1;
    renderTutorialStep();
  }
});

btnNextTutorial?.addEventListener('click', () => {
  if (tutorialStepIndex < TUTORIAL_STEPS.length - 1) {
    tutorialStepIndex += 1;
    renderTutorialStep();
  } else {
    closeTutorialModal();
  }
});

// Legal & Cookies
const LEGAL_DOCS = {
  terms: {
    title: 'Términos y Condiciones',
    sections: [
      { heading: '1. Titularidad', body: '¿Quién se lanza esa? es una aplicación web recreativa desarrollada para Sandbox Agency.' },
      { heading: '2. Edad recomendada', body: 'Las categorías Rumba y Sin Filtro se recomiendan para mayores de 18 años.' }
    ]
  },
  privacy: {
    title: 'Política de Privacidad',
    sections: [
      { heading: '1. Datos mínimos', body: 'Solo se usa apodo, ficha e identificador temporal de sesión para sincronizar la mesa.' }
    ]
  },
  cookies: {
    title: 'Política de Cookies y Almacenamiento',
    sections: [
      { heading: '1. Almacenamiento esencial', body: 'Usamos almacenamiento local para reconexión temporal, preferencias de audio/música, región y aviso de privacidad.' }
    ]
  }
};

const legalModal = document.getElementById('legal-modal');
const legalModalTitle = document.getElementById('legal-modal-title');
const legalModalBody = document.getElementById('legal-modal-body');
const btnCloseLegal = document.getElementById('btn-close-legal');
const cookieBanner = document.getElementById('cookie-banner');
const btnCookieAccept = document.getElementById('btn-cookie-accept');

function openLegalModal(docKey) {
  const doc = LEGAL_DOCS[docKey];
  if (!doc) return;
  legalModalTitle.textContent = doc.title;
  legalModalBody.innerHTML = doc.sections.map((s) => `<h4>${s.heading}</h4><p>${s.body}</p>`).join('');
  legalModal.classList.remove('hidden');
}

document.querySelectorAll('[data-legal]').forEach((btn) => btn.addEventListener('click', () => openLegalModal(btn.dataset.legal)));
btnCloseLegal?.addEventListener('click', () => legalModal.classList.add('hidden'));
legalModal?.addEventListener('click', (e) => { if (e.target === legalModal) legalModal.classList.add('hidden'); });

const COOKIE_KEY = 'qle_cookie_notice_ok';
if (!localStorage.getItem(COOKIE_KEY)) cookieBanner?.classList.remove('hidden');
btnCookieAccept?.addEventListener('click', () => {
  localStorage.setItem(COOKIE_KEY, '1');
  cookieBanner?.classList.add('hidden');
});

// Intro / Splash Criollo (1 vez por pestaña) -> luego ofrece el mini tutorial
const vzlaIntro = document.getElementById('vzla-intro');
const introQuip = document.getElementById('intro-quip');
const introMeterFill = document.getElementById('intro-meter-fill');
const btnSkipIntro = document.getElementById('btn-skip-intro');

const INTRO_QUIPS = [
  'Calentando el budare y armando el chisme…',
  'Verificando si alguien trajo efectivo o puro Pago Móvil…',
  'Afilando los tequeños para rayar al grupo…',
  '¡Listo, mi pana! Ya se prendió esta vaina.'
];

let introDismissed = false;
let introTimers = [];

function maybeOfferTutorialAfterIntro() {
  let skip = false;
  try { skip = localStorage.getItem(TUTORIAL_SKIP_KEY) === '1'; } catch {}
  if (!skip) openTutorialModal(false);
}

function dismissVzlaIntro() {
  if (introDismissed || !vzlaIntro) return;
  introDismissed = true;
  try { sessionStorage.setItem(INTRO_SEEN_KEY, '1'); } catch {}
  introTimers.forEach((id) => clearTimeout(id));
  introTimers = [];
  vzlaIntro.classList.add('is-leaving');
  setTimeout(() => {
    vzlaIntro.remove();
    maybeOfferTutorialAfterIntro();
  }, 500);
}

function runVzlaIntro() {
  if (!vzlaIntro) {
    maybeOfferTutorialAfterIntro();
    return;
  }
  let seen = false;
  try { seen = sessionStorage.getItem(INTRO_SEEN_KEY) === '1'; } catch {}
  if (seen || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    vzlaIntro.remove();
    maybeOfferTutorialAfterIntro();
    return;
  }
  requestAnimationFrame(() => { if (introMeterFill) introMeterFill.style.width = '35%'; });
  introTimers.push(
    setTimeout(() => { if (introQuip) introQuip.textContent = INTRO_QUIPS[1]; if (introMeterFill) introMeterFill.style.width = '68%'; }, 850),
    setTimeout(() => { if (introQuip) introQuip.textContent = INTRO_QUIPS[2]; if (introMeterFill) introMeterFill.style.width = '92%'; }, 1750),
    setTimeout(() => { if (introQuip) introQuip.textContent = INTRO_QUIPS[3]; if (introMeterFill) introMeterFill.style.width = '100%'; }, 2450),
    setTimeout(() => dismissVzlaIntro(), 3050)
  );
}

btnSkipIntro?.addEventListener('click', dismissVzlaIntro);

initMeta();
runVzlaIntro();