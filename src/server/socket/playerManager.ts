/**
 * Player Manager - Handles player lifecycle and data management for Phase 2
 * Manages player creation, updates, and validation
 */

import { Player, Position, PlayerStats, PowerUpInventory } from '../../types/player';

export class PlayerManager {
  private readonly CURSOR_COLORS = [
    '#3B82F6', // Blue
    '#EF4444', // Red
    '#10B981', // Green
    '#F59E0B', // Yellow
    '#8B5CF6', // Purple
    '#F97316', // Orange
    '#06B6D4', // Cyan
    '#84CC16', // Lime
  ];
  private usedColors: Set<string> = new Set();

  /**
   * Create a new player
   */
  createPlayer(socketId: string, playerData: { name: string; deviceFingerprint: string }): Player {
    const now = Date.now();
    
    return {
      id: socketId,
      name: this.sanitizePlayerName(playerData.name),
      position: this.getRandomSpawnPosition(),
      isIt: false, // Will be set by game manager if needed
      color: this.getRandomColor(),
      lastActivity: now,
      clickCooldown: 0,
      powerUps: this.createEmptyPowerUpInventory(),
      stats: this.createInitialStats(now),
      deviceFingerprint: playerData.deviceFingerprint,
      connectionQuality: 'good',
    };
  }

  /**
   * Update player position
   */
  updatePlayerPosition(player: Player, position: Position): Player {
    return {
      ...player,
      position,
      lastActivity: Date.now(),
    };
  }

  /**
   * Update player activity timestamp
   */
  updatePlayerActivity(player: Player): Player {
    return {
      ...player,
      lastActivity: Date.now(),
    };
  }

  /**
   * Set player as "it"
   */
  setPlayerAsIt(player: Player): Player {
    return {
      ...player,
      isIt: true,
    };
  }

  /**
   * Remove "it" status from player
   */
  removeItStatus(player: Player): Player {
    return {
      ...player,
      isIt: false,
    };
  }

  /**
   * Set click cooldown for player
   */
  setClickCooldown(player: Player, cooldown: number): Player {
    return {
      ...player,
      clickCooldown: cooldown,
    };
  }

  /**
   * Update player stats after successful tag
   */
  updatePlayerStatsAfterTag(player: Player): Player {
    return {
      ...player,
      stats: {
        ...player.stats,
        tags: player.stats.tags + 1,
      },
    };
  }

  /**
   * Update player stats after being tagged
   */
  updatePlayerStatsAfterTagged(player: Player): Player {
    const timeAsIt = Date.now() - player.stats.timeAsIt;
    return {
      ...player,
      stats: {
        ...player.stats,
        timeAsIt: timeAsIt,
      },
    };
  }

  /**
   * Validate player data
   */
  validatePlayerData(playerData: any): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!playerData.name || typeof playerData.name !== 'string') {
      errors.push('Player name is required');
    }

    if (playerData.name && playerData.name.length > 20) {
      errors.push('Player name must be 20 characters or less');
    }

    if (!playerData.deviceFingerprint || typeof playerData.deviceFingerprint !== 'string') {
      errors.push('Device fingerprint is required');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Check if player is AFK
   */
  isPlayerAfk(player: Player, afkTimeout: number = 30000): boolean {
    return Date.now() - player.lastActivity > afkTimeout;
  }

  /**
   * Release player color when they leave
   */
  releasePlayerColor(color: string): void {
    this.usedColors.delete(color);
  }

  /**
   * Get random spawn position
   */
  private getRandomSpawnPosition(): Position {
    return {
      x: Math.random() * 1000 + 100, // 100-1100px
      y: Math.random() * 600 + 100,  // 100-700px
    };
  }

  /**
   * Get unique cursor color
   */
  private getRandomColor(): string {
    // If all colors are used, reset the used colors set
    if (this.usedColors.size >= this.CURSOR_COLORS.length) {
      this.usedColors.clear();
    }
    
    // Find an unused color
    const availableColors = this.CURSOR_COLORS.filter(color => !this.usedColors.has(color));
    const selectedColor = availableColors[Math.floor(Math.random() * availableColors.length)];
    
    // Mark color as used
    this.usedColors.add(selectedColor);
    
    return selectedColor;
  }

  /**
   * Create empty power-up inventory
   */
  private createEmptyPowerUpInventory(): PowerUpInventory {
    return {
      invisibility: false,
    };
  }

  /**
   * Create initial player stats
   */
  private createInitialStats(joinTime: number): PlayerStats {
    return {
      tags: 0,
      escapes: 0,
      timeAsIt: 0,
      powerUpsCollected: 0,
      timesTagged: 0,
      joinTime,
    };
  }

  /**
   * Sanitize player name
   */
  private sanitizePlayerName(name: string): string {
    return name
      .trim()
      .slice(0, 20) // Max length
      .replace(/[<>\"'&]/g, '') // Remove dangerous characters
      .replace(/\s+/g, ' ') // Normalize whitespace
      || 'Anonymous'; // Fallback name
  }
}
