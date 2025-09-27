/**
 * Core Game Logic - Phase 2 implementation
 * Handles game mechanics, validation, and core gameplay rules
 */

import { Position } from '../types/game';

export const GAME_CONFIG = {
  maxPlayers: 20,
  minPlayers: 3,
  tagCooldown: 500, // 500ms cooldown
  afkTimeout: 30000, // 30 seconds
  powerUpSpawnRate: 0.1, // 10% chance per second (Phase 3)
  gameAreaWidth: 1200,
  gameAreaHeight: 800,
  tagDistance: 20, // 20px radius for tag detection
  maxSpeed: 1000, // pixels per second
};

export const CURSOR_CONFIG = {
  size: 16,
  clickRadius: 20,
  maxSpeed: 1000, // pixels per second
  colors: [
    '#3B82F6', // Blue
    '#EF4444', // Red
    '#10B981', // Green
    '#F59E0B', // Yellow
    '#8B5CF6', // Purple
    '#F97316', // Orange
    '#06B6D4', // Cyan
    '#84CC16', // Lime
  ],
};

/**
 * Calculate distance between two positions
 */
export function calculateDistance(pos1: Position, pos2: Position): number {
  return Math.sqrt(
    Math.pow(pos1.x - pos2.x, 2) + Math.pow(pos1.y - pos2.y, 2)
  );
}

/**
 * Check if a click is within tag distance of a player
 */
export function isWithinTagDistance(clickPosition: Position, playerPosition: Position): boolean {
  return calculateDistance(clickPosition, playerPosition) <= GAME_CONFIG.tagDistance;
}

/**
 * Validate player position is within game bounds
 */
export function validatePosition(position: Position): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (typeof position.x !== 'number' || typeof position.y !== 'number') {
    errors.push('Position must have valid x and y coordinates');
  }

  if (position.x < 0 || position.x > GAME_CONFIG.gameAreaWidth) {
    errors.push('X position is out of bounds');
  }

  if (position.y < 0 || position.y > GAME_CONFIG.gameAreaHeight) {
    errors.push('Y position is out of bounds');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Check if player movement is valid (anti-cheat)
 */
export function validateMovement(
  oldPosition: Position,
  newPosition: Position,
  timeDelta: number
): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (timeDelta <= 0) {
    errors.push('Invalid time delta');
    return { isValid: false, errors };
  }

  const distance = calculateDistance(oldPosition, newPosition);
  const speed = distance / timeDelta; // pixels per millisecond

  // Convert to pixels per second
  const speedPPS = speed * 1000;

  if (speedPPS > GAME_CONFIG.maxSpeed) {
    errors.push('Movement speed too high - possible cheating');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Generate random spawn position
 */
export function generateSpawnPosition(): Position {
  return {
    x: Math.random() * (GAME_CONFIG.gameAreaWidth - 100) + 50,
    y: Math.random() * (GAME_CONFIG.gameAreaHeight - 100) + 50,
  };
}

/**
 * Check if game can start (minimum players)
 */
export function canGameStart(playerCount: number): boolean {
  return playerCount >= GAME_CONFIG.minPlayers;
}

/**
 * Check if game is at maximum capacity
 */
export function isGameFull(playerCount: number): boolean {
  return playerCount >= GAME_CONFIG.maxPlayers;
}

/**
 * Calculate game status based on player count
 */
export function calculateGameStatus(playerCount: number): 'waiting' | 'playing' | 'paused' | 'ended' {
  if (playerCount < GAME_CONFIG.minPlayers) {
    return 'waiting';
  } else if (playerCount >= GAME_CONFIG.minPlayers) {
    return 'playing';
  }
  return 'waiting';
}

/**
 * Rate limiting for player actions
 */
export class RateLimiter {
  private requests: Map<string, number[]> = new Map();

  /**
   * Check if player is rate limited
   */
  isRateLimited(playerId: string, maxRequests: number = 10, windowMs: number = 1000): boolean {
    const now = Date.now();
    const playerRequests = this.requests.get(playerId) || [];
    
    // Remove old requests outside the window
    const validRequests = playerRequests.filter(time => now - time < windowMs);
    
    if (validRequests.length >= maxRequests) {
      return true;
    }
    
    // Add current request
    validRequests.push(now);
    this.requests.set(playerId, validRequests);
    
    return false;
  }

  /**
   * Clear rate limit for player
   */
  clearRateLimit(playerId: string): void {
    this.requests.delete(playerId);
  }

  /**
   * Get current request count for player
   */
  getRequestCount(playerId: string, windowMs: number = 1000): number {
    const now = Date.now();
    const playerRequests = this.requests.get(playerId) || [];
    return playerRequests.filter(time => now - time < windowMs).length;
  }
}

/**
 * Anti-cheat validation
 */
export class AntiCheatValidator {
  private playerHistory: Map<string, Position[]> = new Map();
  private readonly MAX_HISTORY = 10;

  /**
   * Validate player movement for cheating patterns
   */
  validateMovement(playerId: string, newPosition: Position): { isValid: boolean; reason?: string } {
    const history = this.playerHistory.get(playerId) || [];
    
    if (history.length === 0) {
      this.addToHistory(playerId, newPosition);
      return { isValid: true };
    }

    const lastPosition = history[history.length - 1];
    const distance = calculateDistance(lastPosition, newPosition);
    
    // Check for teleportation (impossible movement)
    if (distance > 100) { // More than 100px in one frame is suspicious
      return { isValid: false, reason: 'Teleportation detected' };
    }

    // Check for unnatural movement patterns
    if (history.length >= 3) {
      const pattern = this.analyzeMovementPattern(history.slice(-3));
      if (pattern.isUnnatural) {
        return { isValid: false, reason: 'Unnatural movement pattern' };
      }
    }

    this.addToHistory(playerId, newPosition);
    return { isValid: true };
  }

  /**
   * Add position to player history
   */
  private addToHistory(playerId: string, position: Position): void {
    const history = this.playerHistory.get(playerId) || [];
    history.push(position);
    
    // Keep only recent positions
    if (history.length > this.MAX_HISTORY) {
      history.shift();
    }
    
    this.playerHistory.set(playerId, history);
  }

  /**
   * Analyze movement pattern for unnatural behavior
   */
  private analyzeMovementPattern(positions: Position[]): { isUnnatural: boolean; reason?: string } {
    if (positions.length < 3) {
      return { isUnnatural: false };
    }

    // Check for perfect straight lines (bot behavior)
    const angles = [];
    for (let i = 1; i < positions.length - 1; i++) {
      const angle = this.calculateAngle(
        positions[i - 1],
        positions[i],
        positions[i + 1]
      );
      angles.push(angle);
    }

    // If all angles are exactly the same, it's suspicious
    const uniqueAngles = new Set(angles.map(a => Math.round(a * 100) / 100));
    if (uniqueAngles.size === 1 && angles.length > 2) {
      return { isUnnatural: true, reason: 'Perfect straight line movement' };
    }

    return { isUnnatural: false };
  }

  /**
   * Calculate angle between three points
   */
  private calculateAngle(p1: Position, p2: Position, p3: Position): number {
    const a = calculateDistance(p1, p2);
    const b = calculateDistance(p2, p3);
    const c = calculateDistance(p1, p3);
    
    if (a === 0 || b === 0) return 0;
    
    const cosAngle = (a * a + b * b - c * c) / (2 * a * b);
    return Math.acos(Math.max(-1, Math.min(1, cosAngle)));
  }

  /**
   * Clear player history
   */
  clearPlayerHistory(playerId: string): void {
    this.playerHistory.delete(playerId);
  }
}
