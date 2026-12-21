const path = require('path');
const crypto = require('crypto');
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;
const ROUND_DURATION_MS = 30_000;

const CATEGORIES = {
  panas: { id: 'panas', name: 'Panas', emoji: '🤙', description: 'Anécdotas y mañas del grupo' },
  rumba: { id: 'rumba', name: 'Rumba', emoji: '🍻', description: 'Farra, tragos y rescates' },
  sinfiltro: { id: 'sinfiltro', name: 'Sin filtro', emoji: '🔥', description: 'Preguntas pesadas y verdades' },
  criollo: { id: 'criollo', name: 'Criollo', emoji: '🫓', description: 'Cultura, comida y locuras VE' }
};

const AVATARS = [
  { id: 'arepa', emoji: '🫓', label: 'Arepa' },
  { id: 'empanada', emoji: '🥟', label: 'Empanada' },
  { id: 'tequeno', emoji: '🥖', label: 'Tequeño' },
  { id: 'guacamaya', emoji: '🦜', label: 'Guacamaya' },
  { id: 'chiguire', emoji: '🦫', label: 'Chigüire' },
  { id: 'cafe', emoji: '☕', label: 'Guayoyo' },
  { id: 'tambor', emoji: '🥁', label: 'Tambor' },
  { id: 'palma', emoji: '🌴', label: 'Palma' },
  { id: 'candela', emoji: '🔥', label: 'Candela' },
  { id: 'birra', emoji: '🍺', label: 'Birra' }
];

const QUESTIONS = [
  { category: 'panas', text: '¿Quién es más probable que diga "ya voy saliendo" y ni se haya bañado?' },
  { category: 'panas', text: '¿Quién desaparece del grupo por 3 meses y vuelve como si nada?' },
  { category: 'rumba', text: '¿Quién termina abrazando a un desconocido a las 3 de la mañana?' },
  { category: 'rumba', text: '¿Quién promete no tomar más y abre la primera ronda?' },
  { category: 'sinfiltro', text: '¿Quién revisa el chat borrado apenas puede?' },
  { category: 'sinfiltro', text: '¿Quién inventa la excusa más elaborada para no ir a una reunión?' },
  { category: 'criollo', text: '¿Quién pide pago móvil y dice "ya te cayó" sin haber transferido?' },
  { category: 'criollo', text: '¿Quién se come el último tequeño de la bandeja sin preguntar?' }
];

const rooms = new Map();
const socketToRoom = new Map();
const roomTimers = new Map();

function clearRoundTimer(code) {
  const timer = roomTimers.get(code);
  if (timer) {
    clearTimeout(timer);
    roomTimers.delete(code);
  }
}

