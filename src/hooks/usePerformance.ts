/**
 * Custom hook for performance monitoring (FPS, ping, and game metrics)
 * Phase 1: Basic cursor rendering and mouse tracking only
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { 
  getPersistentPlayerId, 
  getPlayerData, 
  savePlayerData, 
  initializePlayerData, 
  updatePlayerStats,
  getPlayerRank,
  type PlayerData,
  type PlayerStats 
} from '@/lib/playerData';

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
  // Historical stats
  totalGamesPlayed: number;
  totalGameTime: number;
  totalTagAttempts: number;
  totalSuccessfulTags: number;
  bestAccuracy: number;
  bestReactionTime: number;
  averageAccuracy: number;
  longestGameTime: number;
  playerRank: string;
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
    memoryUsage: 0,
    // Historical stats
    totalGamesPlayed: 0,
    totalGameTime: 0,
    totalTagAttempts: 0,
    totalSuccessfulTags: 0,
    bestAccuracy: 0,
    bestReactionTime: 0,
    averageAccuracy: 0,
    longestGameTime: 0,
    playerRank: 'Rookie'
  });
  const frameCountRef = useRef(0);
  const lastTimeRef = useRef(performance.now());
  const gameStartTimeRef = useRef<number | null>(null);
  const tagAttemptsRef = useRef(0);
  const successfulTagsRef = useRef(0);
  const reactionTimesRef = useRef<number[]>([]);
  const playerDataRef = useRef<PlayerData | null>(null);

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

  // Load historical player data
  const loadHistoricalData = useCallback(() => {
    const playerId = getPersistentPlayerId();
    let playerData = getPlayerData();
    
    if (!playerData || playerData.id !== playerId) {
      playerData = initializePlayerData(playerId);
    }
    
    playerDataRef.current = playerData;
    
    setMetrics(prev => ({
      ...prev,
      totalGamesPlayed: playerData.stats.totalGamesPlayed,
      totalGameTime: playerData.stats.totalGameTime,
      totalTagAttempts: playerData.stats.totalTagAttempts,
      totalSuccessfulTags: playerData.stats.totalSuccessfulTags,
      bestAccuracy: playerData.stats.bestAccuracy,
      bestReactionTime: playerData.stats.bestReactionTime,
      averageAccuracy: playerData.stats.averageAccuracy,
      longestGameTime: playerData.stats.longestGameTime,
      playerRank: getPlayerRank(playerData.stats.averageAccuracy)
    }));
  }, []);

  // Save session data to historical stats
  const saveSessionData = useCallback(() => {
    if (!playerDataRef.current) return;
    
    const sessionStats = {
      gameTime: metrics.gameTime,
      tagAttempts: metrics.tagAttempts,
      successfulTags: metrics.successfulTags,
      averageReactionTime: metrics.averageReactionTime
    };
    
    const updatedStats = updatePlayerStats(playerDataRef.current.stats, sessionStats);
    const updatedPlayerData = {
      ...playerDataRef.current,
      stats: updatedStats
    };
    
    savePlayerData(updatedPlayerData);
    playerDataRef.current = updatedPlayerData;
    
    // Update metrics with new historical data
    setMetrics(prev => ({
      ...prev,
      totalGamesPlayed: updatedStats.totalGamesPlayed,
      totalGameTime: updatedStats.totalGameTime,
      totalTagAttempts: updatedStats.totalTagAttempts,
      totalSuccessfulTags: updatedStats.totalSuccessfulTags,
      bestAccuracy: updatedStats.bestAccuracy,
      bestReactionTime: updatedStats.bestReactionTime,
      averageAccuracy: updatedStats.averageAccuracy,
      longestGameTime: updatedStats.longestGameTime,
      playerRank: getPlayerRank(updatedStats.averageAccuracy)
    }));
  }, [metrics.gameTime, metrics.tagAttempts, metrics.successfulTags, metrics.averageReactionTime]);

  // Load historical data on mount
  useEffect(() => {
    loadHistoricalData();
  }, [loadHistoricalData]);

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
    recordSuccessfulTag,
    saveSessionData,
    loadHistoricalData
  };
};
