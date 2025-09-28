/**
 * Session Manager - Handles multiple game sessions
 * Implements the Best Session-Based multiplayer system
 */

class SessionManager {
  constructor(io) {
    this.io = io;
    this.sessions = new Map();
    this.playerSessions = new Map(); // playerId -> sessionId
    this.sessionCounter = 0;
  }

  /**
   * Generate unique session ID
   */
  generateSessionId() {
    this.sessionCounter++;
    return `game_${this.sessionCounter}_${Date.now().toString(36)}`;
  }

  /**
   * Create a new game session
   */
  createSession(hostPlayer, sessionName, isPrivate = false) {
    const sessionId = this.generateSessionId();
    const session = {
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
  joinSession(sessionId, player) {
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
  leaveSession(playerId) {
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
  getSession(sessionId) {
    return this.sessions.get(sessionId) || null;
  }

  /**
   * Get player's current session
   */
  getPlayerSession(playerId) {
    const sessionId = this.playerSessions.get(playerId);
    if (!sessionId) return null;
    return this.sessions.get(sessionId) || null;
  }

  /**
   * Get all available sessions
   */
  getAvailableSessions() {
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
  updateSessionState(sessionId, updates) {
    const session = this.sessions.get(sessionId);
    if (!session) return;

    Object.assign(session, updates);
  }

  /**
   * Broadcast to session players
   */
  broadcastToSession(sessionId, event, data) {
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
  getSessionStats() {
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
  cleanupEmptySessions() {
    const emptySessions = Array.from(this.sessions.entries())
      .filter(([_, session]) => session.players.size === 0);
    
    emptySessions.forEach(([sessionId, _]) => {
      this.sessions.delete(sessionId);
      console.log(`🧹 Cleaned up empty session ${sessionId}`);
    });
  }
}

module.exports = { SessionManager };
