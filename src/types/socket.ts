/**
 * Socket.IO types and interfaces for the Cursor Tag Game
 * Phase 1: Basic cursor rendering and mouse tracking only
 */

export interface SocketEvents {
  // Client to Server Events
  'player:join': (data: PlayerJoinData) => void;
  'player:move': (data: PlayerMoveData) => void;
  'player:leave': () => void;
  
  // Server to Client Events
  'game:state': (data: GameStateData) => void;
  'game:player_joined': (data: PlayerJoinedData) => void;
  'game:player_left': (data: PlayerLeftData) => void;
}

export interface PlayerJoinData {
  // Phase 1: No additional data needed
}

export interface PlayerMoveData {
  position: Position;
  timestamp: number;
}

export interface GameStateData {
  players: Player[];
  timestamp: number;
}

export interface PlayerJoinedData {
  player: Player;
  totalPlayers: number;
}

export interface PlayerLeftData {
  playerId: string;
  totalPlayers: number;
}
