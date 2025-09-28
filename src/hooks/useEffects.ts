/**
 * Visual effects hook for Phase 3
 * Visual polish and enhanced feedback
 */

import { useState, useEffect, useCallback } from 'react';
import { effectsManager, ParticleEffect } from '@/lib/effects';
import { audioManager } from '@/lib/audio';

export interface UseEffectsReturn {
  particles: ParticleEffect[];
  triggerScreenShake: (intensity?: number, duration?: number) => void;
  createExplosion: (x: number, y: number, color: string) => void;
  createTrail: (x: number, y: number, color: string) => void;
  createSparkle: (x: number, y: number, color: string) => void;
}

export const useEffects = (): UseEffectsReturn => {
  const [particles, setParticles] = useState<ParticleEffect[]>([]);

  // Start effects system when hook is used
  useEffect(() => {
    effectsManager.start();
    return () => {
      effectsManager.destroy();
    };
  }, []);

  // Update particles
  const updateParticles = useCallback(() => {
    const activeParticles = effectsManager.getActiveParticles();
    setParticles(activeParticles);
  }, []);

  // Trigger screen shake
  const triggerScreenShake = useCallback((intensity: number = 5, duration: number = 300) => {
    effectsManager.triggerScreenShake(intensity, duration);
  }, []);

  // Create explosion effect
  const createExplosion = useCallback((x: number, y: number, color: string) => {
    effectsManager.createExplosion(x, y, color);
    updateParticles();
  }, [updateParticles]);

  // Create trail effect
  const createTrail = useCallback((x: number, y: number, color: string) => {
    effectsManager.createTrail(x, y, color);
    updateParticles();
  }, [updateParticles]);

  // Create sparkle effect
  const createSparkle = useCallback((x: number, y: number, color: string) => {
    effectsManager.createSparkle(x, y, color);
    updateParticles();
  }, [updateParticles]);

  // Listen for effect events
  useEffect(() => {
    const handleTagEvent = (event: CustomEvent) => {
      const data = event.detail;
      // Tag event doesn't need position check - just play sound and effects
      audioManager.playTag();
      triggerScreenShake(3, 200);
    };

    const handleMissEvent = (event: CustomEvent) => {
      const data = event.detail;
      if (data.clickPosition) {
        createExplosion(data.clickPosition.x, data.clickPosition.y, '#f59e0b');
        triggerScreenShake(2, 150);
        audioManager.playMiss();
      }
    };

    const handlePowerUpEvent = (event: CustomEvent) => {
      const data = event.detail;
      if (data.position) {
        createSparkle(data.position.x, data.position.y, '#8b5cf6');
        triggerScreenShake(1, 100);
        audioManager.playPowerUp();
      }
    };

    const handleStunEvent = (event: CustomEvent) => {
      const data = event.detail;
      audioManager.playStun();
    };

    const handleSlowedEvent = (event: CustomEvent) => {
      const data = event.detail;
      audioManager.playSlowedDown();
    };

    const handleJoinEvent = (event: CustomEvent) => {
      const data = event.detail;
      audioManager.playJoinGame();
    };

    // Listen for custom events
    window.addEventListener('game:tagged', handleTagEvent as EventListener);
    window.addEventListener('game:miss', handleMissEvent as EventListener);
    window.addEventListener('powerup:collected', handlePowerUpEvent as EventListener);
    window.addEventListener('player-stunned', handleStunEvent as EventListener);
    window.addEventListener('player-slowed', handleSlowedEvent as EventListener);
    window.addEventListener('player-joined', handleJoinEvent as EventListener);

    return () => {
      window.removeEventListener('game:tagged', handleTagEvent as EventListener);
      window.removeEventListener('game:miss', handleMissEvent as EventListener);
      window.removeEventListener('powerup:collected', handlePowerUpEvent as EventListener);
      window.removeEventListener('player-stunned', handleStunEvent as EventListener);
      window.removeEventListener('player-slowed', handleSlowedEvent as EventListener);
      window.removeEventListener('player-joined', handleJoinEvent as EventListener);
    };
  }, [createExplosion, createSparkle, triggerScreenShake]);

  // Update particles periodically
  useEffect(() => {
    const interval = setInterval(updateParticles, 100);
    return () => clearInterval(interval);
  }, [updateParticles]);

  return {
    particles,
    triggerScreenShake,
    createExplosion,
    createTrail,
    createSparkle,
  };
};
