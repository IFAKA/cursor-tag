/**
 * Game Manager - Core game state management for Phase 2
 * Handles game state, player management, and core game mechanics
 */

import { Server } from 'socket.io';
import { PlayerManager } from './playerManager';
import { GameState, GameStatus, Position } from '../../types/game';
import { Player } from '../../types/player';

export class GameManager {
  private io: Server;
  private gameState: GameState;
  private playerManager: PlayerManager;
  private gameLoop: NodeJS.Timeout | null = null;
  private afkCheckInterval: NodeJS.Timeout | null = null;

  constructor(io: Server) {
    this.io = io;
    this.gameState = {
      id: 'main-game',
      players: new Map(),
      itPlayerId: null,
      gameStatus: 'waiting',
      powerUps: [],
      gameStartTime: Date.now(),
      lastActivity: Date.now(),
    };
    this.playerManager = new PlayerManager();
    this.initializeGameLoop();
    this.initializeAfkCheck();
  }

  /**
   * Handle player joining the game
   */
  handlePlayerJoin(socketId: string, playerData: { name: string; deviceFingerprint: string }): void {
    try {
      const newPlayer = this.playerManager.createPlayer(socketId, playerData);
      
      // Add player to game state
      this.gameState.players.set(socketId, newPlayer);
      
      // New players automatically become "it" (Phase 2 rule)
      if (this.gameState.itPlayerId === null) {
        this.gameState.itPlayerId = socketId;
        newPlayer.isIt = true;
      }

      // Update game status based on player count
      this.updateGameStatus();

      // Broadcast player joined event
      this.io.emit('game:player_joined', {
        player: newPlayer,
        totalPlayers: this.gameState.players.size,
        gameStatus: this.gameState.gameStatus,
      });

      console.log(`Player ${socketId} joined. Total players: ${this.gameState.players.size}`);
    } catch (error) {
      console.error('Error handling player join:', error);
      this.io.to(socketId).emit('game:error', {
        message: 'Failed to join game',
        code: 'JOIN_FAILED',
      });
    }
  }

  /**
   * Handle player movement
   */
  handlePlayerMove(socketId: string, position: Position): void {
    const player = this.gameState.players.get(socketId);
    if (!player) return;

    // Update player position and activity
    player.position = position;
    player.lastActivity = Date.now();
    this.gameState.players.set(socketId, player);

    // Broadcast updated game state
    this.broadcastGameState();
  }

  /**
   * Handle player click (tag attempt)
   */
  handlePlayerClick(socketId: string, targetPosition: Position, timestamp: number): void {
    const player = this.gameState.players.get(socketId);
    if (!player) return;

    // Check if player is "it" and not on cooldown
    if (!player.isIt || player.clickCooldown > 0) {
      return;
    }

    // Find target player within 20px radius
    const targetPlayer = this.findTargetPlayer(targetPosition);
    if (targetPlayer) {
      this.handleTag(socketId, targetPlayer.id);
    } else {
      // Miss - broadcast to all players so everyone can see the animation
      const player = this.gameState.players.get(socketId);
      this.io.emit('game:miss', {
        message: 'Miss! Try again',
        timestamp: Date.now(),
        clickPosition: targetPosition,
        position: player?.position || { x: 0, y: 0 }, // Add position like cooldown events
        playerId: socketId, // Include player ID so others know who missed
      });
    }
  }

  /**
   * Handle player leaving the game
   */
  handlePlayerLeave(socketId: string): void {
    const player = this.gameState.players.get(socketId);
    if (!player) return;

    // Release player color for reuse
    this.playerManager.releasePlayerColor(player.color);

    // If the "it" player leaves, transfer to random active player
    if (this.gameState.itPlayerId === socketId) {
      this.transferItPlayer();
    }

    // Remove player from game state
    this.gameState.players.delete(socketId);
    this.updateGameStatus();

    // Broadcast player left event
    this.io.emit('game:player_left', {
      playerId: socketId,
      totalPlayers: this.gameState.players.size,
      gameStatus: this.gameState.gameStatus,
    });

    console.log(`Player ${socketId} left. Total players: ${this.gameState.players.size}`);
  }

