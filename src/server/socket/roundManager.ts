/**
 * Round Manager - Server-side round system management
 * Handles Time-Based Rounds with statistics tracking and winner determination
 */

import { Server } from 'socket.io';
import { RoundState, RoundStatus, PlayerRoundStats, RoundConfig, ROUND_CONFIG, ROUND_CONSTANTS, GAME_CONFIG, GameEndData, GameEndStats } from '../../types/round';
import { Player } from '../../types/player';
import { GameState } from '../../types/game';

export class RoundManager {
  private io: Server;
  private roundState: RoundState;
  private roundTimer: NodeJS.Timeout | null = null;
  private breakTimer: NodeJS.Timeout | null = null;
  private updateInterval: NodeJS.Timeout | null = null;
  private playerStats: Map<string, PlayerRoundStats> = new Map();
  private gameState: GameState;
  private gameStartTime: number = Date.now();
  private allRoundStats: PlayerRoundStats[][] = []; // Store stats for all rounds

  constructor(io: Server, gameState: GameState) {
    this.io = io;
    this.gameState = gameState;
    this.roundState = this.initializeRoundState();
    this.startRoundSystem();
  }

  /**
   * Initialize round state
   */
  private initializeRoundState(): RoundState {
    return {
      roundNumber: 1,
      startTime: Date.now(),
      endTime: Date.now() + ROUND_CONFIG.roundDuration,
      duration: ROUND_CONFIG.roundDuration,
      status: 'waiting',
      winner: null,
      statistics: [],
      breakTimeRemaining: 0,
      totalRounds: GAME_CONFIG.TOTAL_ROUNDS,
      isFinalRound: false,
    };
  }

  /**
   * Start the round system
   */
  private startRoundSystem(): void {
    // Start the first round when there are enough players
    if (this.gameState.players.size >= 3) {
      this.startRound();
    }
  }

  /**
   * Start a new round
   */
  public startRound(): void {
    if (this.roundState.status === 'active') {
      return; // Round already active
    }

    // Check if this is the final round
    const isFinalRound = this.roundState.roundNumber >= GAME_CONFIG.TOTAL_ROUNDS;

    this.roundState = {
      roundNumber: this.roundState.roundNumber,
      startTime: Date.now(),
      endTime: Date.now() + ROUND_CONFIG.roundDuration,
      duration: ROUND_CONFIG.roundDuration,
      status: 'active',
      winner: null,
      statistics: [],
      breakTimeRemaining: 0,
      totalRounds: GAME_CONFIG.TOTAL_ROUNDS,
      isFinalRound: isFinalRound,
    };

    // Initialize player statistics for this round
    this.initializePlayerStats();

    // Start round timer
    this.startRoundTimer();

    // Start statistics update interval
    this.startStatsUpdate();

    // Broadcast round start
    this.broadcastRoundStart();

    console.log(`🎮 Round ${this.roundState.roundNumber} started`);
  }

  /**
   * Initialize player statistics for the current round
   */
  private initializePlayerStats(): void {
    this.playerStats.clear();
    
    this.gameState.players.forEach((player, playerId) => {
      this.playerStats.set(playerId, {
        playerId,
        playerName: player.name,
        timeAsIt: 0,
        tagsMade: 0,
        powerUpsCollected: 0,
        joinTime: Date.now(),
        isWinner: false,
        rank: 0,
      });
    });
  }

  /**
   * Start the round timer
   */
  private startRoundTimer(): void {
    if (this.roundTimer) {
      clearTimeout(this.roundTimer);
    }

    this.roundTimer = setTimeout(() => {
      this.endRound();
    }, ROUND_CONFIG.roundDuration);

    // Set up warning timers
    this.scheduleWarnings();
  }

  /**
   * Schedule warning timers
   */
  private scheduleWarnings(): void {
    // 30-second warning
    setTimeout(() => {
      if (this.roundState.status === 'active') {
        this.broadcastWarning('30s', 30);
      }
    }, ROUND_CONFIG.roundDuration - ROUND_CONSTANTS.WARNING_30S);

    // 10-second warning
    setTimeout(() => {
      if (this.roundState.status === 'active') {
        this.broadcastWarning('10s', 10);
      }
    }, ROUND_CONFIG.roundDuration - ROUND_CONSTANTS.WARNING_10S);

    // Final 5-second warning
    setTimeout(() => {
      if (this.roundState.status === 'active') {
        this.broadcastWarning('final', 5);
      }
    }, ROUND_CONFIG.roundDuration - ROUND_CONSTANTS.WARNING_FINAL);
  }

