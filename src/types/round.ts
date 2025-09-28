/**
 * Round System Types for Cursor Tag Game
 * Time-Based Rounds with statistics tracking and winner determination
 */

export interface RoundState {
  roundNumber: number;
  startTime: number;
  endTime: number;
  duration: number; // 1 minute in milliseconds
  status: RoundStatus;
  winner: string | null;
  statistics: PlayerRoundStats[];
  breakTimeRemaining: number; // Time until next round starts
  totalRounds: number; // Total rounds in the game (5)
  isFinalRound: boolean; // True if this is the last round
}

export type RoundStatus = 'waiting' | 'active' | 'ending' | 'finished' | 'break' | 'gameEnd';

export interface PlayerRoundStats {
  playerId: string;
  playerName: string;
  timeAsIt: number; // milliseconds spent as "it"
  tagsMade: number;
  powerUpsCollected: number;
  joinTime: number; // when player joined the round
  isWinner: boolean;
  rank: number; // 1st, 2nd, 3rd, etc.
}

export interface GameEndData {
  overallWinner: PlayerRoundStats;
  finalRankings: PlayerRoundStats[];
  totalRounds: number;
  gameDuration: number;
  totalTags: number;
  totalPowerUps: number;
}

export interface GameEndStats {
  playerId: string;
  playerName: string;
  totalTimeAsIt: number; // Total time as "it" across all rounds
  totalTagsMade: number;
  totalPowerUpsCollected: number;
  roundsWon: number; // Number of rounds won
  averageRank: number; // Average rank across all rounds
  finalRank: number; // Final overall rank
  isOverallWinner: boolean;
}

export interface RoundConfig {
  roundDuration: number; // 3 minutes in milliseconds
  breakDuration: number; // 10 seconds in milliseconds
  warningTimes: number[]; // [30, 10] seconds before end
  autoStart: boolean; // automatically start new rounds
}

export interface RoundEvent {
  type: 'round:start' | 'round:warning' | 'round:end' | 'round:break' | 'round:new';
  roundNumber: number;
  timestamp: number;
  data?: any;
}

export interface RoundTimer {
  remaining: number; // milliseconds remaining
  total: number; // total round duration
  percentage: number; // percentage complete (0-100)
  warningLevel: 'none' | '30s' | '10s' | 'final';
}

export interface RoundEndData {
  winner: PlayerRoundStats;
  statistics: PlayerRoundStats[];
  roundNumber: number;
  duration: number;
  nextRoundIn: number; // seconds until next round
}

export interface RoundWarning {
  type: '30s' | '10s' | 'final';
  remaining: number; // seconds remaining
  message: string;
}

// Round system configuration
export const ROUND_CONFIG: RoundConfig = {
  roundDuration: 1 * 60 * 1000, // 1 minute
  breakDuration: 10 * 1000, // 10 seconds
  warningTimes: [30, 10], // 30s and 10s warnings
  autoStart: true,
};

// Game configuration
export const GAME_CONFIG = {
  TOTAL_ROUNDS: 5, // Maximum rounds per game
  ROUND_DURATION: 1 * 60 * 1000, // 1 minute per round
  BREAK_DURATION: 10 * 1000, // 10 seconds between rounds
} as const;

// Round system constants
export const ROUND_CONSTANTS = {
  ROUND_DURATION: 1 * 60 * 1000, // 1 minute
  BREAK_DURATION: 10 * 1000, // 10 seconds
  WARNING_30S: 30 * 1000, // 30 seconds
  WARNING_10S: 10 * 1000, // 10 seconds
  WARNING_FINAL: 5 * 1000, // 5 seconds
  UPDATE_INTERVAL: 100, // Update every 100ms
} as const;

// Round system events
export const ROUND_EVENTS = {
  ROUND_START: 'round:start',
  ROUND_WARNING: 'round:warning',
  ROUND_END: 'round:end',
  ROUND_BREAK: 'round:break',
  ROUND_NEW: 'round:new',
  ROUND_STATS_UPDATE: 'round:stats:update',
  ROUND_WINNER: 'round:winner',
  GAME_END: 'game:end',
  GAME_RESTART: 'game:restart',
  GAME_LOBBY: 'game:lobby',
} as const;

// Round system status messages
export const ROUND_MESSAGES = {
  ROUND_STARTING: 'Round starting in...',
  ROUND_ACTIVE: 'Round in progress',
  ROUND_ENDING: 'Round ending soon!',
  ROUND_FINISHED: 'Round finished!',
  ROUND_BREAK: 'Break time',
  ROUND_NEW: 'New round starting...',
  WARNING_30S: '30 seconds remaining!',
  WARNING_10S: '10 seconds remaining!',
  WARNING_FINAL: 'Final seconds!',
} as const;