function generateCode() {
  const prefixes = ['AREPA', 'TEQUE', 'RUMBA', 'CHIGU', 'PARGO'];
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  const num = Math.floor(10 + Math.random() * 89);
  return `${prefix}-${num}`;
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function serializeRoom(room) {
  const players = Array.from(room.players.values()).map((p) => ({
    id: p.socketId,
    name: p.name,
    avatar: p.avatar,
    score: p.score,
    connected: p.connected,
    hasVoted: room.votes.has(p.playerId)
  }));

  let lastResults = null;
  if (room.phase === 'results' && room.lastResults) {
    lastResults = room.lastResults;
  }

  return {
    code: room.code,
    hostId: room.hostId,
    phase: room.phase,
    settings: room.settings,
    customCardsCount: room.customCards.length,
    currentRound: room.currentRound,
    totalRounds: room.totalRounds,
    roundEndsAt: room.roundEndsAt || null,
    currentQuestion: room.currentQuestion,
    votedCount: room.votes.size,
    players,
    lastResults
  };
}

function emitRoomState(room) {
  io.to(room.code).emit('room:state', serializeRoom(room));
}

function buildDeck(room) {
  const base = room.settings.category === 'all'
    ? QUESTIONS
    : QUESTIONS.filter((q) => q.category === room.settings.category);

  const customPool = room.customCards.map((text, idx) => ({
    id: `custom-${idx}-${Date.now()}`,
    category: 'custom',
    text
  }));

  const combined = [...shuffle(customPool), ...shuffle(base.length ? base : QUESTIONS)];
  const targetCount = Math.min(room.settings.totalRounds, combined.length);
  return shuffle(combined.slice(0, Math.max(1, targetCount)));
}

function pickAutoTarget(room, voterPlayerId) {
  const activeCandidates = Array.from(room.players.values()).filter(
    (p) => p.connected !== false && p.playerId !== voterPlayerId
  );
  const pool = activeCandidates.length
    ? activeCandidates
    : Array.from(room.players.values()).filter((p) => p.playerId !== voterPlayerId);
  if (!pool.length) return null;
  return pool[Math.floor(Math.random() * pool.length)];
}

function applyAutoVotesForNonVoters(room) {
  const activePlayers = Array.from(room.players.values()).filter((p) => p.connected !== false);
  for (const player of activePlayers) {
    if (room.votes.has(player.playerId)) continue;
    const target = pickAutoTarget(room, player.playerId);
    if (!target) continue;
    room.votes.set(player.playerId, {
      targetPlayerId: target.playerId,
      weight: 1,
      autoVoted: true
    });
  }
}

function revealRound(room) {
  if (room.phase !== 'voting') return;

  clearRoundTimer(room.code);
  room.roundEndsAt = null;

  const tally = new Map();
  const voteDetails = [];

  for (const [voterPlayerId, vote] of room.votes.entries()) {
    const voter = room.players.get(voterPlayerId);
    const target = room.players.get(vote.targetPlayerId);
    if (!voter || !target) continue;

    const weight = vote.weight === 2 ? 2 : 1;
    tally.set(target.playerId, (tally.get(target.playerId) || 0) + weight);

    voteDetails.push({
      voterName: voter.name,
      voterAvatar: voter.avatar,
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
    const shieldPenalty = room.shields.has(player.playerId) ? 1 : 0;
    const delta = Math.max(0, 1 - shieldPenalty);
    player.score += delta;
  }

  room.shields.clear();
  room.lastResults = {
    maxVotes,
    winners,
    breakdown,
    voteDetails
  };
  room.phase = 'results';
  emitRoomState(room);
}

function scheduleRoundTimer(room) {
  clearRoundTimer(room.code);
  room.roundEndsAt = Date.now() + ROUND_DURATION_MS;

  const timer = setTimeout(() => {
    const current = rooms.get(room.code);
    if (!current || current.phase !== 'voting') return;
    applyAutoVotesForNonVoters(current);
    revealRound(current);
  }, ROUND_DURATION_MS);

  roomTimers.set(room.code, timer);
}

app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/meta', (req, res) => {
  res.json({ categories: CATEGORIES, avatars: AVATARS });
});

io.on('connection', (socket) => {
  socket.on('room:create', ({ name, avatar }, cb) => {
    let code = generateCode();
    while (rooms.has(code)) code = generateCode();

    const playerId = crypto.randomUUID();
    const sessionToken = crypto.randomUUID();
    const cleanName = String(name || 'Anfitrión').trim().slice(0, 18) || 'Anfitrión';

    const room = {
      code,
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
      usedDouble: new Set(),
      lastResults: null,
      players: new Map()
    };

    room.players.set(playerId, {
      playerId,
      sessionToken,
      socketId: socket.id,
      name: cleanName,
      avatar: avatar || AVATARS[0],
      score: 0,
      connected: true
    });

    rooms.set(code, room);
    socketToRoom.set(socket.id, { code, playerId });
    socket.join(code);

    emitRoomState(room);
    cb?.({ ok: true, code, playerId, sessionToken });
  });

  socket.on('room:join', ({ code, name, avatar, sessionToken }, cb) => {
    const cleanCode = String(code || '').trim().toUpperCase();
    const room = rooms.get(cleanCode);
    if (!room) return cb?.({ ok: false, error: 'Esa sala no existe o ya cerró.' });

    let existing = null;
    if (sessionToken) {
      for (const p of room.players.values()) {
        if (p.sessionToken === sessionToken) {
          existing = p;
          break;
        }
      }
    }

    if (existing) {
      existing.socketId = socket.id;
      existing.connected = true;
      if (!room.hostId || !room.players.get(room.hostId)?.connected) {
        room.hostId = socket.id;
      }
      socketToRoom.set(socket.id, { code: room.code, playerId: existing.playerId });
      socket.join(room.code);
      emitRoomState(room);
      return cb?.({ ok: true, code: room.code, playerId: existing.playerId, sessionToken: existing.sessionToken });
    }

    const playerId = crypto.randomUUID();
    const newToken = crypto.randomUUID();
    const cleanName = String(name || 'Pana').trim().slice(0, 18) || 'Pana';

    room.players.set(playerId, {
      playerId,
      sessionToken: newToken,
      socketId: socket.id,
      name: cleanName,
      avatar: avatar || AVATARS[0],
      score: 0,
      connected: true
    });

    socketToRoom.set(socket.id, { code: room.code, playerId });
    socket.join(room.code);
    emitRoomState(room);
    cb?.({ ok: true, code: room.code, playerId, sessionToken: newToken });
  });

  socket.on('room:updateSettings', (patch) => {
    const ref = socketToRoom.get(socket.id);
    if (!ref) return;
    const room = rooms.get(ref.code);
    if (!room || room.hostId !== socket.id || room.phase !== 'lobby') return;

    if (patch?.category && (patch.category === 'all' || CATEGORIES[patch.category])) {
      room.settings.category = patch.category;
    }
    if (patch?.totalRounds && [5, 10, 15, 20].includes(Number(patch.totalRounds))) {
      room.settings.totalRounds = Number(patch.totalRounds);
    }
    emitRoomState(room);
  });

  socket.on('room:addCustomCard', ({ text }) => {
    const ref = socketToRoom.get(socket.id);
    if (!ref) return;
    const room = rooms.get(ref.code);
    const clean = String(text || '').trim().slice(0, 110);
    if (!room || clean.length < 8 || room.customCards.length >= 30) return;

    room.customCards.push(clean);
    emitRoomState(room);
  });

  socket.on('game:start', (_, cb) => {
    const ref = socketToRoom.get(socket.id);
    if (!ref) return;
    const room = rooms.get(ref.code);
    if (!room || room.hostId !== socket.id) return;
    if (room.players.size < 2) return cb?.({ ok: false, error: 'Se necesitan al menos 2 jugadores.' });

    room.deck = buildDeck(room);
    room.totalRounds = Math.min(room.settings.totalRounds, room.deck.length);
    room.currentRound = 1;
    room.currentQuestion = room.deck[0];
    room.votes.clear();
    room.shields.clear();
    room.usedDouble.clear();
    room.lastResults = null;
    for (const p of room.players.values()) p.score = 0;
    room.phase = 'voting';

    scheduleRoundTimer(room);
    emitRoomState(room);
    cb?.({ ok: true });
  });

  socket.on('game:useShield', () => {
    const ref = socketToRoom.get(socket.id);
    if (!ref) return;
    const room = rooms.get(ref.code);
    if (!room || room.phase !== 'voting') return;
    room.shields.add(ref.playerId);
  });

  socket.on('game:vote', ({ targetId, weight }) => {
    const ref = socketToRoom.get(socket.id);
    if (!ref) return;
    const room = rooms.get(ref.code);
    if (!room || room.phase !== 'voting') return;

    const target = Array.from(room.players.values()).find((p) => p.socketId === targetId);
    if (!target) return;

    let finalWeight = 1;
    if (weight === 2 && !room.usedDouble.has(ref.playerId)) {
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
      revealRound(room);
    } else {
      emitRoomState(room);
    }
  });

  socket.on('game:forceReveal', () => {
    const ref = socketToRoom.get(socket.id);
    if (!ref) return;
    const room = rooms.get(ref.code);
    if (!room || room.hostId !== socket.id) return;
    applyAutoVotesForNonVoters(room);
    revealRound(room);
  });

  socket.on('game:nextRound', () => {
    const ref = socketToRoom.get(socket.id);
    if (!ref) return;
    const room = rooms.get(ref.code);
    if (!room || room.hostId !== socket.id || room.phase !== 'results') return;

    if (room.currentRound >= room.totalRounds) {
      clearRoundTimer(room.code);
      room.roundEndsAt = null;
      room.phase = 'podium';
      emitRoomState(room);
      return;
    }

    room.currentRound += 1;
    room.currentQuestion = room.deck[room.currentRound - 1] || QUESTIONS[0];
    room.votes.clear();
    room.shields.clear();
    room.lastResults = null;
    room.phase = 'voting';

    scheduleRoundTimer(room);
    emitRoomState(room);
  });

  socket.on('game:playAgain', () => {
    const ref = socketToRoom.get(socket.id);
    if (!ref) return;
    const room = rooms.get(ref.code);
    if (!room || room.hostId !== socket.id) return;
    clearRoundTimer(room.code);
    room.roundEndsAt = null;
    room.phase = 'lobby';
    room.votes.clear();
    room.shields.clear();
    room.usedDouble.clear();
    room.lastResults = null;
    emitRoomState(room);
  });

  socket.on('game:react', ({ emoji }) => {
    const ref = socketToRoom.get(socket.id);
    if (!ref) return;
    const room = rooms.get(ref.code);
    if (!room) return;
    const player = room.players.get(ref.playerId);
    const allowed = ['😂', '🚩', '💀', '🍻', '🔥'];
    if (!player || !allowed.includes(emoji)) return;

    io.to(room.code).emit('game:react', {
      emoji,
      playerName: player.name,
      avatar: player.avatar?.emoji || '🫓'
    });
  });

  socket.on('room:leave', (_, cb) => {
    const ref = socketToRoom.get(socket.id);
    socketToRoom.delete(socket.id);
    if (ref) {
      const room = rooms.get(ref.code);
      if (room) {
        socket.leave(room.code);
        room.players.delete(ref.playerId);
        if (room.players.size === 0) {
          clearRoundTimer(room.code);
          rooms.delete(room.code);
        } else {
          if (room.hostId === socket.id) {
            const nextHost = room.players.values().next().value;
            if (nextHost) room.hostId = nextHost.socketId;
          }
          emitRoomState(room);
        }
      }
    }
    cb?.({ ok: true });
  });

  socket.on('disconnect', () => {
    const ref = socketToRoom.get(socket.id);
    socketToRoom.delete(socket.id);
    if (!ref) return;
    const room = rooms.get(ref.code);
    if (!room) return;
    const player = room.players.get(ref.playerId);
    if (player) player.connected = false;
    if (room.hostId === socket.id) {
      const nextHost = Array.from(room.players.values()).find((p) => p.connected);
      if (nextHost) room.hostId = nextHost.socketId;
    }
    emitRoomState(room);
  });
});

server.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});