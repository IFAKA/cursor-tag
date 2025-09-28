/**
 * Session Manager - Handles multiple game sessions
 * Implements the Best Session-Based multiplayer system
 */

import { Server } from 'socket.io';
import { Player } from '../../types/player';
import { GameStatus } from '../../types/game';
import { RoundState } from '../../types/round';

export interface GameSession {
  id: string;
  name: string;
  players: Map<string, Player>;
  gameStatus: GameStatus;
  roundState: RoundState;
  itPlayerId: string | null;
  powerUps: Map<string, any>;
  playerStats: Map<string, any>;
  createdAt: number;
  maxPlayers: number;
  isPrivate: boolean;
  hostId: string;
}

export class SessionManager {
  private io: Server;
  private sessions: Map<string, GameSession> = new Map();
  private playerSessions: Map<string, string> = new Map(); // playerId -> sessionId
  private sessionCounter: number = 0;

  constructor(io: Server) {
    this.io = io;
  }

  /**
   * Generate unique session ID
   */
  private generateSessionId(): string {
    this.sessionCounter++;
    return `game_${this.sessionCounter}_${Date.now().toString(36)}`;
  }

  /**
   * Create a new game session
   */
  public createSession(hostPlayer: Player, sessionName?: string, isPrivate: boolean = false): string {
    const sessionId = this.generateSessionId();
    const session: GameSession = {
      id: sessionId,
      name: sessionName || `Game ${this.sessionCounter}`,
      players: new Map(),
      gameStatus: 'waiting',
      roundState: {
        roundNumber: 1,
        startTime: Date.now(),
        endTime: Date.now() + (1 * 60 * 1000),
        duration: 1 * 60 * 1000,
        status: 'waiting',
        winner: null,
        statistics: [],
        breakTimeRemaining: 0,
        totalRounds: 5,
        isFinalRound: false,
      },
      itPlayerId: null,
      powerUps: new Map(),
      playerStats: new Map(),
      createdAt: Date.now(),
      maxPlayers: 20,
      isPrivate,
      hostId: hostPlayer.id,
    };

    // Add host player to session
    session.players.set(hostPlayer.id, hostPlayer);
    this.playerSessions.set(hostPlayer.id, sessionId);
    this.sessions.set(sessionId, session);

    console.log(`🎮 Created session ${sessionId} with host ${hostPlayer.name}`);
    return sessionId;
  }

  /**
   * Join an existing session
   */
  public joinSession(sessionId: string, player: Player): boolean {
    const session = this.sessions.get(sessionId);
    if (!session) {
      console.log(`❌ Session ${sessionId} not found`);
      return false;
    }

    if (session.players.size >= session.maxPlayers) {
      console.log(`❌ Session ${sessionId} is full`);
      return false;
    }

    if (session.gameStatus === 'playing') {
      console.log(`❌ Session ${sessionId} is already playing`);
      return false;
    }

    // Remove player from any existing session
    this.leaveSession(player.id);

    // Add player to new session
    session.players.set(player.id, player);
    this.playerSessions.set(player.id, sessionId);

    console.log(`👤 Player ${player.name} joined session ${sessionId}`);
    return true;
  }

  /**
   * Leave a session
   */
  public leaveSession(playerId: string): string | null {
    const sessionId = this.playerSessions.get(playerId);
    if (!sessionId) return null;

    const session = this.sessions.get(sessionId);
    if (!session) return null;

    // Remove player from session
    session.players.delete(playerId);
    this.playerSessions.delete(playerId);

    // If no players left, delete session
    if (session.players.size === 0) {
      this.sessions.delete(sessionId);
      console.log(`🗑️ Deleted empty session ${sessionId}`);
    } else {
      // If host left, assign new host
      if (session.hostId === playerId) {
        const newHost = Array.from(session.players.values())[0];
        session.hostId = newHost.id;
        console.log(`👑 New host: ${newHost.name} for session ${sessionId}`);
      }
    }

    console.log(`👋 Player ${playerId} left session ${sessionId}`);
    return sessionId;
  }

  /**
   * Get session by ID
   */
  public getSession(sessionId: string): GameSession | null {
    return this.sessions.get(sessionId) || null;
  }

  /**
   * Get player's current session
   */
  public getPlayerSession(playerId: string): GameSession | null {
    const sessionId = this.playerSessions.get(playerId);
    if (!sessionId) return null;
    return this.sessions.get(sessionId) || null;
  }

  /**
   * Get all available sessions
   */
  public getAvailableSessions(): Array<{
    id: string;
    name: string;
    playerCount: number;
    maxPlayers: number;
    gameStatus: GameStatus;
    createdAt: number;
    isPrivate: boolean;
  }> {
    return Array.from(this.sessions.values())
      .filter(session => !session.isPrivate && session.gameStatus === 'waiting')
      .map(session => ({
        id: session.id,
        name: session.name,
        playerCount: session.players.size,
        maxPlayers: session.maxPlayers,
        gameStatus: session.gameStatus,
        createdAt: session.createdAt,
        isPrivate: session.isPrivate,
      }))
      .sort((a, b) => b.createdAt - a.createdAt);
  }

  /**
   * Update session state
   */
  public updateSessionState(sessionId: string, updates: Partial<GameSession>): void {
    const session = this.sessions.get(sessionId);
    if (!session) return;

    Object.assign(session, updates);
  }

  /**
   * Broadcast to session players
   */
  public broadcastToSession(sessionId: string, event: string, data: any): void {
    const session = this.sessions.get(sessionId);
    if (!session) return;

    const playerIds = Array.from(session.players.keys());
    playerIds.forEach(playerId => {
      this.io.to(playerId).emit(event, data);
    });
  }

  /**
   * Get session statistics
   */
  public getSessionStats(): {
    totalSessions: number;
    activeSessions: number;
    waitingSessions: number;
    playingSessions: number;
    totalPlayers: number;
  } {
    const sessions = Array.from(this.sessions.values());
    return {
      totalSessions: sessions.length,
      activeSessions: sessions.filter(s => s.players.size > 0).length,
      waitingSessions: sessions.filter(s => s.gameStatus === 'waiting').length,
      playingSessions: sessions.filter(s => s.gameStatus === 'playing').length,
      totalPlayers: sessions.reduce((sum, s) => sum + s.players.size, 0),
    };
  }

  /**
   * Clean up empty sessions
   */
  public cleanupEmptySessions(): void {
    const emptySessions = Array.from(this.sessions.entries())
      .filter(([_, session]) => session.players.size === 0);
    
    emptySessions.forEach(([sessionId, _]) => {
      this.sessions.delete(sessionId);
      console.log(`🧹 Cleaned up empty session ${sessionId}`);
    });
  }
}
