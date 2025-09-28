/**
 * useRoundSystem Hook - Client-side round system management
 * Handles round state, timer, and statistics
 */

import { useState, useEffect, useCallback } from 'react';
import { useSocket } from './useSocket';
import { RoundState, PlayerRoundStats, RoundTimer, RoundWarning, GameEndData, GameEndStats } from '../types/round';
import { RoundStartData, RoundWarningData, RoundEndData, RoundBreakData, RoundNewData, RoundStatsUpdateData, RoundWinnerData } from '../types/socket';
import { RoundLogic } from '../lib/roundLogic';

interface UseRoundSystemReturn {
  roundState: RoundState | null;
  roundTimer: RoundTimer | null;
  playerStats: PlayerRoundStats[];
  warning: RoundWarning | null;
  isRoundActive: boolean;
  isBreakActive: boolean;
  winner: PlayerRoundStats | null;
  roundSummary: {
    duration: string;
    winner: string;
    totalPlayers: number;
    totalTags: number;
    totalPowerUps: number;
  } | null;
  // Game end state
  gameEndData: GameEndData | null;
  finalStats: GameEndStats[];
  isGameEnd: boolean;
  restartError: string | null;
  onPlayAgain: () => void;
  onReturnToLobby: () => void;
  // Additional utility functions
  getCurrentPlayerStats: () => PlayerRoundStats | null;
  getPlayerRank: (playerId: string) => number;
  getPerformanceScore: (playerId: string) => number;
  getPerformanceGrade: (playerId: string) => string;
}

