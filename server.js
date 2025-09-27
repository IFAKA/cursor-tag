/**
 * Custom server for Socket.IO integration with Next.js
 * Phase 1: Basic cursor rendering and mouse tracking only
 */

const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
const { Server } = require('socket.io');
// Import the game server (we'll handle this differently for now)
const gameServer = {
  initialize: (httpServer) => {
    const { Server } = require('socket.io');
    const io = new Server(httpServer, {
      cors: {
        origin: process.env.NODE_ENV === 'production' ? false : ['http://localhost:3000'],
        methods: ['GET', 'POST'],
      },
      transports: ['websocket'],
    });

    // Basic Socket.IO setup for Phase 1
    const players = new Map();

    io.on('connection', (socket) => {
      console.log(`Player connected: ${socket.id}`);

      // Handle player join
      socket.on('player:join', () => {
        const colors = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff', '#ff8000', '#8000ff'];
        const randomColor = colors[Math.floor(Math.random() * colors.length)];

        const newPlayer = {
          id: socket.id,
          position: { x: 100, y: 100 },
          color: randomColor,
          lastActivity: Date.now(),
        };

        players.set(socket.id, newPlayer);

        // Notify all clients about the new player
        io.emit('game:player_joined', {
          player: newPlayer,
          totalPlayers: players.size,
        });

        console.log(`Player ${socket.id} joined. Total players: ${players.size}`);
      });

      // Handle player movement
      socket.on('player:move', (data) => {
        const player = players.get(socket.id);
        if (player) {
          player.position = data.position;
          player.lastActivity = Date.now();
          players.set(socket.id, player);

          // Broadcast updated game state to all clients
          io.emit('game:state', {
            players: Array.from(players.values()),
            timestamp: Date.now(),
          });
        }
      });

      // Handle player leave
      socket.on('player:leave', () => {
        if (players.has(socket.id)) {
          players.delete(socket.id);

          // Notify all clients about the player leaving
          io.emit('game:player_left', {
            playerId: socket.id,
            totalPlayers: players.size,
          });

          console.log(`Player ${socket.id} left. Total players: ${players.size}`);
        }
      });

      // Handle disconnect
      socket.on('disconnect', () => {
        if (players.has(socket.id)) {
          players.delete(socket.id);

          // Notify all clients about the player leaving
          io.emit('game:player_left', {
            playerId: socket.id,
            totalPlayers: players.size,
          });

          console.log(`Player ${socket.id} left. Total players: ${players.size}`);
        }
      });
    });

    // Update game state every 60fps (16ms)
    setInterval(() => {
      io.emit('game:state', {
        players: Array.from(players.values()),
        timestamp: Date.now(),
      });
    }, 16);
  }
};

const dev = process.env.NODE_ENV !== 'production';
const hostname = 'localhost';
const port = process.env.PORT || 3000;

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url, true);
      await handle(req, res, parsedUrl);
    } catch (err) {
      console.error('Error occurred handling', req.url, err);
      res.statusCode = 500;
      res.end('internal server error');
    }
  });

  // Initialize Socket.IO server
  gameServer.initialize(httpServer);

  httpServer.listen(port, (err) => {
    if (err) throw err;
    console.log(`> Ready on http://${hostname}:${port}`);
  });
});
