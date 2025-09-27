/**
 * Power-up types and interfaces for the Cursor Tag Game
 * This file defines power-up data structures, effects, and related types
 */

export interface PowerUp {
  id: string;
  type: PowerUpType;
  position: Position;
  spawnTime: number;
  duration: number;
  collectedBy: string | null;
  collectedAt?: number;
  isActive: boolean;
  effect: PowerUpEffect;
  visual: PowerUpVisual;
  sound: PowerUpSound;
}

export type PowerUpType = 'clickRadius' | 'invisibility' | 'shield';

export interface Position {
  x: number;
  y: number;
}

export interface PowerUpEffect {
  type: PowerUpType;
  intensity: number;
  duration: number;
  radius?: number;
  multiplier?: number;
  isStackable: boolean;
  isConsumable: boolean;
}

export interface PowerUpVisual {
  color: string;
  size: number;
  shape: PowerUpShape;
  animation: PowerUpAnimation;
  glow: boolean;
  pulse: boolean;
  trail: boolean;
}

export type PowerUpShape = 'circle' | 'square' | 'triangle' | 'star' | 'diamond';

export interface PowerUpAnimation {
  type: AnimationType;
  speed: number;
  direction: AnimationDirection;
  loop: boolean;
  duration: number;
}

export type AnimationType = 'rotate' | 'pulse' | 'bounce' | 'float' | 'spin' | 'glow';

export type AnimationDirection = 'clockwise' | 'counterclockwise' | 'up' | 'down' | 'left' | 'right';

export interface PowerUpSound {
  collect: string;
  activate: string;
  deactivate: string;
  volume: number;
  pitch: number;
}

export interface PowerUpSpawn {
  id: string;
  type: PowerUpType;
  position: Position;
  spawnTime: number;
  lifetime: number;
  rarity: PowerUpRarity;
  value: number;
}

export type PowerUpRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

export interface PowerUpInventory {
  clickRadius: PowerUpItem;
  invisibility: PowerUpItem;
  shield: PowerUpItem;
  maxSlots: number;
  usedSlots: number;
}

export interface PowerUpItem {
  type: PowerUpType;
  quantity: number;
  maxQuantity: number;
  isActive: boolean;
  activationTime?: number;
  duration: number;
  cooldown: number;
  lastUsed?: number;
}

export interface PowerUpConfig {
  clickRadius: PowerUpTypeConfig;
  invisibility: PowerUpTypeConfig;
  shield: PowerUpTypeConfig;
  spawnRate: number;
  maxActive: number;
  lifetime: number;
  collectionRadius: number;
}

export interface PowerUpTypeConfig {
  type: PowerUpType;
  duration: number;
  cooldown: number;
  rarity: PowerUpRarity;
  spawnWeight: number;
  effect: PowerUpEffect;
  visual: PowerUpVisual;
  sound: PowerUpSound;
}

export interface PowerUpEvent {
  type: PowerUpEventType;
  powerUpId: string;
  playerId: string;
  timestamp: number;
  position: Position;
  data?: any;
}

export type PowerUpEventType = 
  | 'spawn'
  | 'collect'
  | 'activate'
  | 'deactivate'
  | 'expire'
  | 'use'
  | 'cooldown_start'
  | 'cooldown_end';

export interface PowerUpStats {
  totalSpawned: number;
  totalCollected: number;
  totalUsed: number;
  averageLifetime: number;
  collectionRate: number;
  usageRate: number;
  byType: Record<PowerUpType, PowerUpTypeStats>;
}

export interface PowerUpTypeStats {
  spawned: number;
  collected: number;
  used: number;
  averageLifetime: number;
  collectionRate: number;
  usageRate: number;
  effectiveness: number;
}

export interface PowerUpSpawnRule {
  type: PowerUpType;
  minPlayers: number;
  maxPlayers: number;
  spawnRate: number;
  lifetime: number;
  cooldown: number;
  conditions: PowerUpSpawnCondition[];
}

export interface PowerUpSpawnCondition {
  type: ConditionType;
  value: any;
  operator: ConditionOperator;
  required: boolean;
}

export type ConditionType = 
  | 'player_count'
  | 'game_duration'
  | 'powerup_count'
  | 'player_activity'
  | 'game_state'
  | 'random';

export type ConditionOperator = 
  | 'equals'
  | 'not_equals'
  | 'greater_than'
  | 'less_than'
  | 'greater_than_or_equal'
  | 'less_than_or_equal'
  | 'contains'
  | 'not_contains';

export interface PowerUpCollection {
  playerId: string;
  powerUpId: string;
  timestamp: number;
  position: Position;
  distance: number;
  accuracy: number;
  speed: number;
}

export interface PowerUpUsage {
  playerId: string;
  powerUpId: string;
  type: PowerUpType;
  timestamp: number;
  duration: number;
  effectiveness: number;
  result: PowerUpUsageResult;
}

export interface PowerUpUsageResult {
  success: boolean;
  reason?: string;
  effect?: any;
  duration?: number;
  cooldown?: number;
}

export interface PowerUpBalance {
  type: PowerUpType;
  spawnRate: number;
  duration: number;
  cooldown: number;
  effectiveness: number;
  usageRate: number;
  collectionRate: number;
  balance: number;
  recommendations: string[];
}
