const path = require('path');
const crypto = require('crypto');
const http = require('http');
const express = require('express');
const { Server } = require('socket.io');

let questionsModule;
try {
  questionsModule = require('./data/questions');
} catch {
  questionsModule = require('./questions');
}
const { CATEGORIES, QUESTIONS, AVATARS } = questionsModule;

const PORT = Number(process.env.PORT) || 3000;
const ROUND_DURATION_MS = 30_000;
const DISCONNECT_GRACE_MS = 120_000;
const ROOM_IDLE_TTL_MS = 60 * 60 * 1000;
const MAX_ROOMS = 200;
const MAX_CONNECTIONS_PER_IP = 15;
const TRUST_PROXY_HOPS = Number(process.env.TRUST_PROXY_HOPS ?? 1);
const ALLOWED_REACTIONS = new Set(['😂', '🚩', '💀', '🍻', '🔥']);
const AVATAR_BY_ID = new Map(AVATARS.map((a) => [a.id, a]));
const ROOM_PREFIXES = ['AREPA', 'TEQUE', 'RUMBA', 'CHIGU', 'PARGO'];

const IS_RENDER = Boolean(
  process.env.RENDER ||
  process.env.RENDER_SERVICE_ID ||
  process.env.RENDER_EXTERNAL_HOSTNAME
);

const RENDER_HOST = String(process.env.RENDER_EXTERNAL_HOSTNAME || '')
  .trim()
  .toLowerCase();

const RENDER_ORIGIN = String(
  process.env.RENDER_EXTERNAL_URL || (RENDER_HOST ? `https://${RENDER_HOST}` : '')
)
  .trim()
  .toLowerCase()
  .replace(/\/+$/, '');

function parseCsvSet(envValue) {
  return new Set(
    String(envValue || '')
      .split(',')
      .map((s) => s.trim().toLowerCase().replace(/\/+$/, ''))
      .filter(Boolean)
  );
}

const EXPLICIT_HOSTS = process.env.ALLOWED_HOSTS ? parseCsvSet(process.env.ALLOWED_HOSTS) : null;
const EXPLICIT_ORIGINS = process.env.ALLOWED_ORIGINS ? parseCsvSet(process.env.ALLOWED_ORIGINS) : null;

function normalizeHost(rawHost) {
  return String(rawHost || '').trim().toLowerCase();
}

function isHostAllowed(rawHost) {
  const host = normalizeHost(rawHost);
  if (!host) return false;

  if (EXPLICIT_HOSTS && EXPLICIT_HOSTS.size > 0) {
    return EXPLICIT_HOSTS.has(host);
  }

  const localHosts = new Set([`localhost:${PORT}`, `127.0.0.1:${PORT}`, 'localhost', '127.0.0.1']);
  if (localHosts.has(host)) return true;

  if (IS_RENDER) {
    if (RENDER_HOST && host === RENDER_HOST) return true;
    const hostnameOnly = host.split(':')[0];
    if (hostnameOnly.endsWith('.onrender.com')) return true;
  }

  return false;
}

function isOriginAllowed(rawOrigin) {
  if (!rawOrigin) return true;
  const origin = String(rawOrigin).trim().toLowerCase().replace(/\/+$/, '');

  if (EXPLICIT_ORIGINS && EXPLICIT_ORIGINS.size > 0) {
    return EXPLICIT_ORIGINS.has(origin);
  }

  const localOrigins = new Set([
    `http://localhost:${PORT}`,
    `http://127.0.0.1:${PORT}`,
    'http://localhost',
    'http://127.0.0.1'
  ]);
  if (localOrigins.has(origin)) return true;

  if (IS_RENDER) {
    if (RENDER_ORIGIN && origin === RENDER_ORIGIN) return true;
    try {
      const parsed = new URL(origin);
      if (parsed.protocol === 'https:' && parsed.hostname.endsWith('.onrender.com')) {
        return true;
      }
    } catch {
      return false;
    }
  }

  return false;
}

