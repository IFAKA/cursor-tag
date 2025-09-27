/**
 * Custom hook for performance monitoring (FPS, ping, and session metrics)
 * Phase 1: Basic cursor rendering and mouse tracking only
 */

import { useState, useEffect, useCallback, useRef } from 'react';

interface PerformanceMetrics {
  fps: number;
  ping: number;
  playersOnline: number;
  gameTime: number;
  tagAttempts: number;
  successfulTags: number;
  tagAccuracy: number;
  averageReactionTime: number;
  memoryUsage: number;
}

export const usePerformance = () => {
  const [metrics, setMetrics] = useState<PerformanceMetrics>({ 
    fps: 0, 
    ping: 0, 
    playersOnline: 0,
    gameTime: 0,
    tagAttempts: 0,
    successfulTags: 0,
    tagAccuracy: 0,
    averageReactionTime: 0,
    memoryUsage: 0
  });
  const frameCountRef = useRef(0);
  const lastTimeRef = useRef(performance.now());
  const gameStartTimeRef = useRef<number | null>(null);
  const tagAttemptsRef = useRef(0);
  const successfulTagsRef = useRef(0);
  const reactionTimesRef = useRef<number[]>([]);

  // FPS calculation
  const updateFPS = useCallback(() => {
    frameCountRef.current++;
    const currentTime = performance.now();
    
    if (currentTime - lastTimeRef.current >= 1000) { // Update every second
      const fps = Math.round((frameCountRef.current * 1000) / (currentTime - lastTimeRef.current));
      setMetrics(prev => ({ ...prev, fps }));
      frameCountRef.current = 0;
      lastTimeRef.current = currentTime;
    }
  }, []);

  // Ping calculation (simulated based on WebSocket round-trip)
  const updatePing = useCallback((latency: number) => {
    setMetrics(prev => ({ ...prev, ping: Math.round(latency) }));
  }, []);

  // Update players online count
  const updatePlayersOnline = useCallback((count: number) => {
    setMetrics(prev => ({ ...prev, playersOnline: count }));
  }, []);

  // Start game timer
  const startGameTimer = useCallback(() => {
    gameStartTimeRef.current = performance.now();
  }, []);

  // Update game time
  const updateGameTime = useCallback(() => {
    if (gameStartTimeRef.current) {
      const gameTime = Math.floor((performance.now() - gameStartTimeRef.current) / 1000);
      setMetrics(prev => ({ ...prev, gameTime }));
    }
  }, []);

  // Record tag attempt
  const recordTagAttempt = useCallback(() => {
    tagAttemptsRef.current++;
    setMetrics(prev => ({ 
      ...prev, 
      tagAttempts: tagAttemptsRef.current,
      tagAccuracy: tagAttemptsRef.current > 0 ? (successfulTagsRef.current / tagAttemptsRef.current) * 100 : 0
    }));
  }, []);

  // Record successful tag
  const recordSuccessfulTag = useCallback((reactionTime?: number) => {
    successfulTagsRef.current++;
    if (reactionTime) {
      reactionTimesRef.current.push(reactionTime);
      // Keep only last 10 reaction times for average
      if (reactionTimesRef.current.length > 10) {
        reactionTimesRef.current.shift();
      }
    }
    setMetrics(prev => ({ 
      ...prev, 
      successfulTags: successfulTagsRef.current,
      tagAccuracy: tagAttemptsRef.current > 0 ? (successfulTagsRef.current / tagAttemptsRef.current) * 100 : 0,
      averageReactionTime: reactionTimesRef.current.length > 0 
        ? Math.round(reactionTimesRef.current.reduce((a, b) => a + b, 0) / reactionTimesRef.current.length)
        : 0
    }));
  }, []);

  // Update memory usage
  const updateMemoryUsage = useCallback(() => {
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      const memoryUsage = Math.round(memory.usedJSHeapSize / 1024 / 1024); // MB
      setMetrics(prev => ({ ...prev, memoryUsage }));
    }
  }, []);


  // Start FPS monitoring and game time updates
  useEffect(() => {
    const animate = () => {
      updateFPS();
      updateGameTime();
      updateMemoryUsage();
      requestAnimationFrame(animate);
    };
    
    const animationId = requestAnimationFrame(animate);
    
    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [updateFPS, updateGameTime, updateMemoryUsage]);

  return { 
    metrics, 
    updatePing, 
    updatePlayersOnline, 
    startGameTimer, 
    recordTagAttempt, 
    recordSuccessfulTag
  };
};
