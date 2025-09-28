/**
 * Audio hook for Phase 3
 * Visual polish and sound effects
 */

import { useState, useEffect, useCallback } from 'react';
import { audioManager } from '@/lib/audio';

export interface UseAudioReturn {
  enabled: boolean;
  volume: number;
  playTagSound: () => void;
  playMissSound: () => void;
  playPowerUpSound: () => void;
  playBackgroundMusic: () => void;
  setEnabled: (enabled: boolean) => void;
  setVolume: (volume: number) => void;
}

export const useAudio = (): UseAudioReturn => {
  const [enabled, setEnabledState] = useState(audioManager.isEnabled());
  const [volume, setVolumeState] = useState(audioManager.getVolume());

  // Play tag sound
  const playTagSound = useCallback(() => {
    audioManager.playTagSound();
  }, []);

  // Play miss sound
  const playMissSound = useCallback(() => {
    audioManager.playMissSound();
  }, []);

  // Play power-up sound
  const playPowerUpSound = useCallback(() => {
    audioManager.playPowerUpSound();
  }, []);

  // Play background music
  const playBackgroundMusic = useCallback(() => {
    audioManager.playBackgroundMusic();
  }, []);

  // Set audio enabled
  const setEnabled = useCallback((enabled: boolean) => {
    audioManager.setEnabled(enabled);
    setEnabledState(enabled);
  }, []);

  // Set volume
  const setVolume = useCallback((volume: number) => {
    audioManager.setVolume(volume);
    setVolumeState(volume);
  }, []);

  // Listen for audio events
  useEffect(() => {
    const handleTagEvent = () => {
      if (enabled) playTagSound();
    };

    const handleMissEvent = () => {
      if (enabled) playMissSound();
    };

    const handlePowerUpEvent = () => {
      if (enabled) playPowerUpSound();
    };

    // Listen for custom events
    window.addEventListener('game:tagged', handleTagEvent);
    window.addEventListener('game:miss', handleMissEvent);
    window.addEventListener('powerup:collected', handlePowerUpEvent);

    return () => {
      window.removeEventListener('game:tagged', handleTagEvent);
      window.removeEventListener('game:miss', handleMissEvent);
      window.removeEventListener('powerup:collected', handlePowerUpEvent);
    };
  }, [enabled, playTagSound, playMissSound, playPowerUpSound]);

  return {
    enabled,
    volume,
    playTagSound,
    playMissSound,
    playPowerUpSound,
    playBackgroundMusic,
    setEnabled,
    setVolume,
  };
};