function sanitizeAvatar(input) {
  if (input && typeof input === 'object' && AVATAR_BY_ID.has(input.id)) {
    return AVATAR_BY_ID.get(input.id);
  }
  if (typeof input === 'string' && AVATAR_BY_ID.has(input)) {
    return AVATAR_BY_ID.get(input);
  }
  return AVATARS[0];
}

function sanitizeName(input, fallback) {
  if (typeof input !== 'string') return fallback;
  const cleaned = input.replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, 18);
  return cleaned || fallback;
}

function sanitizeCustomCard(input) {
  if (typeof input !== 'string') return '';
  return input.replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, 110);
}

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = crypto.randomInt(0, i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

class SocketRateLimiter {
  constructor(windowMs = 5_000, maxEvents = 25) {
    this.windowMs = windowMs;
    this.maxEvents = maxEvents;
    this.buckets = new Map();
  }

  allow(socketId) {
    const now = Date.now();
    const entry = this.buckets.get(socketId);
    if (!entry || now - entry.windowStart >= this.windowMs) {
      this.buckets.set(socketId, { windowStart: now, count: 1 });
      return true;
    }
    entry.count += 1;
    return entry.count <= this.maxEvents;
  }

  clear(socketId) {
    this.buckets.delete(socketId);
  }
}

class GameEngine {
  constructor(io) {
    this.io = io;
    this.rooms = new Map();
    this.socketToRoom = new Map();
    this.roundTimers = new Map();
    this.disconnectTimers = new Map();
  }

  generateRoomCode() {
    for (let i = 0; i < 30; i += 1) {
      const prefix = ROOM_PREFIXES[crypto.randomInt(0, ROOM_PREFIXES.length)];
      const num = crypto.randomInt(10, 99);
      const code = `${prefix}-${num}`;
      if (!this.rooms.has(code)) return code;
    }
    let fallback = '';
    do {
      fallback = `SALA-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    } while (this.rooms.has(fallback));
    return fallback;
  }

  clearRoundTimer(code) {
    const timer = this.roundTimers.get(code);
    if (timer) {
      clearTimeout(timer);
      this.roundTimers.delete(code);
    }
  }

  clearDisconnectTimer(key) {
    const timer = this.disconnectTimers.get(key);
    if (timer) {
      clearTimeout(timer);
      this.disconnectTimers.delete(key);
    }
  }

  getActiveHostSocketId(room) {
    if (room.hostPlayerId) {
      const host = room.players.get(room.hostPlayerId);
      if (host?.connected) return host.socketId;
    }
    const connected = Array.from(room.players.values()).find((p) => p.connected);
    if (connected) {
      room.hostPlayerId = connected.playerId;
      return connected.socketId;
    }
    return room.hostId || null;
  }

  serializeRoom(room) {
    const hostSocketId = this.getActiveHostSocketId(room);
    room.hostId = hostSocketId;

    const players = Array.from(room.players.values()).map((p) => ({
      id: p.playerId,
      socketId: p.socketId,
      name: p.name,
      avatar: p.avatar,
      score: p.score,
      connected: p.connected,
      hasVoted: room.votes.has(p.playerId),
      usedDouble: room.usedDouble.has(p.playerId),
      usedShield: room.usedShield.has(p.playerId),
      hasShield: room.shields.has(p.playerId)
    }));

    return {
      code: room.code,
      hostId: room.hostPlayerId,
      hostSocketId,
      phase: room.phase,
      settings: room.settings,
      customCardsCount: room.customCards.length,
      currentRound: room.currentRound,
      totalRounds: room.totalRounds,
      roundEndsAt: room.roundEndsAt || null,
      currentQuestion: room.currentQuestion,
      votedCount: room.votes.size,
      players,
      lastResults: room.phase === 'results' ? room.lastResults : null
    };
  }

  emitRoomState(room) {
    room.lastActivityAt = Date.now();
    this.io.to(room.code).emit('room:state', this.serializeRoom(room));
  }

  buildDeck(room) {
    const base = room.settings.category === 'all'
      ? QUESTIONS
      : QUESTIONS.filter((q) => q.category === room.settings.category);

    const customPool = room.customCards.map((text, idx) => ({
      id: `custom-${idx}-${crypto.randomBytes(4).toString('hex')}`,
      category: 'custom',
      text
    }));

    const combined = [...shuffle(customPool), ...shuffle(base.length ? base : QUESTIONS)];
    const targetCount = Math.min(room.settings.totalRounds, combined.length);
    return shuffle(combined.slice(0, Math.max(1, targetCount)));
  }

  pickAutoTarget(room, voterPlayerId) {
    const active = Array.from(room.players.values()).filter(
      (p) => p.connected !== false && p.playerId !== voterPlayerId
    );
    const pool = active.length
      ? active
      : Array.from(room.players.values()).filter((p) => p.playerId !== voterPlayerId);
    if (!pool.length) return null;
    return pool[crypto.randomInt(0, pool.length)];
  }

  applyAutoVotes(room) {
    const active = Array.from(room.players.values()).filter((p) => p.connected !== false);
    for (const player of active) {
      if (room.votes.has(player.playerId)) continue;
      const target = this.pickAutoTarget(room, player.playerId);
      if (!target) continue;
      room.votes.set(player.playerId, {
        targetPlayerId: target.playerId,
        weight: 1,
        autoVoted: true
      });
    }
  }

  revealRound(room) {
    if (room.phase !== 'voting') return;
    this.clearRoundTimer(room.code);
    room.roundEndsAt = null;

    const tally = new Map();
    const voteDetails = [];

    for (const [voterId, vote] of room.votes.entries()) {
      const voter = room.players.get(voterId);
      const target = room.players.get(vote.targetPlayerId);
      if (!voter || !target) continue;

      const weight = vote.weight === 2 ? 2 : 1;
      tally.set(target.playerId, (tally.get(target.playerId) || 0) + weight);
      voteDetails.push({
        voterId: voter.playerId,
        voterName: voter.name,
        voterAvatar: voter.avatar,
        targetId: target.playerId,
        targetName: target.name,
        targetAvatar: target.avatar,
        weight,
        autoVoted: Boolean(vote.autoVoted)
      });
    }

    const breakdown = Array.from(room.players.values())
      .map((p) => ({
        playerId: p.playerId,
        name: p.name,
        avatar: p.avatar,
        votes: tally.get(p.playerId) || 0
      }))
      .sort((a, b) => b.votes - a.votes);

    const maxVotes = breakdown.length ? breakdown[0].votes : 0;
    const winners = maxVotes > 0 ? breakdown.filter((b) => b.votes === maxVotes) : [];

    for (const w of winners) {
      const player = room.players.get(w.playerId);
      if (!player) continue;
      const penalty = room.shields.has(player.playerId) ? 1 : 0;
      player.score += Math.max(0, 1 - penalty);
    }

    room.shields.clear();
    room.lastResults = { maxVotes, winners, breakdown, voteDetails };
    room.phase = 'results';
    this.emitRoomState(room);
  }

  scheduleRoundTimer(room) {
    this.clearRoundTimer(room.code);
    room.roundEndsAt = Date.now() + ROUND_DURATION_MS;

    const timer = setTimeout(() => {
      const current = this.rooms.get(room.code);
      if (!current || current.phase !== 'voting') return;
      this.applyAutoVotes(current);
      this.revealRound(current);
    }, ROUND_DURATION_MS);

    this.roundTimers.set(room.code, timer);
  }

  findExistingPlayer(room, { sessionToken }) {
    if (typeof sessionToken === 'string' && sessionToken.length >= 16) {
      for (const p of room.players.values()) {
        if (p.sessionToken === sessionToken) return p;
      }
    }
    return null;
  }

  removePlayerFromRoom(room, playerId) {
    this.clearDisconnectTimer(`${room.code}:${playerId}`);
    room.players.delete(playerId);
    room.votes.delete(playerId);
    room.shields.delete(playerId);

    if (room.players.size === 0) {
      this.clearRoundTimer(room.code);
      this.rooms.delete(room.code);
      return;
    }

    if (room.hostPlayerId === playerId) {
      const nextHost = Array.from(room.players.values()).find((p) => p.connected)
        || room.players.values().next().value;
      room.hostPlayerId = nextHost?.playerId || null;
    }
    this.emitRoomState(room);
  }

  createRoom(socket, payload = {}, cb) {
    if (this.rooms.size >= MAX_ROOMS) {
      if (typeof cb === 'function') cb({ ok: false, error: 'El servidor está lleno en este momento. Intenta en unos minutos.' });
      return;
    }

    const code = this.generateRoomCode();
    const playerId = crypto.randomUUID();
    const sessionToken = crypto.randomUUID();
    const cleanName = sanitizeName(payload.name, 'Anfitrión');
    const avatar = sanitizeAvatar(payload.avatar);

    const room = {
      code,
      hostPlayerId: playerId,
      hostId: socket.id,
      phase: 'lobby',
      settings: { category: 'all', totalRounds: 10 },
      customCards: [],
      deck: [],
      currentRound: 0,
      totalRounds: 10,
      roundEndsAt: null,
      currentQuestion: null,
      votes: new Map(),
      shields: new Set(),
      usedShield: new Set(),
      usedDouble: new Set(),
      lastResults: null,
      lastActivityAt: Date.now(),
      players: new Map()
    };

    room.players.set(playerId, {
      playerId,
      sessionToken,
      socketId: socket.id,
      name: cleanName,
      avatar,
      score: 0,
      connected: true
    });

    this.rooms.set(code, room);
    this.socketToRoom.set(socket.id, { code, playerId });
    socket.join(code);

    this.emitRoomState(room);
    if (typeof cb === 'function') {
      cb({ ok: true, code, playerId, sessionToken, name: cleanName, avatar });
    }
  }

  joinRoom(socket, payload = {}, cb) {
    const cleanCode = String(payload.code || '').trim().toUpperCase();
    const room = this.rooms.get(cleanCode);
    if (!room) {
      if (typeof cb === 'function') cb({ ok: false, error: 'Esa sala no existe o ya cerró.' });
      return;
    }

    const existing = this.findExistingPlayer(room, payload);
    if (existing) {
      this.clearDisconnectTimer(`${room.code}:${existing.playerId}`);
      if (existing.socketId && existing.socketId !== socket.id) {
        this.socketToRoom.delete(existing.socketId);
      }
      existing.socketId = socket.id;
      existing.connected = true;
      if (!room.hostPlayerId || !room.players.get(room.hostPlayerId)?.connected) {
        room.hostPlayerId = existing.playerId;
      }

      this.socketToRoom.set(socket.id, { code: room.code, playerId: existing.playerId });
      socket.join(room.code);
      const myVote = room.votes.get(existing.playerId) || null;
      this.emitRoomState(room);

      if (typeof cb === 'function') {
        cb({
          ok: true,
          reconnected: true,
          code: room.code,
          playerId: existing.playerId,
          sessionToken: existing.sessionToken,
          name: existing.name,
          avatar: existing.avatar,
          usedDouble: room.usedDouble.has(existing.playerId),
          usedShield: room.usedShield.has(existing.playerId),
          hasShield: room.shields.has(existing.playerId),
          votedTargetId: myVote?.targetPlayerId || null
        });
      }
      return;
    }

    if (room.players.size >= 32) {
      if (typeof cb === 'function') cb({ ok: false, error: 'La sala alcanzó el límite de jugadores.' });
      return;
    }

    const newPlayerId = crypto.randomUUID();
    const newToken = crypto.randomUUID();
    const cleanName = sanitizeName(payload.name, 'Pana');
    const avatar = sanitizeAvatar(payload.avatar);

    room.players.set(newPlayerId, {
      playerId: newPlayerId,
      sessionToken: newToken,
      socketId: socket.id,
      name: cleanName,
      avatar,
      score: 0,
      connected: true
    });

    this.socketToRoom.set(socket.id, { code: room.code, playerId: newPlayerId });
    socket.join(room.code);
    this.emitRoomState(room);

    if (typeof cb === 'function') {
      cb({
        ok: true,
        reconnected: false,
        code: room.code,
        playerId: newPlayerId,
        sessionToken: newToken,
        name: cleanName,
        avatar,
        usedDouble: false,
        usedShield: false,
        hasShield: false,
        votedTargetId: null
      });
    }
  }
}

function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', TRUST_PROXY_HOPS);
  app.use(express.json({ limit: '16kb' }));

  app.get('/health', (req, res) => {
    res.setHeader('Cache-Control', 'no-store, private');
    res.status(200).json({ ok: true, status: 'ok' });
  });

  app.use((req, res, next) => {
    const host = req.headers.host;
    const origin = req.headers.origin;

    if (!isHostAllowed(host)) {
      return res.status(400).json({ ok: false, error: 'Host no válido.' });
    }

    if (origin && !isOriginAllowed(origin)) {
      return res.status(403).json({ ok: false, error: 'Origen no permitido.' });
    }

    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader(
      'Content-Security-Policy',
      [
        "default-src 'self'",
        "script-src 'self'",
        "style-src 'self' https://fonts.googleapis.com 'unsafe-inline'",
        "font-src 'self' https://fonts.gstatic.com",
        "img-src 'self' data: blob:",
        "connect-src 'self' ws: wss:"
      ].join('; ')
    );

    const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
    if (isHttps) {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }

    if (req.path.startsWith('/api/') || req.path === '/health') {
      res.setHeader('Cache-Control', 'no-store, private');
      res.setHeader('Vary', 'Origin');
    }

    return next();
  });

  app.use(express.static(path.join(__dirname, 'public'), {
    etag: true,
    maxAge: '1h',
    setHeaders(res, filePath) {
      if (filePath.endsWith('.html')) {
        res.setHeader('Cache-Control', 'no-cache');
      }
    }
  }));

  app.get('/api/meta', (req, res) => {
    res.json({ categories: CATEGORIES, avatars: AVATARS });
  });

  app.use((req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.status(404).json({ ok: false, error: 'Recurso no encontrado.' });
  });

  app.use((err, req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    const status = err?.status || 500;
    res.status(status).json({ ok: false, error: 'Error interno del servidor.' });
  });

  return app;
}

const app = createApp();
const server = http.createServer(app);
const io = new Server(server, {
  maxHttpBufferSize: 64_000,
  allowRequest(req, callback) {
    const hostOk = isHostAllowed(req.headers.host);
    const originOk = isOriginAllowed(req.headers.origin);
    callback(null, hostOk && originOk);
  }
});

const engine = new GameEngine(io);
const rateLimiter = new SocketRateLimiter(5_000, 30);
const createRoomLimiter = new SocketRateLimiter(60_000, 6);
const connectionsByIp = new Map();

function getClientIp(req) {
  if (TRUST_PROXY_HOPS > 0) {
    const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
    if (forwarded) return forwarded;
  }
  return req.socket?.remoteAddress || 'unknown';
}

setInterval(() => {
  const now = Date.now();
  for (const [code, room] of engine.rooms.entries()) {
    if (now - (room.lastActivityAt || 0) >= ROOM_IDLE_TTL_MS) {
      engine.clearRoundTimer(code);
      for (const playerId of room.players.keys()) {
        engine.clearDisconnectTimer(`${code}:${playerId}`);
      }
      engine.rooms.delete(code);
    }
  }
}, 5 * 60 * 1000).unref();

io.use((socket, next) => {
  const ip = getClientIp(socket.request);
  const current = connectionsByIp.get(ip) || 0;
  if (current >= MAX_CONNECTIONS_PER_IP) {
    return next(new Error('too_many_connections'));
  }
  socket.data.clientIp = ip;
  connectionsByIp.set(ip, current + 1);
  return next();
});

io.on('connection', (socket) => {
  socket.use(([event], next) => {
    if (!rateLimiter.allow(socket.id)) {
      return next(new Error('rate_limit_exceeded'));
    }
    return next();
  });

  socket.on('room:create', (payload, cb) => {
    const ip = socket.data.clientIp || 'unknown';
    if (!createRoomLimiter.allow(ip)) {
      if (typeof cb === 'function') cb({ ok: false, error: 'Demasiadas salas creadas. Espera un momento.' });
      return;
    }
    engine.createRoom(socket, payload || {}, cb);
  });
  socket.on('room:join', (payload, cb) => engine.joinRoom(socket, payload || {}, cb));

  socket.on('room:updateSettings', (patch) => {
    const ref = engine.socketToRoom.get(socket.id);
    if (!ref || !patch || typeof patch !== 'object') return;
    const room = engine.rooms.get(ref.code);
    if (!room || room.hostPlayerId !== ref.playerId || room.phase !== 'lobby') return;

    if (patch.category === 'all' || Object.prototype.hasOwnProperty.call(CATEGORIES, patch.category)) {
      room.settings.category = patch.category;
    }
    const rounds = Number(patch.totalRounds);
    if ([5, 10, 15, 20].includes(rounds)) {
      room.settings.totalRounds = rounds;
    }
    engine.emitRoomState(room);
  });

  socket.on('room:addCustomCard', (payload) => {
    const ref = engine.socketToRoom.get(socket.id);
    if (!ref || !payload || typeof payload !== 'object') return;
    const room = engine.rooms.get(ref.code);
    const clean = sanitizeCustomCard(payload.text);
    if (!room || clean.length < 8 || room.customCards.length >= 30) return;

    room.customCards.push(clean);
    engine.emitRoomState(room);
  });

  socket.on('game:start', (_, cb) => {
    const ref = engine.socketToRoom.get(socket.id);
    if (!ref) return;
    const room = engine.rooms.get(ref.code);
    if (!room || room.hostPlayerId !== ref.playerId) return;
    if (room.players.size < 2) {
      if (typeof cb === 'function') cb({ ok: false, error: 'Se necesitan al menos 2 jugadores.' });
      return;
    }

    room.deck = engine.buildDeck(room);
    room.totalRounds = Math.min(room.settings.totalRounds, room.deck.length);
    room.currentRound = 1;
    room.currentQuestion = room.deck[0];
    room.votes.clear();
    room.shields.clear();
    room.usedShield.clear();
    room.usedDouble.clear();
    room.lastResults = null;
    for (const p of room.players.values()) p.score = 0;
    room.phase = 'voting';

    engine.scheduleRoundTimer(room);
    engine.emitRoomState(room);
    if (typeof cb === 'function') cb({ ok: true });
  });

  socket.on('game:useShield', () => {
    const ref = engine.socketToRoom.get(socket.id);
    if (!ref) return;
    const room = engine.rooms.get(ref.code);
    if (!room || room.phase !== 'voting' || room.usedShield.has(ref.playerId)) return;
    room.usedShield.add(ref.playerId);
    room.shields.add(ref.playerId);
    engine.emitRoomState(room);
  });

  socket.on('game:vote', (payload) => {
    const ref = engine.socketToRoom.get(socket.id);
    if (!ref || !payload || typeof payload !== 'object') return;
    const room = engine.rooms.get(ref.code);
    if (!room || room.phase !== 'voting') return;

    const targetId = typeof payload.targetId === 'string' ? payload.targetId : '';
    const target = room.players.get(targetId)
      || Array.from(room.players.values()).find((p) => p.socketId === targetId);
    if (!target) return;

    let finalWeight = 1;
    if (payload.weight === 2 && !room.usedDouble.has(ref.playerId)) {
      room.usedDouble.add(ref.playerId);
      finalWeight = 2;
    }

    room.votes.set(ref.playerId, {
      targetPlayerId: target.playerId,
      weight: finalWeight,
      autoVoted: false
    });

    const activeCount = Array.from(room.players.values()).filter((p) => p.connected).length;
    if (activeCount > 0 && room.votes.size >= activeCount) {
      engine.revealRound(room);
    } else {
      engine.emitRoomState(room);
    }
  });

  socket.on('game:forceReveal', () => {
    const ref = engine.socketToRoom.get(socket.id);
    if (!ref) return;
    const room = engine.rooms.get(ref.code);
    if (!room || room.hostPlayerId !== ref.playerId) return;
    engine.applyAutoVotes(room);
    engine.revealRound(room);
  });

  socket.on('game:nextRound', () => {
    const ref = engine.socketToRoom.get(socket.id);
    if (!ref) return;
    const room = engine.rooms.get(ref.code);
    if (!room || room.hostPlayerId !== ref.playerId || room.phase !== 'results') return;

    if (room.currentRound >= room.totalRounds) {
      engine.clearRoundTimer(room.code);
      room.roundEndsAt = null;
      room.phase = 'podium';
      engine.emitRoomState(room);
      return;
    }

    room.currentRound += 1;
    room.currentQuestion = room.deck[room.currentRound - 1] || QUESTIONS[0];
    room.votes.clear();
    room.shields.clear();
    room.lastResults = null;
    room.phase = 'voting';

    engine.scheduleRoundTimer(room);
    engine.emitRoomState(room);
  });

  socket.on('game:playAgain', () => {
    const ref = engine.socketToRoom.get(socket.id);
    if (!ref) return;
    const room = engine.rooms.get(ref.code);
    if (!room || room.hostPlayerId !== ref.playerId) return;
    engine.clearRoundTimer(room.code);
    room.roundEndsAt = null;
    room.phase = 'lobby';
    room.votes.clear();
    room.shields.clear();
    room.usedShield.clear();
    room.usedDouble.clear();
    room.lastResults = null;
    engine.emitRoomState(room);
  });

  socket.on('game:react', (payload) => {
    const ref = engine.socketToRoom.get(socket.id);
    if (!ref || !payload || typeof payload !== 'object') return;
    const room = engine.rooms.get(ref.code);
    if (!room) return;
    const player = room.players.get(ref.playerId);
    if (!player || !ALLOWED_REACTIONS.has(payload.emoji)) return;

    io.to(room.code).emit('game:react', {
      emoji: payload.emoji,
      playerName: player.name,
      avatar: player.avatar?.emoji || '🫓'
    });
  });

  socket.on('room:leave', (_, cb) => {
    const ref = engine.socketToRoom.get(socket.id);
    engine.socketToRoom.delete(socket.id);
    if (ref) {
      const room = engine.rooms.get(ref.code);
      if (room) {
        socket.leave(room.code);
        engine.removePlayerFromRoom(room, ref.playerId);
      }
    }
    if (typeof cb === 'function') cb({ ok: true });
  });

  socket.on('disconnect', () => {
    rateLimiter.clear(socket.id);
    const ip = socket.data.clientIp;
    if (ip) {
      const count = (connectionsByIp.get(ip) || 1) - 1;
      if (count <= 0) connectionsByIp.delete(ip);
      else connectionsByIp.set(ip, count);
    }
    const ref = engine.socketToRoom.get(socket.id);
    engine.socketToRoom.delete(socket.id);
    if (!ref) return;
    const room = engine.rooms.get(ref.code);
    if (!room) return;

    const player = room.players.get(ref.playerId);
    if (player && player.socketId === socket.id) player.connected = false;

    if (room.hostPlayerId === ref.playerId) {
      const nextHost = Array.from(room.players.values()).find((p) => p.connected);
      if (nextHost) room.hostPlayerId = nextHost.playerId;
    }
    engine.emitRoomState(room);

    const timerKey = `${room.code}:${ref.playerId}`;
    engine.clearDisconnectTimer(timerKey);
    const timer = setTimeout(() => {
      engine.disconnectTimers.delete(timerKey);
      const currentRoom = engine.rooms.get(room.code);
      const currentPlayer = currentRoom?.players.get(ref.playerId);
      if (!currentRoom || !currentPlayer || currentPlayer.connected) return;
      engine.removePlayerFromRoom(currentRoom, ref.playerId);
    }, DISCONNECT_GRACE_MS);

    engine.disconnectTimers.set(timerKey, timer);
  });
});

server.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});