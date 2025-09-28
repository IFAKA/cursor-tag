/**
 * Custom server for Socket.IO integration with Next.js
 * Phase 2: Core game logic, player management, and tag mechanics
 */

const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
const { Server } = require('socket.io');

// Basic game server for Phase 2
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

    // Phase 2 game state
    const players = new Map();
    let itPlayerId = null;
    let gameStatus = 'waiting';

    // Movement validation function
    function detectErraticMovement(movementHistory) {
      if (movementHistory.length < 5) return false;
      
      const recentMovements = movementHistory.slice(-5);
      const speeds = recentMovements.map(m => m.speed);
      const avgSpeed = speeds.reduce((a, b) => a + b, 0) / speeds.length;
      
      // Calculate speed variance (how much speeds vary)
      const variance = speeds.reduce((acc, speed) => acc + Math.pow(speed - avgSpeed, 2), 0) / speeds.length;
      const speedStdDev = Math.sqrt(variance);
      
      // Calculate direction changes
      let directionChanges = 0;
      for (let i = 1; i < recentMovements.length - 1; i++) {
        const prev = recentMovements[i - 1];
        const curr = recentMovements[i];
        const next = recentMovements[i + 1];
        
        const angle1 = Math.atan2(curr.position.y - prev.position.y, curr.position.x - prev.position.x);
        const angle2 = Math.atan2(next.position.y - curr.position.y, next.position.x - curr.position.x);
        
        const angleDiff = Math.abs(angle1 - angle2);
        if (angleDiff > Math.PI) {
          directionChanges += Math.PI * 2 - angleDiff;
        } else {
          directionChanges += angleDiff;
        }
      }
      
      // Detect erratic patterns:
      // 1. High speed variance (inconsistent speeds)
      // 2. Many direction changes (jittery movement)
      // 3. Very high average speed (unrealistic movement)
      const isHighVariance = speedStdDev > 0.8; // High speed inconsistency (more lenient)
      const isJittery = directionChanges > 5; // Many direction changes (more lenient)
      const isTooFast = avgSpeed > 3; // Unrealistically fast movement (more lenient)
      
      return isHighVariance || isJittery || isTooFast;
    }

    io.on('connection', (socket) => {
      console.log(`Player connected: ${socket.id}`);

      // Handle player join with validation
      socket.on('player:join', (data) => {
        // Basic validation
        if (!data.name || !data.deviceFingerprint) {
          socket.emit('game:error', {
            message: 'Invalid player data',
            code: 'INVALID_DATA',
          });
          return;
        }

        // Check if player already exists (rejoining)
        const existingPlayer = players.get(socket.id);
        let playerColor;
        
        if (existingPlayer) {
          // Preserve existing color for rejoining players
          playerColor = existingPlayer.color;
        } else {
          // Assign new color only for new players
          const colors = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff', '#ff8000', '#8000ff'];
          playerColor = colors[Math.floor(Math.random() * colors.length)];
        }

        const newPlayer = {
          id: socket.id,
          name: data.name.slice(0, 20) || `Player ${socket.id.slice(0, 6)}`,
          position: { x: 100, y: 100 },
          isIt: false,
          color: playerColor,
          lastActivity: Date.now(),
          clickCooldown: 0,
          powerUps: {
            clickRadius: false,
            invisibility: false,
            shield: false,
          },
          stats: {
            tags: 0,
            escapes: 0,
            timeAsIt: 0,
            powerUpsCollected: 0,
            joinTime: Date.now(),
          },
          deviceFingerprint: data.deviceFingerprint,
          connectionQuality: 'good',
          // Movement validation properties
          movementHistory: [],
          movementPenalty: 0,
          lastMoveTime: Date.now(),
        };

        players.set(socket.id, newPlayer);

        // Debug: Log current "it" player status
        console.log(`🔍 Player joined: ${players.size} players, "it" player: ${itPlayerId}`);

        // Update game status
        gameStatus = players.size >= 3 ? 'playing' : 'waiting';

        // Notify all clients
        io.emit('game:player_joined', {
          player: newPlayer,
          totalPlayers: players.size,
          gameStatus: gameStatus,
        });

        console.log(`Player ${socket.id} joined. Total players: ${players.size}`);
      });

      // Handle player movement with validation
      socket.on('player:move', (data) => {
        const player = players.get(socket.id);
        if (!player || !data.position) return;

        // Movement validation to prevent erratic behavior
        const now = Date.now();
        const timeDelta = now - (player.lastMoveTime || now);
        const distance = Math.sqrt(
          Math.pow(data.position.x - player.position.x, 2) + 
          Math.pow(data.position.y - player.position.y, 2)
        );
        
        // Calculate movement speed (pixels per millisecond)
        const speed = timeDelta > 0 ? distance / timeDelta : 0;
        
        // Store movement history for pattern detection
        if (!player.movementHistory) {
          player.movementHistory = [];
        }
        
        player.movementHistory.push({
          timestamp: now,
          position: { x: data.position.x, y: data.position.y },
          speed: speed
        });
        
        // Keep only last 10 movements for analysis
        if (player.movementHistory.length > 10) {
          player.movementHistory = player.movementHistory.slice(-10);
        }
        
        // Detect erratic movement patterns
        const isErratic = detectErraticMovement(player.movementHistory);
        
        if (isErratic) {
          // Apply movement penalty - slow down the player
          if (!player.movementPenalty) {
            player.movementPenalty = 0;
          }
          player.movementPenalty = Math.min(player.movementPenalty + 0.05, 0.8); // Max 80% slowdown (slower accumulation)
          
          // Apply penalty to movement
          const penaltyFactor = 1 - player.movementPenalty;
          const adjustedX = player.position.x + (data.position.x - player.position.x) * penaltyFactor;
          const adjustedY = player.position.y + (data.position.y - player.position.y) * penaltyFactor;
          
          player.position = { x: adjustedX, y: adjustedY };
        } else {
          // Normal movement - reduce penalty over time
          if (player.movementPenalty > 0) {
            player.movementPenalty = Math.max(player.movementPenalty - 0.08, 0); // Faster recovery
          }
          player.position = data.position;
        }
        
        player.lastActivity = Date.now();
        player.lastMoveTime = now;
        players.set(socket.id, player);
      });

      // Handle player click (tag attempt)
      socket.on('player:click', (data) => {
        const player = players.get(socket.id);
        if (!player || !player.isIt) return;
        
        // If player clicks during cooldown, reset cooldown to 500ms
        if (player.clickCooldown > 0) {
          console.log(`Player ${socket.id} clicked during cooldown, resetting to 500ms`);
          player.clickCooldown = 500;
          return;
        }

        // Find target player within 52px radius (for 48px players with tolerance)
        let targetPlayer = null;
        for (const [id, p] of players.entries()) {
          if (id === socket.id || p.isIt) continue;
          
          const distance = Math.sqrt(
            Math.pow(p.position.x - data.targetPosition.x, 2) +
            Math.pow(p.position.y - data.targetPosition.y, 2)
          );
          
          if (distance <= 52) { // Increased radius for 48px players (52px tolerance)
            targetPlayer = p;
            break;
          }
        }

        if (targetPlayer) {
          // Transfer "it" status
          player.isIt = false;
          targetPlayer.isIt = true;
          itPlayerId = targetPlayer.id;

          // Set cooldown for both players
          player.clickCooldown = 500;
          targetPlayer.clickCooldown = 500;

          // Update stats
          player.stats.tags++;
          targetPlayer.stats.timeAsIt = Date.now();

          // Broadcast tag event
          io.emit('game:tagged', {
            newItPlayer: targetPlayer.id,
            taggedPlayer: targetPlayer.id,
            taggerPlayer: socket.id,
            timestamp: Date.now(),
          });

          console.log(`Player ${socket.id} tagged player ${targetPlayer.id}`);
        } else {
          // Miss - apply cooldown to prevent spam clicking
          player.clickCooldown = 500; // 500ms cooldown for misses
          
          socket.emit('game:miss', {
            message: 'Miss! Try again',
            timestamp: Date.now(),
            clickPosition: data.targetPosition,
          });
        }
      });

      // Handle player leave
      socket.on('player:leave', () => {
        if (players.has(socket.id)) {
          const player = players.get(socket.id);
          
          // If the "it" player leaves, transfer to random active player
          if (itPlayerId === socket.id) {
            const activePlayers = Array.from(players.values()).filter(p => p.id !== socket.id);
            if (activePlayers.length > 0) {
              const randomPlayer = activePlayers[Math.floor(Math.random() * activePlayers.length)];
              randomPlayer.isIt = true;
              itPlayerId = randomPlayer.id;
              
              io.emit('game:it_transferred', {
                newItPlayer: randomPlayer.id,
                reason: 'previous_it_left',
              });
            }
          }

          players.delete(socket.id);
          gameStatus = players.size >= 3 ? 'playing' : 'waiting';

          io.emit('game:player_left', {
            playerId: socket.id,
            totalPlayers: players.size,
            gameStatus: gameStatus,
          });

          console.log(`Player ${socket.id} left. Total players: ${players.size}`);
        }
      });

      // Handle disconnect
      socket.on('disconnect', () => {
        if (players.has(socket.id)) {
          const player = players.get(socket.id);
          
          // If the "it" player leaves, transfer to random active player
          if (itPlayerId === socket.id) {
            const activePlayers = Array.from(players.values()).filter(p => p.id !== socket.id);
            if (activePlayers.length > 0) {
              const randomPlayer = activePlayers[Math.floor(Math.random() * activePlayers.length)];
              randomPlayer.isIt = true;
              itPlayerId = randomPlayer.id;
              
              io.emit('game:it_transferred', {
                newItPlayer: randomPlayer.id,
                reason: 'previous_it_left',
              });
            }
          }

          players.delete(socket.id);
          gameStatus = players.size >= 3 ? 'playing' : 'waiting';

          io.emit('game:player_left', {
            playerId: socket.id,
            totalPlayers: players.size,
            gameStatus: gameStatus,
          });

          console.log(`Player ${socket.id} left. Total players: ${players.size}`);
        }
      });
    });

    // Game loop for cooldowns and AFK detection
    setInterval(() => {
      const now = Date.now();
      const afkPlayers = [];

      // Update cooldowns and check for AFK players
      for (const [playerId, player] of players.entries()) {
        // Update cooldown
        if (player.clickCooldown > 0) {
          player.clickCooldown -= 16; // 60fps
          if (player.clickCooldown < 0) {
            player.clickCooldown = 0;
          }
        }

        // Check for AFK (10 seconds)
        if (now - player.lastActivity > 10000) {
          afkPlayers.push(playerId);
        }
      }

      // Remove AFK players
      afkPlayers.forEach(playerId => {
        const player = players.get(playerId);
        if (player) {
          // If the "it" player is AFK, transfer to random active player
          if (itPlayerId === playerId) {
            const activePlayers = Array.from(players.values()).filter(p => p.id !== playerId);
            if (activePlayers.length > 0) {
              const randomPlayer = activePlayers[Math.floor(Math.random() * activePlayers.length)];
              randomPlayer.isIt = true;
              itPlayerId = randomPlayer.id;
              
              io.emit('game:it_transferred', {
                newItPlayer: randomPlayer.id,
                reason: 'previous_it_afk',
              });
            }
          }

          players.delete(playerId);
          gameStatus = players.size >= 3 ? 'playing' : 'waiting';

          io.emit('game:player_afk_removed', {
            playerId,
            reason: 'inactive_for_10_seconds',
          });
          
          // Emit poof animation event
          io.emit('game:player_poof', {
            playerId,
            position: player.position,
            color: player.color,
          });
        }
      });

      // DYNAMIC "IT" PLAYER MANAGEMENT - Runs every frame
      if (players.size >= 3) {
        // If we have 3+ players but no "it" player, assign one
        if (itPlayerId === null) {
          console.log(`🔴 Assigning random "it" player - ${players.size} players, no "it" player`);
          const activePlayers = Array.from(players.values());
          const randomPlayer = activePlayers[Math.floor(Math.random() * activePlayers.length)];
          randomPlayer.isIt = true;
          itPlayerId = randomPlayer.id;
          console.log(`🔴 Assigned "${randomPlayer.id}" as "it" player`);
        }
        
        // If the current "it" player is no longer in the game, assign a new one
        if (itPlayerId && !players.has(itPlayerId)) {
          console.log(`🔴 "It" player left, assigning new one - ${players.size} players`);
          const activePlayers = Array.from(players.values());
          const randomPlayer = activePlayers[Math.floor(Math.random() * activePlayers.length)];
          randomPlayer.isIt = true;
          itPlayerId = randomPlayer.id;
          console.log(`🔴 Assigned "${randomPlayer.id}" as new "it" player`);
        }
      } else {
        // If we have less than 3 players, clear the "it" player
        if (itPlayerId !== null) {
          console.log(`🔴 Clearing "it" player - only ${players.size} players`);
          const currentItPlayer = players.get(itPlayerId);
          if (currentItPlayer) {
            currentItPlayer.isIt = false;
          }
          itPlayerId = null;
        }
      }

      // Broadcast game state
      io.emit('game:state', {
        players: Array.from(players.values()),
        itPlayerId: itPlayerId,
        gameStatus: gameStatus,
        timestamp: now,
      });
    }, 16); // 60fps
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