  /**
   * Start statistics update interval
   */
  private startStatsUpdate(): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
    }

    this.updateInterval = setInterval(() => {
      if (this.roundState.status === 'active') {
        this.updatePlayerStats();
        this.broadcastStatsUpdate();
      }
    }, ROUND_CONSTANTS.UPDATE_INTERVAL);
  }

  /**
   * Update player statistics
   */
  private updatePlayerStats(): void {
    const currentTime = Date.now();
    
    this.playerStats.forEach((stats, playerId) => {
      const player = this.gameState.players.get(playerId);
      if (player) {
        // Update time as "it" if player is currently "it"
        if (player.isIt) {
          stats.timeAsIt += ROUND_CONSTANTS.UPDATE_INTERVAL;
        }
      }
    });
  }

  /**
   * End the current round
   */
  public endRound(): void {
    if (this.roundState.status !== 'active') {
      return;
    }

    this.roundState.status = 'finished';
    this.roundState.endTime = Date.now();

    // Calculate winner
    const winner = this.calculateWinner();
    if (winner) {
      this.roundState.winner = winner.playerId;
    }
    this.roundState.statistics = Array.from(this.playerStats.values());

    // Update winner status
    if (winner) {
      const winnerStats = this.playerStats.get(winner.playerId);
      if (winnerStats) {
        winnerStats.isWinner = true;
      }
    }

    // Rank players
    this.rankPlayers();

    // Clear timers
    this.clearTimers();

    // Store round stats for game end calculation
    this.allRoundStats.push([...this.roundState.statistics]);

    // Check if this was the final round
    if (this.roundState.roundNumber >= GAME_CONFIG.TOTAL_ROUNDS) {
      this.endGame();
      return;
    }

    // Broadcast round end
    this.broadcastRoundEnd();

    // Start break period
    this.startBreak();

    console.log(`🏆 Round ${this.roundState.roundNumber} ended. Winner: ${winner?.playerName || 'None'}`);
  }

  /**
   * Calculate the round winner
   */
  private calculateWinner(): PlayerRoundStats | null {
    const stats = Array.from(this.playerStats.values());
    
    if (stats.length === 0) {
      return null;
    }

    // Sort by time as "it" (ascending - least time wins)
    stats.sort((a, b) => {
      if (a.timeAsIt !== b.timeAsIt) {
        return a.timeAsIt - b.timeAsIt;
      }
      
      // Tie breaker 1: Most tags made
      if (a.tagsMade !== b.tagsMade) {
        return b.tagsMade - a.tagsMade;
      }
      
      // Tie breaker 2: Join time (earlier join wins)
      return a.joinTime - b.joinTime;
    });

    return stats[0];
  }

  /**
   * Rank players based on performance
   */
  private rankPlayers(): void {
    const stats = Array.from(this.playerStats.values());
    
    // Sort by performance (same logic as winner calculation)
    stats.sort((a, b) => {
      if (a.timeAsIt !== b.timeAsIt) {
        return a.timeAsIt - b.timeAsIt;
      }
      if (a.tagsMade !== b.tagsMade) {
        return b.tagsMade - a.tagsMade;
      }
      return a.joinTime - b.joinTime;
    });

    // Assign ranks
    stats.forEach((stat, index) => {
      stat.rank = index + 1;
    });
  }

  /**
   * Start break period
   */
  private startBreak(): void {
    this.roundState.status = 'break';
    this.roundState.breakTimeRemaining = ROUND_CONFIG.breakDuration;

    // Start break timer
    this.breakTimer = setTimeout(() => {
      this.startNewRound();
    }, ROUND_CONFIG.breakDuration);

    // Broadcast break start
    this.broadcastBreakStart();
  }

  /**
   * Start a new round
   */
  private startNewRound(): void {
    this.roundState.roundNumber++;
    this.startRound();
  }

  /**
   * Clear all timers
   */
  private clearTimers(): void {
    if (this.roundTimer) {
      clearTimeout(this.roundTimer);
      this.roundTimer = null;
    }
    
    if (this.breakTimer) {
      clearTimeout(this.breakTimer);
      this.breakTimer = null;
    }
    
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
  }

  /**
   * Update player statistics when player becomes "it"
   */
  public onPlayerBecameIt(playerId: string): void {
    const stats = this.playerStats.get(playerId);
    if (stats) {
      // Player is now "it", no additional action needed
      // The updatePlayerStats method will handle time tracking
    }
  }

  /**
   * Update player statistics when player makes a tag
   */
  public onPlayerTagged(taggerId: string): void {
    const stats = this.playerStats.get(taggerId);
    if (stats) {
      stats.tagsMade++;
    }
  }

  /**
   * Update player statistics when player collects power-up
   */
  public onPowerUpCollected(playerId: string): void {
    const stats = this.playerStats.get(playerId);
    if (stats) {
      stats.powerUpsCollected++;
    }
  }

  /**
   * Add new player to current round
   */
  public addPlayerToRound(playerId: string, playerName: string): void {
    this.playerStats.set(playerId, {
      playerId,
      playerName,
      timeAsIt: 0,
      tagsMade: 0,
      powerUpsCollected: 0,
      joinTime: Date.now(),
      isWinner: false,
      rank: 0,
    });
  }

  /**
   * Remove player from current round
   */
  public removePlayerFromRound(playerId: string): void {
    this.playerStats.delete(playerId);
  }

  /**
   * Get current round state
   */
  public getRoundState(): RoundState {
    return { ...this.roundState };
  }

  /**
   * Get current player statistics
   */
  public getPlayerStats(): PlayerRoundStats[] {
    return Array.from(this.playerStats.values());
  }

  // Broadcast methods
  private broadcastRoundStart(): void {
    this.io.emit('round:start', {
      roundNumber: this.roundState.roundNumber,
      startTime: this.roundState.startTime,
      duration: this.roundState.duration,
      players: Array.from(this.gameState.players.values()),
      timestamp: Date.now(),
    });
  }

  private broadcastWarning(type: '30s' | '10s' | 'final', remaining: number): void {
    const messages = {
      '30s': '30 seconds remaining!',
      '10s': '10 seconds remaining!',
      'final': 'Final seconds!',
    };

    this.io.emit('round:warning', {
      type,
      remaining,
      message: messages[type],
      timestamp: Date.now(),
    });
  }

  private broadcastRoundEnd(): void {
    const winner = this.calculateWinner();
    if (winner) {
      this.io.emit('round:winner', {
        winner,
        roundNumber: this.roundState.roundNumber,
        timestamp: Date.now(),
      });
    }

    this.io.emit('round:end', {
      roundNumber: this.roundState.roundNumber,
      winner: winner!,
      statistics: this.roundState.statistics,
      duration: this.roundState.duration,
      timestamp: Date.now(),
    });
  }

  private broadcastBreakStart(): void {
    this.io.emit('round:break', {
      breakTimeRemaining: this.roundState.breakTimeRemaining,
      nextRoundIn: ROUND_CONFIG.breakDuration / 1000,
      timestamp: Date.now(),
    });
  }

  private broadcastStatsUpdate(): void {
    this.io.emit('round:stats_update', {
      statistics: Array.from(this.playerStats.values()),
      timestamp: Date.now(),
    });
  }

  /**
   * End the game after 5 rounds
   */
  private endGame(): void {
    this.roundState.status = 'gameEnd';
    this.clearTimers();

    // Calculate overall winner and final stats
    const gameEndData = this.calculateGameEndData();
    const finalStats = this.calculateFinalStats();

    // Broadcast game end
    this.io.emit('game:end', {
      gameEndData,
      finalStats,
      timestamp: Date.now(),
    });

    console.log(`🎉 Game Complete! Overall Winner: ${gameEndData.overallWinner.playerName}`);
  }

  /**
   * Calculate game end data
   */
  private calculateGameEndData(): GameEndData {
    const totalTags = this.allRoundStats.reduce((sum, roundStats) => 
      sum + roundStats.reduce((roundSum, stat) => roundSum + stat.tagsMade, 0), 0);
    
    const totalPowerUps = this.allRoundStats.reduce((sum, roundStats) => 
      sum + roundStats.reduce((roundSum, stat) => roundSum + stat.powerUpsCollected, 0), 0);

    const gameDuration = Date.now() - this.gameStartTime;

    // Calculate overall winner (player with least total time as "it")
    const playerTotals = new Map<string, { totalTimeAsIt: number; playerName: string; roundsWon: number }>();
    
    this.allRoundStats.forEach(roundStats => {
      roundStats.forEach(stat => {
        const existing = playerTotals.get(stat.playerId) || { totalTimeAsIt: 0, playerName: stat.playerName, roundsWon: 0 };
        existing.totalTimeAsIt += stat.timeAsIt;
        existing.playerName = stat.playerName;
        if (stat.isWinner) existing.roundsWon++;
        playerTotals.set(stat.playerId, existing);
      });
    });

    const overallWinner = Array.from(playerTotals.values())
      .sort((a, b) => a.totalTimeAsIt - b.totalTimeAsIt)[0];

    return {
      overallWinner: {
        playerId: Array.from(playerTotals.keys()).find(id => 
          playerTotals.get(id) === overallWinner) || '',
        playerName: overallWinner.playerName,
        timeAsIt: overallWinner.totalTimeAsIt,
        tagsMade: 0, // Will be calculated in final stats
        powerUpsCollected: 0, // Will be calculated in final stats
        joinTime: 0,
        isWinner: true,
        rank: 1,
      },
      finalRankings: [], // Will be calculated in final stats
      totalRounds: GAME_CONFIG.TOTAL_ROUNDS,
      gameDuration,
      totalTags,
      totalPowerUps,
    };
  }

  /**
   * Calculate final statistics for all players
   */
  private calculateFinalStats(): GameEndStats[] {
    const playerTotals = new Map<string, {
      totalTimeAsIt: number;
      totalTagsMade: number;
      totalPowerUpsCollected: number;
      roundsWon: number;
      playerName: string;
      ranks: number[];
    }>();

    // Aggregate stats across all rounds
    this.allRoundStats.forEach(roundStats => {
      roundStats.forEach(stat => {
        const existing = playerTotals.get(stat.playerId) || {
          totalTimeAsIt: 0,
          totalTagsMade: 0,
          totalPowerUpsCollected: 0,
          roundsWon: 0,
          playerName: stat.playerName,
          ranks: [],
        };
        
        existing.totalTimeAsIt += stat.timeAsIt;
        existing.totalTagsMade += stat.tagsMade;
        existing.totalPowerUpsCollected += stat.powerUpsCollected;
        existing.playerName = stat.playerName;
        existing.ranks.push(stat.rank);
        
        if (stat.isWinner) existing.roundsWon++;
        
        playerTotals.set(stat.playerId, existing);
      });
    });

    // Convert to final stats and rank
    const finalStats: GameEndStats[] = Array.from(playerTotals.values()).map(player => ({
      playerId: Array.from(playerTotals.keys()).find(id => playerTotals.get(id) === player) || '',
      playerName: player.playerName,
      totalTimeAsIt: player.totalTimeAsIt,
      totalTagsMade: player.totalTagsMade,
      totalPowerUpsCollected: player.totalPowerUpsCollected,
      roundsWon: player.roundsWon,
      averageRank: player.ranks.reduce((sum, rank) => sum + rank, 0) / player.ranks.length,
      finalRank: 0, // Will be set after sorting
      isOverallWinner: false, // Will be set after sorting
    }));

    // Sort by total time as "it" (ascending) and set ranks
    finalStats.sort((a, b) => a.totalTimeAsIt - b.totalTimeAsIt);
    finalStats.forEach((stat, index) => {
      stat.finalRank = index + 1;
      stat.isOverallWinner = index === 0;
    });

    return finalStats;
  }

  /**
   * Restart the game
   */
  public restartGame(): void {
    this.clearTimers();
    this.allRoundStats = [];
    this.gameStartTime = Date.now();
    this.roundState = this.initializeRoundState();
    this.playerStats.clear();
    
    // Start new game
    if (this.gameState.players.size >= 3) {
      this.startRound();
    }
    
    console.log('🔄 Game restarted');
  }

  /**
   * Return to lobby
   */
  public returnToLobby(): void {
    this.clearTimers();
    this.allRoundStats = [];
    this.playerStats.clear();
    this.roundState = this.initializeRoundState();
    
    console.log('🏠 Returned to lobby');
  }

  /**
   * Cleanup when game ends
   */
  public cleanup(): void {
    this.clearTimers();
    this.playerStats.clear();
  }
}
