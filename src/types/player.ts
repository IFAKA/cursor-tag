/**
 * Player types and interfaces for the Cursor Tag Game
 * Phase 1: Basic cursor rendering and mouse tracking only
 */

export interface Player {
  id: string;
  position: Position;
  color: string;
  lastActivity: number;
}

export interface Position {
  x: number;
  y: number;
}
