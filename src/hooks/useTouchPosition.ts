/**
 * Custom hook for touch position tracking on mobile devices
 * Phase 3: Mobile support for touch devices
 */

import { useState, useEffect, useCallback } from 'react';
import { screenToVirtual, clampToVirtualBounds } from '@/lib/scaling';
import { CONSTANTS } from '@/lib/constants';

export const useTouchPosition = (canvasRef?: React.RefObject<HTMLCanvasElement>, shouldTrack: boolean = true, scaling?: any) => {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isTouching, setIsTouching] = useState(false);

  const handleTouchStart = useCallback((event: TouchEvent) => {
    if (!shouldTrack) return;
    
    event.preventDefault();
    setIsTouching(true);
    
    if (event.touches.length > 0) {
      const touch = event.touches[0];
      updatePosition(touch.clientX, touch.clientY);
    }
  }, [shouldTrack]);

  const handleTouchMove = useCallback((event: TouchEvent) => {
    if (!shouldTrack || !isTouching) return;
    
    event.preventDefault();
    
    if (event.touches.length > 0) {
      const touch = event.touches[0];
      updatePosition(touch.clientX, touch.clientY);
    }
  }, [shouldTrack, isTouching]);

  const handleTouchEnd = useCallback((event: TouchEvent) => {
    if (!shouldTrack) return;
    
    event.preventDefault();
    setIsTouching(false);
    
    // When touch ends, maintain the last position
    // The position state already contains the last touch coordinates
    // No need to reset or change the position
  }, [shouldTrack]);

  const updatePosition = useCallback((clientX: number, clientY: number) => {
    if (canvasRef?.current && scaling) {
      const canvas = canvasRef.current;
      const rect = canvas.getBoundingClientRect();
      
      // Calculate screen position relative to canvas
      const screenX = clientX - rect.left;
      const screenY = clientY - rect.top;
      
      // Convert to virtual coordinates using the same system as mouse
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
  }, [canvasRef, scaling]);

  useEffect(() => {
    if (shouldTrack) {
      const canvas = canvasRef?.current;
      if (canvas) {
        canvas.addEventListener('touchstart', handleTouchStart, { passive: false });
        canvas.addEventListener('touchmove', handleTouchMove, { passive: false });
        canvas.addEventListener('touchend', handleTouchEnd, { passive: false });
        canvas.addEventListener('touchcancel', handleTouchEnd, { passive: false });
      }
    }

    return () => {
      const canvas = canvasRef?.current;
      if (canvas) {
        canvas.removeEventListener('touchstart', handleTouchStart);
        canvas.removeEventListener('touchmove', handleTouchMove);
        canvas.removeEventListener('touchend', handleTouchEnd);
        canvas.removeEventListener('touchcancel', handleTouchEnd);
      }
    };
  }, [handleTouchStart, handleTouchMove, handleTouchEnd, shouldTrack, canvasRef]);

  return { position, isTouching };
};