  /**
   * Handle successful tag
   */
  private handleTag(taggerId: string, targetId: string): void {
    const tagger = this.gameState.players.get(taggerId);
    const target = this.gameState.players.get(targetId);

    if (!tagger || !target) return;

    // Transfer "it" status
    tagger.isIt = false;
    target.isIt = true;
    this.gameState.itPlayerId = targetId;

    // Set cooldown for both players
    tagger.clickCooldown = 500; // 500ms cooldown
    target.clickCooldown = 500;

    // Update stats
    tagger.stats.tags++;
    target.stats.timeAsIt = Date.now();

    // Broadcast tag event
    this.io.emit('game:tagged', {
      newItPlayer: targetId,
      taggedPlayer: targetId,
      taggerPlayer: taggerId,
      timestamp: Date.now(),
    });

    console.log(`Player ${taggerId} tagged player ${targetId}`);
  }

  /**
   * Find target player within 20px radius
   */
  private findTargetPlayer(targetPosition: Position): Player | null {
    for (const player of Array.from(this.gameState.players.values())) {
      if (player.isIt) continue; // Can't tag yourself

      const distance = Math.sqrt(
        Math.pow(player.position.x - targetPosition.x, 2) +
        Math.pow(player.position.y - targetPosition.y, 2)
      );

      if (distance <= 20) { // 20px tag distance
        return player;
      }
    }
    return null;
  }

  /**
   * Transfer "it" player to random active player
   */
  private transferItPlayer(): void {
    const activePlayers = Array.from(this.gameState.players.values());
    if (activePlayers.length > 0) {
      const randomPlayer = activePlayers[Math.floor(Math.random() * activePlayers.length)];
      randomPlayer.isIt = true;
      this.gameState.itPlayerId = randomPlayer.id;
      
      this.io.emit('game:it_transferred', {
        newItPlayer: randomPlayer.id,
        reason: 'previous_it_left',
      });
    }
  }

  /**
   * Update game status based on player count
   */
  private updateGameStatus(): void {
    const playerCount = this.gameState.players.size;
    
    if (playerCount < 3) {
      this.gameState.gameStatus = 'waiting';
    } else if (playerCount >= 3) {
      this.gameState.gameStatus = 'playing';
    }
  }

  /**
   * Broadcast current game state to all clients
   */
  private broadcastGameState(): void {
    this.io.emit('game:state', {
      players: Array.from(this.gameState.players.values()),
      itPlayerId: this.gameState.itPlayerId,
      gameStatus: this.gameState.gameStatus,
      timestamp: Date.now(),
    });
  }

  /**
   * Initialize game loop for real-time updates
   */
  private initializeGameLoop(): void {
    this.gameLoop = setInterval(() => {
      this.updateCooldowns();
      this.broadcastGameState();
    }, 16); // 60fps
  }

  /**
   * Update player cooldowns
   */
  private updateCooldowns(): void {
    for (const player of Array.from(this.gameState.players.values())) {
      if (player.clickCooldown > 0) {
        player.clickCooldown -= 16; // Reduce by 16ms (60fps)
        if (player.clickCooldown < 0) {
          player.clickCooldown = 0;
        }
      }
    }
  }

  /**
   * Initialize AFK check for inactive players
   */
  private initializeAfkCheck(): void {
    this.afkCheckInterval = setInterval(() => {
      this.checkAfkPlayers();
    }, 5000); // Check every 5 seconds
  }

  /**
   * Check for AFK players and remove them
   */
  private checkAfkPlayers(): void {
    const now = Date.now();
    const afkPlayers: string[] = [];

    for (const [playerId, player] of Array.from(this.gameState.players.entries())) {
      if (now - player.lastActivity > 30000) { // 30 seconds AFK timeout
        afkPlayers.push(playerId);
      }
    }

    // Remove AFK players
    afkPlayers.forEach(playerId => {
      this.handlePlayerLeave(playerId);
      
      this.io.emit('game:player_afk_removed', {
        playerId,
        reason: 'inactive_for_30_seconds',
      });
    });
  }

  /**
   * Get current game state
   */
  getGameState(): GameState {
    return this.gameState;
  }

  /**
   * Cleanup resources
   */
  cleanup(): void {
    if (this.gameLoop) {
      clearInterval(this.gameLoop);
    }
    if (this.afkCheckInterval) {
      clearInterval(this.afkCheckInterval);
    }
  }
}
