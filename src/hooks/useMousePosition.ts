/**
 * Custom hook for mouse position tracking
 * Phase 3: Responsive coordinate system with virtual coordinates
 */

import { useState, useEffect, useCallback } from 'react';
import { screenToVirtual, clampToVirtualBounds } from '@/lib/scaling';
import { CONSTANTS } from '@/lib/constants';

export const useMousePosition = (canvasRef?: React.RefObject<HTMLCanvasElement>, shouldTrack: boolean = true, scaling?: any) => {
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleMouseMove = useCallback((event: MouseEvent) => {
    if (!shouldTrack) return; // Don't track if shouldTrack is false
    
    if (canvasRef?.current && scaling) {
      const canvas = canvasRef.current;
      const rect = canvas.getBoundingClientRect();
      
      // Calculate screen position relative to canvas
      const screenX = event.clientX - rect.left;
      const screenY = event.clientY - rect.top;
      
      // Convert to virtual coordinates
      const virtualPos = screenToVirtual(screenX, screenY, scaling);
      
      // Clamp to virtual world bounds
      const clampedPos = clampToVirtualBounds(virtualPos.x, virtualPos.y);
      
      setPosition(clampedPos);
    } else {
      // Fallback to center of virtual world
      setPosition({ 
        x: CONSTANTS.RENDERING.VIRTUAL_WIDTH / 2, 
        y: CONSTANTS.RENDERING.VIRTUAL_HEIGHT / 2 
      });
    }
  }, [canvasRef, shouldTrack, scaling]);

  useEffect(() => {
    if (shouldTrack) {
      window.addEventListener('mousemove', handleMouseMove);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [handleMouseMove, shouldTrack]);

  return position;
};
