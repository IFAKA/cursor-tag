/**
 * Core game types and interfaces for the Cursor Tag Game
 * Phase 2: Core game logic, player management, and tag mechanics
 * Phase 3: Enhanced with Time-Based Rounds system
 */

import { Player } from './player';
import { PowerUp } from './powerup';
import { RoundState } from './round';

export interface GameState {
  id: string;
  players: Map<string, Player>;
  itPlayerId: string | null;
  gameStatus: GameStatus;
  powerUps: PowerUp[];
  gameStartTime: number;
  lastActivity: number;
  roundState?: RoundState; // Optional round system state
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
