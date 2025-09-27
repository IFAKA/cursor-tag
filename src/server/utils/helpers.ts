/**
 * Server helper utilities for Phase 2
 * Common server-side utilities and helpers
 */

import { Position } from '../../types/game';

/**
 * Generate a unique player ID
 */
export function generatePlayerId(): string {
  return Math.random().toString(36).substr(2, 9);
}

/**
 * Generate a random cursor color
 */
export function generateRandomColor(): string {
  const colors = [
    '#3B82F6', // Blue
    '#EF4444', // Red
    '#10B981', // Green
    '#F59E0B', // Yellow
    '#8B5CF6', // Purple
    '#F97316', // Orange
    '#06B6D4', // Cyan
    '#84CC16', // Lime
  ];
  
  return colors[Math.floor(Math.random() * colors.length)];
}

/**
 * Generate a random spawn position
 */
export function generateSpawnPosition(): Position {
  return {
    x: Math.random() * 1000 + 100, // 100-1100px
    y: Math.random() * 600 + 100,  // 100-700px
  };
}

/**
 * Calculate distance between two positions
 */
export function calculateDistance(pos1: Position, pos2: Position): number {
  return Math.sqrt(
    Math.pow(pos1.x - pos2.x, 2) + Math.pow(pos1.y - pos2.y, 2)
  );
}

/**
 * Check if a position is within game bounds
 */
export function isWithinBounds(position: Position): boolean {
  return (
    position.x >= 0 && position.x <= 1200 &&
    position.y >= 0 && position.y <= 800
  );
}

/**
 * Clamp position to game bounds
 */
export function clampToBounds(position: Position): Position {
  return {
    x: Math.max(0, Math.min(1200, position.x)),
    y: Math.max(0, Math.min(800, position.y)),
  };
}

/**
 * Generate a simple device fingerprint
 */
export function generateDeviceFingerprint(): string {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.textBaseline = 'top';
    ctx.font = '14px Arial';
    ctx.fillText('Device fingerprint', 2, 2);
  }
  
  return btoa(canvas.toDataURL()).slice(0, 16);
}

/**
 * Format timestamp for logging
 */
export function formatTimestamp(timestamp: number): string {
  return new Date(timestamp).toISOString();
}

/**
 * Calculate time difference in milliseconds
 */
export function timeDifference(start: number, end: number = Date.now()): number {
  return end - start;
}

/**
 * Check if a timestamp is recent (within last 5 seconds)
 */
export function isRecentTimestamp(timestamp: number, threshold: number = 5000): boolean {
  return Date.now() - timestamp < threshold;
}

/**
 * Generate a random delay for anti-cheat
 */
export function generateRandomDelay(min: number = 0, max: number = 100): number {
  return Math.random() * (max - min) + min;
}

/**
 * Shuffle array in place
 */
export function shuffleArray<T>(array: T[]): T[] {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

/**
 * Get random element from array
 */
export function getRandomElement<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

/**
 * Debounce function
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

/**
 * Throttle function
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

/**
 * Safe JSON parse with fallback
 */
export function safeJsonParse<T>(json: string, fallback: T): T {
  try {
    return JSON.parse(json);
  } catch {
    return fallback;
  }
}

/**
 * Safe JSON stringify with fallback
 */
export function safeJsonStringify(obj: any, fallback: string = '{}'): string {
  try {
    return JSON.stringify(obj);
  } catch {
    return fallback;
  }
}

/**
 * Check if value is a valid number
 */
export function isValidNumber(value: any): boolean {
  return typeof value === 'number' && !isNaN(value) && isFinite(value);
}

/**
 * Check if value is a valid string
 */
export function isValidString(value: any): boolean {
  return typeof value === 'string' && value.length > 0;
}

/**
 * Check if value is a valid object
 */
export function isValidObject(value: any): boolean {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Deep clone an object
 */
export function deepClone<T>(obj: T): T {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }
  
  if (obj instanceof Date) {
    return new Date(obj.getTime()) as any;
  }
  
  if (obj instanceof Array) {
    return obj.map(item => deepClone(item)) as any;
  }
  
  if (typeof obj === 'object') {
    const clonedObj = {} as any;
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        clonedObj[key] = deepClone(obj[key]);
      }
    }
    return clonedObj;
  }
  
  return obj;
}