export const useRoundSystem = (): UseRoundSystemReturn => {
  const { socket, isConnected } = useSocket();
  const [roundState, setRoundState] = useState<RoundState | null>(null);
  const [playerStats, setPlayerStats] = useState<PlayerRoundStats[]>([]);
  const [winner, setWinner] = useState<PlayerRoundStats | null>(null);
  const [roundTimer, setRoundTimer] = useState<RoundTimer | null>(null);
  const [warning, setWarning] = useState<RoundWarning | null>(null);
  const [gameEndData, setGameEndData] = useState<GameEndData | null>(null);
  const [finalStats, setFinalStats] = useState<GameEndStats[]>([]);
  const [restartError, setRestartError] = useState<string | null>(null);

  // Calculate derived state
  const isRoundActive = roundState?.status === 'active';
  const isBreakActive = roundState?.status === 'break';
  const isGameEnd = roundState?.status === 'gameEnd';
  
  const roundSummary = roundState && playerStats.length > 0 
    ? RoundLogic.getRoundSummary(roundState, playerStats)
    : null;

  // Update round timer
  useEffect(() => {
    if (!roundState || !isRoundActive || isGameEnd) {
      setRoundTimer(null);
      return;
    }

    const updateTimer = () => {
      const timer = RoundLogic.calculateRoundTimer(roundState);
      setRoundTimer(timer);
      
      // Update warning
      const newWarning = RoundLogic.calculateWarning(roundState);
      setWarning(newWarning);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 100);

    return () => clearInterval(interval);
  }, [roundState, isRoundActive]);

  // Socket event handlers
  useEffect(() => {
    if (!socket || !isConnected) return;

    const handleRoundStart = (data: RoundStartData) => {
      console.log(`🎮 Round ${data.roundNumber} started`);
      setRoundState({
        roundNumber: data.roundNumber,
        startTime: data.startTime,
        endTime: data.startTime + data.duration,
        duration: data.duration,
        status: 'active',
        winner: null,
        statistics: [],
        breakTimeRemaining: 0,
        totalRounds: 5, // Default total rounds
        isFinalRound: data.roundNumber >= 5, // Check if this is the final round
      });
      setWinner(null);
    };

    const handleRoundWarning = (data: RoundWarningData) => {
      console.log(`⚠️ Round warning: ${data.message}`);
      setWarning({
        type: data.type,
        remaining: data.remaining,
        message: data.message,
      });
    };

    const handleRoundEnd = (data: RoundEndData) => {
      console.log(`🏆 Round ${data.roundNumber} ended. Winner: ${data.winner.playerName}`);
      setRoundState(prev => prev ? {
        ...prev,
        status: 'finished',
        winner: data.winner.playerId,
        statistics: data.statistics,
      } : null);
      setWinner(data.winner);
      setPlayerStats(data.statistics);
    };

    const handleRoundBreak = (data: RoundBreakData) => {
      console.log(`⏸️ Round break - Next round in ${data.nextRoundIn}s`);
      setRoundState(prev => prev ? {
        ...prev,
        status: 'break',
        breakTimeRemaining: data.breakTimeRemaining,
      } : null);
    };

    const handleRoundNew = (data: RoundNewData) => {
      console.log(`🆕 New round ${data.roundNumber} starting`);
      setRoundState({
        roundNumber: data.roundNumber,
        startTime: data.startTime,
        endTime: data.startTime + data.duration,
        duration: data.duration,
        status: data.status || 'active', // Use server status
        winner: null,
        statistics: [],
        breakTimeRemaining: 0,
        totalRounds: data.totalRounds || 5, // Use server total rounds
        isFinalRound: data.isFinalRound || data.roundNumber >= (data.totalRounds || 5), // Use server final round flag
      });
      setWinner(null);
    };

    const handleStatsUpdate = (data: RoundStatsUpdateData) => {
      setPlayerStats(data.statistics);
    };

    const handleRoundWinner = (data: RoundWinnerData) => {
      console.log(`👑 Round ${data.roundNumber} winner: ${data.winner.playerName}`);
      setWinner(data.winner);
    };

    const handleGameEnd = (data: { gameEndData: GameEndData; finalStats: GameEndStats[] }) => {
      console.log(`🎉 Game Complete! Overall Winner: ${data.gameEndData.overallWinner.playerName}`);
      setGameEndData(data.gameEndData);
      setFinalStats(data.finalStats);
    };

    const handleRestartSuccess = (data: { message: string; roundNumber: number; totalRounds: number }) => {
      console.log(`✅ Game restart successful: ${data.message}`);
      setRestartError(null);
      // Clear game end state
      setGameEndData(null);
      setFinalStats([]);
    };

    const handleRestartFailed = (data: { reason: string; required: number; current: number; message: string }) => {
      console.log(`❌ Game restart failed: ${data.message}`);
      setRestartError(data.message);
    };

    // Register event listeners
    socket.on('round:start', handleRoundStart);
    socket.on('round:warning', handleRoundWarning);
    socket.on('round:end', handleRoundEnd);
    socket.on('round:break', handleRoundBreak);
    socket.on('round:new', handleRoundNew);
    socket.on('round:stats_update', handleStatsUpdate);
    socket.on('round:winner', handleRoundWinner);
    socket.on('game:end', handleGameEnd);
    socket.on('game:restart_success', handleRestartSuccess);
    socket.on('game:restart_failed', handleRestartFailed);

    return () => {
      socket.off('round:start', handleRoundStart);
      socket.off('round:warning', handleRoundWarning);
      socket.off('round:end', handleRoundEnd);
      socket.off('round:break', handleRoundBreak);
      socket.off('round:new', handleRoundNew);
      socket.off('round:stats_update', handleStatsUpdate);
      socket.off('round:winner', handleRoundWinner);
      socket.off('game:end', handleGameEnd);
      socket.off('game:restart_success', handleRestartSuccess);
      socket.off('game:restart_failed', handleRestartFailed);
    };
  }, [socket, isConnected]);

  // Get current player's stats
  const getCurrentPlayerStats = useCallback((): PlayerRoundStats | null => {
    if (!socket?.id) return null;
    return playerStats.find(stat => stat.playerId === socket.id) || null;
  }, [playerStats, socket?.id]);

  // Get player rank
  const getPlayerRank = useCallback((playerId: string): number => {
    const stats = playerStats.find(stat => stat.playerId === playerId);
    if (!stats) return 0;
    return RoundLogic.calculatePlayerRank(stats, playerStats);
  }, [playerStats]);

  // Get performance score
  const getPerformanceScore = useCallback((playerId: string): number => {
    const stats = playerStats.find(stat => stat.playerId === playerId);
    if (!stats) return 0;
    return RoundLogic.calculatePerformanceScore(stats);
  }, [playerStats]);

  // Get performance grade
  const getPerformanceGrade = useCallback((playerId: string): string => {
    const score = getPerformanceScore(playerId);
    return RoundLogic.getPerformanceGrade(score);
  }, [getPerformanceScore]);

  // Game end actions
  const onPlayAgain = useCallback(() => {
    if (socket) {
      socket.emit('game:restart');
    }
  }, [socket]);

  const onReturnToLobby = useCallback(() => {
    if (socket) {
      socket.emit('game:lobby');
    }
  }, [socket]);

  return {
    roundState,
    roundTimer,
    playerStats,
    warning,
    isRoundActive,
    isBreakActive,
    winner,
    roundSummary,
    gameEndData,
    finalStats,
    isGameEnd,
    restartError,
    onPlayAgain,
    onReturnToLobby,
    // Additional utility functions
    getCurrentPlayerStats,
    getPlayerRank,
    getPerformanceScore,
    getPerformanceGrade,
  };
};
