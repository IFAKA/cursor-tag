/**
 * Socket.IO types and interfaces for the Cursor Tag Game
 * Phase 2: Core game logic, player management, and tag mechanics
 */

import { Player, Position } from './player';
import { GameStatus } from './game';

export interface SocketEvents {
  // Client to Server Events
  'player:join': (data: PlayerJoinData) => void;
  'player:move': (data: PlayerMoveData) => void;
  'player:click': (data: PlayerClickData) => void;
  'player:leave': () => void;
  
  // Server to Client Events
  'game:state': (data: GameStateData) => void;
  'game:player_joined': (data: PlayerJoinedData) => void;
  'game:player_left': (data: PlayerLeftData) => void;
  'game:tagged': (data: TagEventData) => void;
  'game:error': (data: GameErrorData) => void;
  'game:player_poof': (data: PlayerPoofData) => void;
  'game:miss': (data: MissData) => void;
}

export interface PlayerJoinData {
  name: string;
  deviceFingerprint: string;
}

export interface PlayerMoveData {
  position: Position;
  timestamp: number;
}

export interface PlayerClickData {
  targetPosition: Position;
  timestamp: number;
}

export interface GameStateData {
  players: Player[];
  itPlayerId: string | null;
  gameStatus: GameStatus;
  timestamp: number;
}

export interface PlayerJoinedData {
  player: Player;
  totalPlayers: number;
  gameStatus: GameStatus;
}

export interface PlayerLeftData {
  playerId: string;
  totalPlayers: number;
  gameStatus: GameStatus;
}

export interface TagEventData {
  newItPlayer: string;
  taggedPlayer: string;
  taggerPlayer: string;
  timestamp: number;
}

export interface GameErrorData {
  message: string;
  code: string;
}

export interface PlayerPoofData {
  playerId: string;
  position: Position;
  color: string;
}

export interface MissData {
  message: string;
  timestamp: number;
  clickPosition: Position;
}
