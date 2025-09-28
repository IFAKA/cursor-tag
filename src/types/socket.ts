/**
 * Socket.IO types and interfaces for the Cursor Tag Game
 * Phase 2: Core game logic, player management, and tag mechanics
 * Phase 3: Enhanced with Time-Based Rounds system
 */

import { Player, Position } from './player';
import { GameStatus } from './game';
import { RoundState, PlayerRoundStats, RoundWarning, GameEndData, GameEndStats } from './round';

export interface SocketEvents {
  // Client to Server Events
  'player:join': (data: PlayerJoinData) => void;
  'player:move': (data: PlayerMoveData) => void;
  'player:click': (data: PlayerClickData) => void;
  'player:leave': () => void;
  'game:restart': () => void;
  'game:lobby': () => void;
  
  // Session Events
  'lobby:sessions_request': () => void;
  'session:create': (data: SessionCreateData) => void;
  'session:join': (data: SessionJoinData) => void;
  'session:leave': () => void;
  
  // Server to Client Events
  'game:state': (data: GameStateData) => void;
  'game:player_joined': (data: PlayerJoinedData) => void;
  'game:player_left': (data: PlayerLeftData) => void;
  'game:tagged': (data: TagEventData) => void;
  'game:error': (data: GameErrorData) => void;
  'game:player_poof': (data: PlayerPoofData) => void;
  'game:miss': (data: MissData) => void;
  'game:powerup_collected': (data: PowerUpCollectedData) => void;
  'game:cooldown': (data: CooldownData) => void;
  'player:stunned': (data: PlayerStunnedData) => void;
  
  // Round System Events
  'round:start': (data: RoundStartData) => void;
  'round:warning': (data: RoundWarningData) => void;
  'round:end': (data: RoundEndData) => void;
  'round:break': (data: RoundBreakData) => void;
  'round:new': (data: RoundNewData) => void;
  'round:stats_update': (data: RoundStatsUpdateData) => void;
  'round:winner': (data: RoundWinnerData) => void;
  
  // Game End Events
  'game:end': (data: { gameEndData: GameEndData; finalStats: GameEndStats[] }) => void;
  'game:restart_success': (data: { message: string; roundNumber: number; totalRounds: number }) => void;
  'game:restart_failed': (data: { reason: string; required: number; current: number; message: string }) => void;
  
  // Session Events (Server to Client)
  'lobby:sessions_list': (data: { sessions: any[]; stats: any }) => void;
  'lobby:sessions_update': (data: { sessions: any[]; stats: any }) => void;
  'session:created': (data: { sessionId: string }) => void;
  'session:joined': (data: { sessionId: string }) => void;
  'session:join_failed': (data: { reason: string }) => void;
  'session:left': (data: { sessionId: string }) => void;
}

export interface PlayerJoinData {
  name: string;
  deviceFingerprint: string;
  image?: string | null;
}

export interface PlayerMoveData {
  position: Position;
  timestamp: number;
}

export interface PlayerClickData {
  targetPosition?: Position;
  clickPosition?: Position;
  powerUpId?: string;
  powerUpType?: string;
  timestamp: number;
}

export interface GameStateData {
  players: Player[];
  powerUps?: any[];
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
  position: Position;
  playerId: string;
}

export interface PowerUpCollectedData {
  powerUpId: string;
  playerId: string;
  powerUpType: string;
  timestamp: number;
}

export interface PlayerStunnedData {
  stunnerId: string;
  stunnedId: string;
  duration: number;
  timestamp: number;
}

export interface PlayerSlowedData {
  slowerId: string;
  slowedId: string;
  duration: number;
  multiplier: number;
  timestamp: number;
}

export interface CooldownData {
  playerId: string;
  position: Position;
  duration: number;
  timestamp: number;
}

// Round System Event Data Interfaces
export interface RoundStartData {
  roundNumber: number;
  startTime: number;
  duration: number;
  players: Player[];
  timestamp: number;
}

export interface RoundWarningData {
  type: '30s' | '10s' | 'final';
  remaining: number;
  message: string;
  timestamp: number;
}

export interface RoundEndData {
  roundNumber: number;
  winner: PlayerRoundStats;
  statistics: PlayerRoundStats[];
  duration: number;
  timestamp: number;
}

export interface RoundBreakData {
  breakTimeRemaining: number;
  nextRoundIn: number;
  timestamp: number;
}

export interface RoundNewData {
  roundNumber: number;
  startTime: number;
  duration: number;
  status?: string;
  totalRounds?: number;
  isFinalRound?: boolean;
  timestamp: number;
}

// Session Event Data Interfaces
export interface SessionCreateData {
  playerName: string;
  sessionName: string;
  isPrivate: boolean;
}

export interface SessionJoinData {
  sessionId: string;
  playerName: string;
}

export interface RoundStatsUpdateData {
  statistics: PlayerRoundStats[];
  timestamp: number;
}

export interface RoundWinnerData {
  winner: PlayerRoundStats;
  roundNumber: number;
  timestamp: number;
}
