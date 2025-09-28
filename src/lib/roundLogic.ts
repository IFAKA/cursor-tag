/**
 * Round Logic - Client-side round system calculations and utilities
 * Handles round timer, statistics, and winner determination logic
 */

import { RoundState, PlayerRoundStats, RoundTimer, RoundWarning, ROUND_CONSTANTS } from '../types/round';

export class RoundLogic {
  /**
   * Calculate round timer information
   */
  static calculateRoundTimer(roundState: RoundState): RoundTimer {
    const now = Date.now();
    const remaining = Math.max(0, roundState.endTime - now);
    const total = roundState.duration;
    const percentage = Math.max(0, Math.min(100, ((total - remaining) / total) * 100));
    
    let warningLevel: 'none' | '30s' | '10s' | 'final' = 'none';
    
    if (remaining <= ROUND_CONSTANTS.WARNING_FINAL) {
      warningLevel = 'final';
    } else if (remaining <= ROUND_CONSTANTS.WARNING_10S) {
      warningLevel = '10s';
    } else if (remaining <= ROUND_CONSTANTS.WARNING_30S) {
      warningLevel = '30s';
    }

    return {
      remaining,
      total,
      percentage,
      warningLevel,
    };
  }

  /**
   * Calculate break timer information
   */
  static calculateBreakTimer(roundState: RoundState): number {
    const now = Date.now();
    const breakEndTime = roundState.endTime + ROUND_CONSTANTS.BREAK_DURATION;
    return Math.max(0, breakEndTime - now);
  }

  /**
   * Format time in MM:SS format
   */
  static formatTime(milliseconds: number): string {
    const totalSeconds = Math.ceil(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }

  /**
   * Format time in seconds only
   */
  static formatSeconds(milliseconds: number): string {
    const totalSeconds = Math.ceil(milliseconds / 1000);
    return `${totalSeconds}s`;
  }

  /**
   * Calculate warning information
   */
  static calculateWarning(roundState: RoundState): RoundWarning | null {
    const timer = this.calculateRoundTimer(roundState);
    
    if (timer.warningLevel === 'none') {
      return null;
    }

    const messages = {
      '30s': '30 seconds remaining!',
      '10s': '10 seconds remaining!',
      'final': 'Final seconds!',
    };

    return {
      type: timer.warningLevel,
      remaining: Math.ceil(timer.remaining / 1000),
      message: messages[timer.warningLevel],
    };
  }

  /**
   * Calculate player rank based on performance
   */
  static calculatePlayerRank(stats: PlayerRoundStats, allStats: PlayerRoundStats[]): number {
    const sortedStats = [...allStats].sort((a, b) => {
      // Primary: Least time as "it" wins
      if (a.timeAsIt !== b.timeAsIt) {
        return a.timeAsIt - b.timeAsIt;
      }
      
      // Tie breaker: Join time (earlier join wins)
      return a.joinTime - b.joinTime;
    });

    return sortedStats.findIndex(s => s.playerId === stats.playerId) + 1;
  }

  /**
   * Calculate winner from statistics
   */
  static calculateWinner(stats: PlayerRoundStats[]): PlayerRoundStats | null {
    if (stats.length === 0) {
      return null;
    }

    const sortedStats = [...stats].sort((a, b) => {
      // Primary: Least time as "it" wins
      if (a.timeAsIt !== b.timeAsIt) {
        return a.timeAsIt - b.timeAsIt;
      }
      
      // Tie breaker: Join time (earlier join wins)
      return a.joinTime - b.joinTime;
    });

    return sortedStats[0];
  }

  /**
   * Calculate round progress percentage
   */
  static calculateProgress(roundState: RoundState): number {
    const now = Date.now();
    const elapsed = now - roundState.startTime;
    return Math.min(100, Math.max(0, (elapsed / roundState.duration) * 100));
  }

  /**
   * Check if round is in warning period
   */
  static isInWarningPeriod(roundState: RoundState): boolean {
    const timer = this.calculateRoundTimer(roundState);
    return timer.warningLevel !== 'none';
  }

  /**
   * Check if round is ending soon
   */
  static isEndingSoon(roundState: RoundState): boolean {
    const timer = this.calculateRoundTimer(roundState);
    return timer.warningLevel === 'final' || timer.warningLevel === '10s';
  }

  /**
   * Get round status message
   */
  static getStatusMessage(roundState: RoundState): string {
    switch (roundState.status) {
      case 'waiting':
        return 'Waiting for players...';
      case 'active':
        const timer = this.calculateRoundTimer(roundState);
        return `Round ${roundState.roundNumber} - ${this.formatTime(timer.remaining)}`;
      case 'ending':
        return 'Round ending soon!';
      case 'finished':
        return 'Round finished!';
      case 'break':
        const breakTime = this.calculateBreakTimer(roundState);
        return `Break - Next round in ${this.formatSeconds(breakTime)}`;
      default:
        return 'Unknown status';
    }
  }

  /**
   * Get round status color
   */
  static getStatusColor(roundState: RoundState): string {
    const timer = this.calculateRoundTimer(roundState);
    
    switch (roundState.status) {
      case 'waiting':
        return 'text-gray-500';
      case 'active':
        if (timer.warningLevel === 'final') {
          return 'text-red-500';
        } else if (timer.warningLevel === '10s') {
          return 'text-orange-500';
        } else if (timer.warningLevel === '30s') {
          return 'text-yellow-500';
        }
        return 'text-green-500';
      case 'ending':
        return 'text-red-500';
      case 'finished':
        return 'text-blue-500';
      case 'break':
        return 'text-purple-500';
      default:
        return 'text-gray-500';
    }
  }

  /**
   * Calculate player performance score
   */
  static calculatePerformanceScore(stats: PlayerRoundStats): number {
    // Lower time as "it" is better (negative weight)
    // More tags made is better (positive weight)
    // More power-ups collected is better (positive weight)
    const timeScore = -stats.timeAsIt / 1000; // Convert to seconds, negative weight
    const tagScore = stats.tagsMade * 100;
    const powerUpScore = stats.powerUpsCollected * 50;
    
    return timeScore + tagScore + powerUpScore;
  }

  /**
   * Get performance grade
   */
  static getPerformanceGrade(score: number): string {
    if (score >= 200) return 'A+';
    if (score >= 150) return 'A';
    if (score >= 100) return 'B+';
    if (score >= 50) return 'B';
    if (score >= 0) return 'C+';
    if (score >= -50) return 'C';
    if (score >= -100) return 'D+';
    if (score >= -150) return 'D';
    return 'F';
  }

  /**
   * Calculate average performance
   */
  static calculateAveragePerformance(stats: PlayerRoundStats[]): number {
    if (stats.length === 0) return 0;
    
    const totalScore = stats.reduce((sum, stat) => sum + this.calculatePerformanceScore(stat), 0);
    return totalScore / stats.length;
  }

  /**
   * Get round summary
   */
  static getRoundSummary(roundState: RoundState, stats: PlayerRoundStats[]): {
    duration: string;
    winner: string;
    totalPlayers: number;
    totalTags: number;
    totalPowerUps: number;
  } {
    const winner = this.calculateWinner(stats);
    const totalPowerUps = stats.reduce((sum, stat) => sum + stat.powerUpsCollected, 0);
    const totalTags = stats.reduce((sum, stat) => sum + stat.tagsMade, 0);
    
    return {
      duration: this.formatTime(roundState.duration),
      winner: winner?.playerName || 'No winner',
      totalPlayers: stats.length,
      totalTags,
      totalPowerUps,
    };
  }
}
