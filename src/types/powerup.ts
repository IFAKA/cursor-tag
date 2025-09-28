/**
 * Power-up type definitions for Phase 3
 * Visual polish and power-up system
 */

export interface PowerUp {
  id: string;
  type: PowerUpType;
  position: { x: number; y: number };
  spawnTime: number;
  duration: number;
  collectedBy: string | null;
  isActive: boolean;
}

export type PowerUpType = 'invisibility';

export interface PowerUpInventory {
  invisibility: boolean;
}

export interface PowerUpEffect {
  type: PowerUpType;
  playerId: string;
  startTime: number;
  duration: number;
  isActive: boolean;
}

export interface PowerUpConfig {
  invisibility: {
    duration: number;
    color: string;
    spawnChance: number;
  };
}

export interface PowerUpSpawnEvent {
  powerUp: PowerUp;
  timestamp: number;
}

export interface PowerUpCollectionEvent {
  powerUpId: string;
  playerId: string;
  powerUpType: PowerUpType;
  timestamp: number;
}

export interface PowerUpActivationEvent {
  playerId: string;
  powerUpType: PowerUpType;
  timestamp: number;
  duration: number;
}