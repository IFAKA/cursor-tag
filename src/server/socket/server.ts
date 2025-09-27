/**
 * Socket.IO server setup for the Cursor Tag Game
 * Phase 2: Core game logic, player management, and tag mechanics
 */

import { Server as SocketIOServer } from 'socket.io';
import { Server as HTTPServer } from 'http';
import { SocketEvents } from '@/types/socket';
import { Player, Position } from '@/types/player';
import { GameState } from '@/types/game';

class GameServer {
  private io: SocketIOServer<SocketEvents, SocketEvents> | null = null;
  private players: Map<string, Player> = new Map();
  private gameState: GameState = {
    id: 'main-game',
    players: new Map(),
    itPlayerId: null,
    gameStatus: 'waiting',
    powerUps: [],
    gameStartTime: Date.now(),
    lastActivity: Date.now(),
  };

  initialize(httpServer: HTTPServer): SocketIOServer<SocketEvents, SocketEvents> {
    this.io = new SocketIOServer(httpServer, {
      cors: {
        origin: process.env.NODE_ENV === 'production' ? false : ['http://localhost:3000'],
        methods: ['GET', 'POST'],
      },
      transports: ['websocket'],
    });

    this.setupEventHandlers();
    this.startGameLoop();

    return this.io;
  }

  private setupEventHandlers(): void {
    if (!this.io) return;

    this.io.on('connection', (socket) => {
      console.log(`Player connected: ${socket.id}`);

      // Handle player join
      socket.on('player:join', () => {
        this.handlePlayerJoin(socket);
      });

      // Handle player movement
      socket.on('player:move', (data) => {
        this.handlePlayerMove(socket.id, data.position);
      });

      // Handle player leave
      socket.on('player:leave', () => {
        this.handlePlayerLeave(socket.id);
      });

      // Handle disconnect
      socket.on('disconnect', () => {
        this.handlePlayerLeave(socket.id);
      });
    });
  }

  private handlePlayerJoin(socket: any): void {
    const playerId = socket.id;
    const colors = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff', '#ff8000', '#8000ff'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];

    const newPlayer: Player = {
      id: playerId,
      name: `Player ${playerId.slice(0, 6)}`,
      position: { x: 100, y: 100 }, // Default starting position
      isIt: false,
      color: randomColor,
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
      deviceFingerprint: 'default',
      connectionQuality: 'good',
    };

    this.players.set(playerId, newPlayer);
    this.updateGameState();

    // Notify all clients about the new player
    this.io?.emit('game:player_joined', {
      player: newPlayer,
      totalPlayers: this.players.size,
      gameStatus: this.gameState.gameStatus,
    });

    console.log(`Player ${playerId} joined. Total players: ${this.players.size}`);
  }

  private handlePlayerMove(playerId: string, position: Position): void {
    const player = this.players.get(playerId);
    if (!player) return;

    // Update player position
    player.position = position;
    player.lastActivity = Date.now();
    this.players.set(playerId, player);

    // Broadcast updated game state to all clients
    this.updateGameState();
  }

  private handlePlayerLeave(playerId: string): void {
    if (this.players.has(playerId)) {
      this.players.delete(playerId);
      this.updateGameState();

      // Notify all clients about the player leaving
      this.io?.emit('game:player_left', {
        playerId,
        totalPlayers: this.players.size,
        gameStatus: this.gameState.gameStatus,
      });

      console.log(`Player ${playerId} left. Total players: ${this.players.size}`);
    }
  }

  private updateGameState(): void {
    this.gameState.players = this.players;
    this.gameState.lastActivity = Date.now();

    // Broadcast game state to all connected clients
    this.io?.emit('game:state', {
      players: Array.from(this.players.values()),
      itPlayerId: this.gameState.itPlayerId,
      gameStatus: this.gameState.gameStatus,
      timestamp: Date.now(),
    });
  }

  private startGameLoop(): void {
    // Update game state every 60fps (16ms)
    setInterval(() => {
      this.updateGameState();
    }, 16);
  }

  getGameState(): GameState {
    return this.gameState;
  }

  getPlayerCount(): number {
    return this.players.size;
  }
}

// Create a singleton instance
const gameServer = new GameServer();

export default gameServer;
