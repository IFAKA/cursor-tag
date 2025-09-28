/**
 * Player types and interfaces for the Cursor Tag Game
 * Phase 2: Core game logic, player management, and tag mechanics
 */

export interface Player {
  id: string;
  name: string;
  position: Position;
  isIt: boolean;
  color: string;
  lastActivity: number;
  clickCooldown: number;
  powerUps: PowerUpInventory;
  stats: PlayerStats;
  deviceFingerprint: string;
  connectionQuality: ConnectionQuality;
  // Movement validation properties
  movementHistory?: MovementData[];
  movementPenalty?: number;
  lastMoveTime?: number;
}

export interface Position {
  x: number;
  y: number;
}

export interface MovementData {
  timestamp: number;
  position: Position;
  speed: number;
}

export interface PlayerStats {
  tags: number;
  escapes: number;
  timeAsIt: number;
  powerUpsCollected: number;
  joinTime: number;
}

export interface PowerUpInventory {
  clickRadius: boolean;
  invisibility: boolean;
  shield: boolean;
}

export type ConnectionQuality = 'excellent' | 'good' | 'fair' | 'poor';
