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
const DISCONNECT_GRACE_MS = 120_000;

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
const disconnectTimers = new Map();

function clearRoundTimer(code) {
  const timer = roomTimers.get(code);
  if (timer) {
    clearTimeout(timer);
    roomTimers.delete(code);
  }
}

function clearDisconnectTimer(key) {
  const timer = disconnectTimers.get(key);
  if (timer) {
    clearTimeout(timer);
    disconnectTimers.delete(key);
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

function getActiveHostSocketId(room) {
  if (room.hostPlayerId) {
    const hostPlayer = room.players.get(room.hostPlayerId);
    if (hostPlayer && hostPlayer.connected) {
      return hostPlayer.socketId;
    }
  }
  const connectedPlayer = Array.from(room.players.values()).find((p) => p.connected);
  if (connectedPlayer) {
    room.hostPlayerId = connectedPlayer.playerId;
    return connectedPlayer.socketId;
  }
  return room.hostId || null;
}

function serializeRoom(room) {
  const hostSocketId = getActiveHostSocketId(room);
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

function findExistingPlayer(room, { sessionToken, playerId, name }) {
  if (sessionToken) {
    for (const p of room.players.values()) {
      if (p.sessionToken === sessionToken) return p;
    }
  }
  if (playerId && room.players.has(playerId)) {
    return room.players.get(playerId);
  }
  if (name) {
    const normalized = String(name).trim().toLowerCase();
    for (const p of room.players.values()) {
      if (!p.connected && p.name.trim().toLowerCase() === normalized) {
        return p;
      }
    }
  }
  return null;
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
    cb?.({
      ok: true,
      code,
      playerId,
      sessionToken,
      name: cleanName,
      avatar: avatar || AVATARS[0]
    });
  });

  socket.on('room:join', ({ code, name, avatar, sessionToken, playerId: requestedPlayerId }, cb) => {
    const cleanCode = String(code || '').trim().toUpperCase();
    const room = rooms.get(cleanCode);
    if (!room) return cb?.({ ok: false, error: 'Esa sala no existe o ya cerró.' });

    const existing = findExistingPlayer(room, { sessionToken, playerId: requestedPlayerId, name });

    if (existing) {
      clearDisconnectTimer(`${room.code}:${existing.playerId}`);
      if (existing.socketId && existing.socketId !== socket.id) {
        socketToRoom.delete(existing.socketId);
      }
      existing.socketId = socket.id;
      existing.connected = true;
      if (!room.hostPlayerId || !room.players.get(room.hostPlayerId)?.connected) {
        room.hostPlayerId = existing.playerId;
      }
      socketToRoom.set(socket.id, { code: room.code, playerId: existing.playerId });
      socket.join(room.code);

      const myVote = room.votes.get(existing.playerId) || null;
      emitRoomState(room);
      return cb?.({
        ok: true,
        reconnected: true,
        code: room.code,
        playerId: existing.playerId,
        sessionToken: existing.sessionToken,
        name: existing.name,
        avatar: existing.avatar,
        usedDouble: room.usedDouble.has(existing.playerId),
        hasShield: room.shields.has(existing.playerId),
        votedTargetId: myVote?.targetPlayerId || null
      });
    }

    const newPlayerId = crypto.randomUUID();
    const newToken = crypto.randomUUID();
    const cleanName = String(name || 'Pana').trim().slice(0, 18) || 'Pana';

    room.players.set(newPlayerId, {
      playerId: newPlayerId,
      sessionToken: newToken,
      socketId: socket.id,
      name: cleanName,
      avatar: avatar || AVATARS[0],
      score: 0,
      connected: true
    });

    socketToRoom.set(socket.id, { code: room.code, playerId: newPlayerId });
    socket.join(room.code);
    emitRoomState(room);
    cb?.({
      ok: true,
      reconnected: false,
      code: room.code,
      playerId: newPlayerId,
      sessionToken: newToken,
      name: cleanName,
      avatar: avatar || AVATARS[0],
      usedDouble: false,
      hasShield: false,
      votedTargetId: null
    });
  });

  socket.on('room:updateSettings', (patch) => {
    const ref = socketToRoom.get(socket.id);
    if (!ref) return;
    const room = rooms.get(ref.code);
    if (!room || room.hostPlayerId !== ref.playerId || room.phase !== 'lobby') return;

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
    if (!room || room.hostPlayerId !== ref.playerId) return;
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
    emitRoomState(room);
  });

  socket.on('game:vote', ({ targetId, weight }) => {
    const ref = socketToRoom.get(socket.id);
    if (!ref) return;
    const room = rooms.get(ref.code);
    if (!room || room.phase !== 'voting') return;

    const target = room.players.get(targetId)
      || Array.from(room.players.values()).find((p) => p.socketId === targetId);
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
    if (!room || room.hostPlayerId !== ref.playerId) return;
    applyAutoVotesForNonVoters(room);
    revealRound(room);
  });

  socket.on('game:nextRound', () => {
    const ref = socketToRoom.get(socket.id);
    if (!ref) return;
    const room = rooms.get(ref.code);
    if (!room || room.hostPlayerId !== ref.playerId || room.phase !== 'results') return;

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
    if (!room || room.hostPlayerId !== ref.playerId) return;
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
      clearDisconnectTimer(`${ref.code}:${ref.playerId}`);
      const room = rooms.get(ref.code);
      if (room) {
        socket.leave(room.code);
        room.players.delete(ref.playerId);
        room.votes.delete(ref.playerId);
        room.shields.delete(ref.playerId);
        if (room.players.size === 0) {
          clearRoundTimer(room.code);
          rooms.delete(room.code);
        } else {
          if (room.hostPlayerId === ref.playerId) {
            const nextHost = Array.from(room.players.values()).find((p) => p.connected)
              || room.players.values().next().value;
            room.hostPlayerId = nextHost?.playerId || null;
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
    if (player && player.socketId === socket.id) {
      player.connected = false;
    }
    if (room.hostPlayerId === ref.playerId) {
      const nextHost = Array.from(room.players.values()).find((p) => p.connected);
      if (nextHost) room.hostPlayerId = nextHost.playerId;
    }
    emitRoomState(room);

    const timerKey = `${room.code}:${ref.playerId}`;
    clearDisconnectTimer(timerKey);
    const timer = setTimeout(() => {
      disconnectTimers.delete(timerKey);
      const currentRoom = rooms.get(room.code);
      if (!currentRoom) return;
      const currentPlayer = currentRoom.players.get(ref.playerId);
      if (!currentPlayer || currentPlayer.connected) return;
      currentRoom.players.delete(ref.playerId);
      currentRoom.votes.delete(ref.playerId);
      currentRoom.shields.delete(ref.playerId);
      if (currentRoom.players.size === 0) {
        clearRoundTimer(currentRoom.code);
        rooms.delete(currentRoom.code);
      } else {
        if (currentRoom.hostPlayerId === ref.playerId) {
          const nextHost = Array.from(currentRoom.players.values()).find((p) => p.connected)
            || currentRoom.players.values().next().value;
          currentRoom.hostPlayerId = nextHost?.playerId || null;
        }
        emitRoomState(currentRoom);
      }
    }, DISCONNECT_GRACE_MS);
    disconnectTimers.set(timerKey, timer);
  });
});

server.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});