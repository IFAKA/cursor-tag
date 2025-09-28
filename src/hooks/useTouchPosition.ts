/**
 * Custom hook for touch position tracking on mobile devices
 * Phase 3: Mobile support for touch devices
 */

import { useState, useEffect, useCallback } from 'react';

export const useTouchPosition = (canvasRef?: React.RefObject<HTMLCanvasElement>, shouldTrack: boolean = true) => {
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
    
    // When touch ends, the player stays at the last position
    // This is the expected behavior for mobile tag games
  }, [shouldTrack]);

  const updatePosition = useCallback((clientX: number, clientY: number) => {
    if (canvasRef?.current) {
      const canvas = canvasRef.current;
      const rect = canvas.getBoundingClientRect();
      
      // Calculate position relative to canvas
      let x = clientX - rect.left;
      let y = clientY - rect.top;
      
      // Define cursor radius to ensure the entire cursor stays within bounds
      const cursorRadius = 8; // Match the radius used in GameCanvas renderPlayer
      
      // Clamp coordinates to keep the entire cursor within canvas bounds
      x = Math.max(cursorRadius, Math.min(x, canvas.width - cursorRadius));
      y = Math.max(cursorRadius, Math.min(y, canvas.height - cursorRadius));
      
      setPosition({ x, y });
    } else {
      // Fallback to global position with constraints
      const cursorRadius = 8;
      const maxX = window.innerWidth - cursorRadius;
      const maxY = window.innerHeight - cursorRadius;
      
      const fallbackX = Math.max(cursorRadius, Math.min(clientX, maxX));
      const fallbackY = Math.max(cursorRadius, Math.min(clientY, maxY));
      
      setPosition({ x: fallbackX, y: fallbackY });
    }
  }, [canvasRef]);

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
