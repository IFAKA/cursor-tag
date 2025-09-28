import { useCallback, useEffect, useRef } from 'react';

interface AnimationCallback {
  id: string;
  callback: () => void;
  priority: number; // Lower number = higher priority
}

export const useUnifiedAnimation = () => {
  const animationIdRef = useRef<number | null>(null);
  const callbacksRef = useRef<Map<string, AnimationCallback>>(new Map());
  const isRunningRef = useRef(false);

  const addCallback = useCallback((id: string, callback: () => void, priority: number = 0) => {
    callbacksRef.current.set(id, { id, callback, priority });
    
    // Start animation loop if not running
    if (!isRunningRef.current) {
      startAnimationLoop();
    }
  }, []);

  const removeCallback = useCallback((id: string) => {
    callbacksRef.current.delete(id);
    
    // Stop animation loop if no callbacks
    if (callbacksRef.current.size === 0) {
      stopAnimationLoop();
    }
  }, []);

  const startAnimationLoop = useCallback(() => {
    if (isRunningRef.current) return;
    
    isRunningRef.current = true;
    
    const animate = () => {
      // Sort callbacks by priority (lower number = higher priority)
      const sortedCallbacks = Array.from(callbacksRef.current.values())
        .sort((a, b) => a.priority - b.priority);
      
      // Execute all callbacks
      sortedCallbacks.forEach(({ callback }) => {
        try {
          callback();
        } catch (error) {
          console.error('Animation callback error:', error);
        }
      });
      
      animationIdRef.current = requestAnimationFrame(animate);
    };
    
    animationIdRef.current = requestAnimationFrame(animate);
  }, []);

  const stopAnimationLoop = useCallback(() => {
    if (animationIdRef.current) {
      cancelAnimationFrame(animationIdRef.current);
      animationIdRef.current = null;
    }
    isRunningRef.current = false;
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopAnimationLoop();
    };
  }, [stopAnimationLoop]);

  return {
    addCallback,
    removeCallback,
    isRunning: isRunningRef.current
  };
};
