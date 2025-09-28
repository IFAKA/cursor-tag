/**
 * useAudio Hook - Audio system management
 * Handles round sounds, warnings, and audio feedback
 */

import { useEffect, useCallback } from 'react';
import { useRoundSystem } from './useRoundSystem';
import { audioManager } from '../lib/audio';

export const useAudio = () => {
  const { roundState, warning, winner } = useRoundSystem();

  // Play round start sound
  useEffect(() => {
    if (roundState?.status === 'active') {
      audioManager.playRoundStart();
    }
  }, [roundState?.status, roundState?.roundNumber]);

  // Play warning sounds
  useEffect(() => {
    if (warning) {
      switch (warning.type) {
        case '30s':
          audioManager.playWarning30s();
          break;
        case '10s':
          audioManager.playWarning10s();
          break;
        case 'final':
          audioManager.playFinalCountdown();
          break;
      }
    }
  }, [warning]);

  // Play round end sound
  useEffect(() => {
    if (roundState?.status === 'finished') {
      audioManager.playRoundEnd();
    }
  }, [roundState?.status]);

  // Play winner sound
  useEffect(() => {
    if (winner) {
      audioManager.playWinner();
    }
  }, [winner]);

  // Play break start sound
  useEffect(() => {
    if (roundState?.status === 'break') {
      audioManager.playBreakStart();
    }
  }, [roundState?.status]);

  // Audio control functions
  const setAudioEnabled = useCallback((enabled: boolean) => {
    audioManager.setEnabled(enabled);
  }, []);

  const setVolume = useCallback((volume: number) => {
    audioManager.setVolume(volume);
  }, []);

  const playTagSound = useCallback(() => {
    audioManager.playTag();
  }, []);

  const playMissSound = useCallback(() => {
    audioManager.playMiss();
  }, []);

  const playPowerUpSound = useCallback(() => {
    audioManager.playPowerUp();
  }, []);

  const playStunSound = useCallback(() => {
    audioManager.playStun();
  }, []);

  const playSlowedDownSound = useCallback(() => {
    audioManager.playSlowedDown();
  }, []);

  const playJoinGameSound = useCallback(() => {
    audioManager.playJoinGame();
  }, []);

  return {
    setAudioEnabled,
    setVolume,
    playTagSound,
    playMissSound,
    playPowerUpSound,
    playStunSound,
    playSlowedDownSound,
    playJoinGameSound,
  };
};