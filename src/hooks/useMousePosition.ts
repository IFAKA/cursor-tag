/**
 * Custom hook for mouse position tracking
 * Phase 1: Basic cursor rendering and mouse tracking only
 */

import { useState, useEffect, useCallback } from 'react';

export const useMousePosition = (canvasRef?: React.RefObject<HTMLCanvasElement>, shouldTrack: boolean = true) => {
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleMouseMove = useCallback((event: MouseEvent) => {
    if (!shouldTrack) return; // Don't track if shouldTrack is false
    
    if (canvasRef?.current) {
      const canvas = canvasRef.current;
      const rect = canvas.getBoundingClientRect();
      
      // Calculate position relative to canvas
      let x = event.clientX - rect.left;
      let y = event.clientY - rect.top;
      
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
      
      const fallbackX = Math.max(cursorRadius, Math.min(event.clientX, maxX));
      const fallbackY = Math.max(cursorRadius, Math.min(event.clientY, maxY));
      
      setPosition({ x: fallbackX, y: fallbackY });
    }
  }, [canvasRef, shouldTrack]);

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
