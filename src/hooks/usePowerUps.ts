/**
 * Power-up management hook for Phase 3
 * Visual polish and power-up system
 */

import { useState, useEffect, useCallback } from 'react';
import { PowerUp, PowerUpEffect, PowerUpType } from '@/types/powerup';
import { powerUpManager } from '@/lib/powerUps';

export interface UsePowerUpsReturn {
  powerUps: PowerUp[];
  playerEffects: PowerUpEffect[];
  collectPowerUp: (powerUpId: string, playerId: string) => boolean;
  hasEffect: (type: PowerUpType) => boolean;
  isInvisible: boolean;
}

export const usePowerUps = (playerId?: string): UsePowerUpsReturn => {
  const [powerUps, setPowerUps] = useState<PowerUp[]>([]);
  const [playerEffects, setPlayerEffects] = useState<PowerUpEffect[]>([]);

  // Start power-up system when hook is used
  useEffect(() => {
    powerUpManager.start();
    return () => {
      powerUpManager.destroy();
    };
  }, []);

  // Update power-ups list
  const updatePowerUps = useCallback(() => {
    const activePowerUps = powerUpManager.getActivePowerUps();
    setPowerUps(activePowerUps);
  }, []);

  // Update player effects
  const updatePlayerEffects = useCallback(() => {
    if (playerId) {
      const effects = powerUpManager.getPlayerEffects(playerId);
      setPlayerEffects(effects);
    }
  }, [playerId]);

  // Collect power-up
  const collectPowerUp = useCallback((powerUpId: string, playerId: string): boolean => {
    const success = powerUpManager.collectPowerUp(powerUpId, playerId);
    if (success) {
      updatePowerUps();
      updatePlayerEffects();
    }
    return success;
  }, [updatePowerUps, updatePlayerEffects]);

  // Check if player has specific effect
  const hasEffect = useCallback((type: PowerUpType): boolean => {
    if (!playerId) return false;
    return powerUpManager.hasEffect(playerId, type);
  }, [playerId]);


  // Check if player is invisible
  const isInvisible = hasEffect('invisibility');


  // Listen for power-up events
  useEffect(() => {
    const handlePowerUpSpawn = () => {
      updatePowerUps();
    };

    const handlePowerUpCollected = () => {
      updatePowerUps();
    };

    const handlePowerUpActivated = () => {
      updatePlayerEffects();
    };

    // Listen for custom events
    window.addEventListener('powerup:spawn', handlePowerUpSpawn);
    window.addEventListener('powerup:collected', handlePowerUpCollected);
    window.addEventListener('powerup:activated', handlePowerUpActivated);

    // Initial update
    updatePowerUps();
    updatePlayerEffects();

    // Cleanup
    return () => {
      window.removeEventListener('powerup:spawn', handlePowerUpSpawn);
      window.removeEventListener('powerup:collected', handlePowerUpCollected);
      window.removeEventListener('powerup:activated', handlePowerUpActivated);
    };
  }, [updatePowerUps, updatePlayerEffects]);

  // Update effects periodically
  useEffect(() => {
    const interval = setInterval(() => {
      updatePlayerEffects();
    }, 100);

    return () => clearInterval(interval);
  }, [updatePlayerEffects]);

  return {
    powerUps,
    playerEffects,
    collectPowerUp,
    hasEffect,
    isInvisible,
  };
};
