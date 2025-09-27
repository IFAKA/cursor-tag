/**
 * Server-side validation utilities for Phase 2
 * Input validation, sanitization, and anti-cheat measures
 */

import { Position } from '../../types/game';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

/**
 * Validate player position data
 */
export function validatePlayerPosition(position: any): ValidationResult {
  const errors: string[] = [];

  if (!position || typeof position !== 'object') {
    errors.push('Position must be an object');
    return { isValid: false, errors };
  }

  if (typeof position.x !== 'number' || typeof position.y !== 'number') {
    errors.push('Position must have valid x and y coordinates');
  }

  if (isNaN(position.x) || isNaN(position.y)) {
    errors.push('Position coordinates must be valid numbers');
  }

  if (position.x < 0 || position.x > 1200) {
    errors.push('X position must be between 0 and 1200');
  }

  if (position.y < 0 || position.y > 800) {
    errors.push('Y position must be between 0 and 800');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Validate player name
 */
export function validatePlayerName(name: any): ValidationResult {
  const errors: string[] = [];

  if (!name || typeof name !== 'string') {
    errors.push('Player name is required');
    return { isValid: false, errors };
  }

  if (name.trim().length === 0) {
    errors.push('Player name cannot be empty');
  }

  if (name.length > 20) {
    errors.push('Player name must be 20 characters or less');
  }

  // Check for dangerous characters
  if (/[<>\"'&]/.test(name)) {
    errors.push('Player name contains invalid characters');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Validate device fingerprint
 */
export function validateDeviceFingerprint(fingerprint: any): ValidationResult {
  const errors: string[] = [];

  if (!fingerprint || typeof fingerprint !== 'string') {
    errors.push('Device fingerprint is required');
    return { isValid: false, errors };
  }

  if (fingerprint.length < 8 || fingerprint.length > 32) {
    errors.push('Device fingerprint must be between 8 and 32 characters');
  }

  // Check for valid base64-like characters
  if (!/^[A-Za-z0-9+/=]+$/.test(fingerprint)) {
    errors.push('Device fingerprint contains invalid characters');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Validate click data
 */
export function validateClickData(clickData: any): ValidationResult {
  const errors: string[] = [];

  if (!clickData || typeof clickData !== 'object') {
    errors.push('Click data must be an object');
    return { isValid: false, errors };
  }

  // Validate target position
  const positionResult = validatePlayerPosition(clickData.targetPosition);
  if (!positionResult.isValid) {
    errors.push(...positionResult.errors);
  }

  // Validate timestamp
  if (typeof clickData.timestamp !== 'number') {
    errors.push('Timestamp must be a number');
  }

  if (clickData.timestamp && (clickData.timestamp < 0 || clickData.timestamp > Date.now() + 1000)) {
    errors.push('Timestamp is invalid');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Sanitize player name
 */
export function sanitizePlayerName(name: string): string {
  return name
    .trim()
    .slice(0, 20) // Max length
    .replace(/[<>\"'&]/g, '') // Remove dangerous characters
    .replace(/\s+/g, ' ') // Normalize whitespace
    || 'Anonymous'; // Fallback name
}

/**
 * Sanitize position data
 */
export function sanitizePosition(position: any): Position {
  return {
    x: Math.max(0, Math.min(1200, Math.round(position.x || 0))),
    y: Math.max(0, Math.min(800, Math.round(position.y || 0))),
  };
}

/**
 * Rate limiting validation
 */
export class RateLimiter {
  private requests: Map<string, number[]> = new Map();

  isRateLimited(playerId: string, maxRequests: number = 10, windowMs: number = 1000): boolean {
    const now = Date.now();
    const playerRequests = this.requests.get(playerId) || [];
    
    // Remove old requests outside the window
    const validRequests = playerRequests.filter(time => now - time < windowMs);
    
    if (validRequests.length >= maxRequests) {
      return true;
    }
    
    // Add current request
    validRequests.push(now);
    this.requests.set(playerId, validRequests);
    
    return false;
  }

  clearRateLimit(playerId: string): void {
    this.requests.delete(playerId);
  }

  getRequestCount(playerId: string, windowMs: number = 1000): number {
    const now = Date.now();
    const playerRequests = this.requests.get(playerId) || [];
    return playerRequests.filter(time => now - time < windowMs).length;
  }
}

/**
 * Anti-cheat validation for movement
 */
export function validateMovement(
  oldPosition: Position,
  newPosition: Position,
  timeDelta: number
): ValidationResult {
  const errors: string[] = [];

  if (timeDelta <= 0) {
    errors.push('Invalid time delta');
    return { isValid: false, errors };
  }

  const distance = Math.sqrt(
    Math.pow(newPosition.x - oldPosition.x, 2) + 
    Math.pow(newPosition.y - oldPosition.y, 2)
  );
  
  const speed = distance / timeDelta; // pixels per millisecond
  const speedPPS = speed * 1000; // pixels per second

  // Maximum speed check (1000 pixels per second)
  if (speedPPS > 1000) {
    errors.push('Movement speed too high - possible cheating');
  }

  // Teleportation check (more than 100px in one frame)
  if (distance > 100) {
    errors.push('Teleportation detected - movement too far');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}
