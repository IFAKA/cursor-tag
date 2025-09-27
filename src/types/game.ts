/**
 * Core game types and interfaces for the Cursor Tag Game
 * Phase 2: Core game logic, player management, and tag mechanics
 */

import { Player } from './player';
import { PowerUp } from './powerup';

export interface GameState {
  id: string;
  players: Map<string, Player>;
  itPlayerId: string | null;
  gameStatus: GameStatus;
  powerUps: PowerUp[];
  gameStartTime: number;
  lastActivity: number;
}

export type GameStatus = 'waiting' | 'playing' | 'paused' | 'ended';

export interface GameConfig {
  maxPlayers: number;
  minPlayers: number;
  tagCooldown: number;
  afkTimeout: number;
  powerUpSpawnRate: number;
  gameAreaWidth: number;
  gameAreaHeight: number;
}

export interface Position {
  x: number;
  y: number;
}

export interface GameArea {
  width: number;
  height: number;
}

export interface TagEvent {
  newItPlayer: string;
  taggedPlayer: string;
  taggerPlayer: string;
  timestamp: number;
}

export interface PlayerJoinEvent {
  player: Player;
  totalPlayers: number;
  gameStatus: GameStatus;
}

export interface PlayerLeaveEvent {
  playerId: string;
  totalPlayers: number;
  gameStatus: GameStatus;
}

export interface GameErrorEvent {
  message: string;
  code: string;
}
