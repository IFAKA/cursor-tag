/**
 * Core game types and interfaces for the Cursor Tag Game
 * Phase 1: Basic cursor rendering and mouse tracking only
 */

export interface GameState {
  players: Player[];
  timestamp: number;
}

export interface GameArea {
  width: number;
  height: number;
}
