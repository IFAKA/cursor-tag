/**
 * Responsive scaling system for the Cursor Tag Game
 * Ensures consistent game world across all screen sizes
 */

import { CONSTANTS } from './constants';

export interface ScalingContext {
  scaleX: number;
  scaleY: number;
  scale: number; // Uniform scale (min of scaleX, scaleY)
  offsetX: number;
  offsetY: number;
  virtualWidth: number;
  virtualHeight: number;
  actualWidth: number;
  actualHeight: number;
}

/**
 * Calculate scaling context for responsive rendering
 */
export const calculateScaling = (
  containerWidth: number,
  containerHeight: number
): ScalingContext => {
  const virtualWidth = CONSTANTS.RENDERING.VIRTUAL_WIDTH;
  const virtualHeight = CONSTANTS.RENDERING.VIRTUAL_HEIGHT;
  
  // Calculate scale factors
  const scaleX = containerWidth / virtualWidth;
  const scaleY = containerHeight / virtualHeight;
  
  // Use uniform scaling to maintain aspect ratio
  const scale = Math.min(scaleX, scaleY);
  
  // Calculate actual dimensions after scaling
  const actualWidth = virtualWidth * scale;
  const actualHeight = virtualHeight * scale;
  
  // Center the game world in the container
  const offsetX = (containerWidth - actualWidth) / 2;
  const offsetY = (containerHeight - actualHeight) / 2;
  
  return {
    scaleX,
    scaleY,
    scale,
    offsetX,
    offsetY,
    virtualWidth,
    virtualHeight,
    actualWidth,
    actualHeight
  };
};

/**
 * Convert virtual coordinates to screen coordinates
 */
export const virtualToScreen = (
  virtualX: number,
  virtualY: number,
  scaling: ScalingContext
): { x: number; y: number } => {
  return {
    x: scaling.offsetX + virtualX * scaling.scale,
    y: scaling.offsetY + virtualY * scaling.scale
  };
};

/**
 * Convert screen coordinates to virtual coordinates
 */
export const screenToVirtual = (
  screenX: number,
  screenY: number,
  scaling: ScalingContext
): { x: number; y: number } => {
  return {
    x: (screenX - scaling.offsetX) / scaling.scale,
    y: (screenY - scaling.offsetY) / scaling.scale
  };
};

/**
 * Scale a virtual size to screen size
 */
export const scaleSize = (virtualSize: number, scaling: ScalingContext): number => {
  return virtualSize * scaling.scale;
};

/**
 * Check if a point is within the virtual game world
 */
export const isWithinVirtualBounds = (
  virtualX: number,
  virtualY: number
): boolean => {
  return (
    virtualX >= 0 &&
    virtualX <= CONSTANTS.RENDERING.VIRTUAL_WIDTH &&
    virtualY >= 0 &&
    virtualY <= CONSTANTS.RENDERING.VIRTUAL_HEIGHT
  );
};

/**
 * Clamp coordinates to virtual world bounds
 */
export const clampToVirtualBounds = (
  virtualX: number,
  virtualY: number
): { x: number; y: number } => {
  return {
    x: Math.max(0, Math.min(CONSTANTS.RENDERING.VIRTUAL_WIDTH, virtualX)),
    y: Math.max(0, Math.min(CONSTANTS.RENDERING.VIRTUAL_HEIGHT, virtualY))
  };
};
