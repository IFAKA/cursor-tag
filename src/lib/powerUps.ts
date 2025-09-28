/**
 * Power-up logic and management for Phase 3
 * Visual polish and power-up system
 */

import { PowerUp, PowerUpType, PowerUpConfig, PowerUpEffect } from '@/types/powerup';

export const POWERUP_CONFIG: PowerUpConfig = {
  invisibility: {
    duration: 5000, // 5 seconds
    color: '#8B5CF6', // Purple
    spawnChance: 0.1, // 10% chance per second
  },
};

export class PowerUpManager {
  private powerUps: Map<string, PowerUp> = new Map();
  private activeEffects: Map<string, PowerUpEffect> = new Map();
  private spawnTimer: NodeJS.Timeout | null = null;
  private effectTimer: NodeJS.Timeout | null = null;

  constructor() {
    // Don't start timers automatically
    // They will be started when needed
  }

  /**
   * Start power-up system
   */
  public start(): void {
    if (typeof window !== 'undefined') {
      this.startSpawnTimer();
      this.startEffectTimer();
    }
  }

  /**
   * Start power-up spawning timer
   */
  private startSpawnTimer(): void {
    this.spawnTimer = setInterval(() => {
      this.attemptSpawn();
    }, 1000); // Check every second
  }

  /**
   * Start effect management timer
   */
  private startEffectTimer(): void {
    this.effectTimer = setInterval(() => {
      this.updateEffects();
    }, 100); // Update every 100ms for smooth effects
  }

  /**
   * Attempt to spawn a power-up
   */
  private attemptSpawn(): void {
    const totalChance = Object.values(POWERUP_CONFIG).reduce(
      (sum, config) => sum + config.spawnChance, 
      0
    );
    
    if (Math.random() < totalChance) {
      this.spawnRandomPowerUp();
    }
  }

  /**
   * Spawn a random power-up
   */
  private spawnRandomPowerUp(): void {
    const types: PowerUpType[] = ['invisibility'];
    const randomType = types[Math.floor(Math.random() * types.length)];
    
    const powerUp: PowerUp = {
      id: `powerup-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type: randomType,
      position: {
        x: Math.random() * 1000 + 100, // 100-1100px (within game bounds)
        y: Math.random() * 600 + 100, // 100-700px (within game bounds)
      },
      spawnTime: Date.now(),
      duration: POWERUP_CONFIG[randomType].duration,
      collectedBy: null,
      isActive: true,
    };

    this.powerUps.set(powerUp.id, powerUp);
    
    // Emit spawn event
    this.emitPowerUpSpawn(powerUp);
  }

  /**
   * Collect a power-up
   */
  public collectPowerUp(powerUpId: string, playerId: string): boolean {
    const powerUp = this.powerUps.get(powerUpId);
    if (!powerUp || powerUp.collectedBy) {
      return false;
    }

    powerUp.collectedBy = playerId;
    powerUp.isActive = false;

    // Emit collection event
    this.emitPowerUpCollection(powerUp, playerId);

    // Activate power-up immediately
    this.activatePowerUp(powerUp.type, playerId);

    return true;
  }

  /**
   * Activate a power-up for a player
   */
  private activatePowerUp(type: PowerUpType, playerId: string): void {
    const effect: PowerUpEffect = {
      type,
      playerId,
      startTime: Date.now(),
      duration: POWERUP_CONFIG[type].duration,
      isActive: true,
    };

    this.activeEffects.set(`${playerId}-${type}`, effect);
    
    // Emit activation event
    this.emitPowerUpActivation(effect);
  }

  /**
   * Update active effects
   */
  private updateEffects(): void {
    const now = Date.now();
    const expiredEffects: string[] = [];

    this.activeEffects.forEach((effect, key) => {
      if (now - effect.startTime >= effect.duration) {
        effect.isActive = false;
        expiredEffects.push(key);
      }
    });

    // Remove expired effects
    expiredEffects.forEach(key => {
      this.activeEffects.delete(key);
    });
  }

  /**
   * Get all active power-ups
   */
  public getActivePowerUps(): PowerUp[] {
    return Array.from(this.powerUps.values()).filter(p => p.isActive);
  }

  /**
   * Get all active effects for a player
   */
  public getPlayerEffects(playerId: string): PowerUpEffect[] {
    return Array.from(this.activeEffects.values())
      .filter(effect => effect.playerId === playerId && effect.isActive);
  }

  /**
   * Check if player has specific power-up effect
   */
  public hasEffect(playerId: string, type: PowerUpType): boolean {
    const key = `${playerId}-${type}`;
    const effect = this.activeEffects.get(key);
    return effect ? effect.isActive : false;
  }


  /**
   * Check if player is invisible
   */
  public isPlayerInvisible(playerId: string): boolean {
    return this.hasEffect(playerId, 'invisibility');
  }



  /**
   * Clean up expired power-ups
   */
  public cleanupExpiredPowerUps(): void {
    const now = Date.now();
    const expiredPowerUps: string[] = [];

    this.powerUps.forEach((powerUp, id) => {
      if (now - powerUp.spawnTime > 30000) { // 30 second lifetime
        expiredPowerUps.push(id);
      }
    });

    expiredPowerUps.forEach(id => {
      this.powerUps.delete(id);
    });
  }

  /**
   * Emit power-up spawn event
   */
  private emitPowerUpSpawn(powerUp: PowerUp): void {
    if (typeof window === 'undefined') return;
    
    const event = new CustomEvent('powerup:spawn', {
      detail: { powerUp, timestamp: Date.now() }
    });
    window.dispatchEvent(event);
  }

  /**
   * Emit power-up collection event
   */
  private emitPowerUpCollection(powerUp: PowerUp, playerId: string): void {
    if (typeof window === 'undefined') return;
    
    const event = new CustomEvent('powerup:collected', {
      detail: { 
        powerUpId: powerUp.id, 
        playerId, 
        powerUpType: powerUp.type, 
        timestamp: Date.now() 
      }
    });
    window.dispatchEvent(event);
  }

  /**
   * Emit power-up activation event
   */
  private emitPowerUpActivation(effect: PowerUpEffect): void {
    if (typeof window === 'undefined') return;
    
    const event = new CustomEvent('powerup:activated', {
      detail: { 
        playerId: effect.playerId, 
        powerUpType: effect.type, 
        timestamp: Date.now(),
        duration: effect.duration
      }
    });
    window.dispatchEvent(event);
  }

  /**
   * Cleanup timers
   */
  public destroy(): void {
    if (this.spawnTimer) {
      clearInterval(this.spawnTimer);
    }
    if (this.effectTimer) {
      clearInterval(this.effectTimer);
    }
  }
}

// Export singleton instance
export const powerUpManager = new PowerUpManager();
