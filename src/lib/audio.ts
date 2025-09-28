/**
 * Audio System - Round system sound effects
 * Handles round start, warnings, end, and break sounds
 */

export class AudioManager {
  private static instance: AudioManager;
  private audioContext: AudioContext | null = null;
  private sounds: Map<string, AudioBuffer> = new Map();
  private isEnabled: boolean = true;
  private volume: number = 0.7;

  private constructor() {
    this.initializeAudioContext();
  }

  public static getInstance(): AudioManager {
    if (!AudioManager.instance) {
      AudioManager.instance = new AudioManager();
    }
    return AudioManager.instance;
  }

  /**
   * Initialize audio context
   */
  private initializeAudioContext(): void {
    // Only initialize on client side
    if (typeof window === 'undefined') {
      return;
    }
    
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    } catch (error) {
      console.warn('Audio context not supported:', error);
    }
  }

  /**
   * Enable/disable audio
   */
  public setEnabled(enabled: boolean): void {
    this.isEnabled = enabled;
  }

  /**
   * Set volume level
   */
  public setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, volume));
  }

  /**
   * Play round start sound
   */
  public playRoundStart(): void {
    if (!this.isEnabled || !this.audioContext) return;
    
    this.playTone(440, 0.5, 'sine'); // A4 note
    setTimeout(() => this.playTone(554, 0.3, 'sine'), 200); // C#5 note
    setTimeout(() => this.playTone(659, 0.8, 'sine'), 400); // E5 note
  }

  /**
   * Play 30-second warning sound - REMOVED
   */
  public playWarning30s(): void {
    // No sound at 30 seconds - intentionally disabled
    return;
  }

  /**
   * Play 10-second warning sound - One sound per second
   */
  public playWarning10s(): void {
    if (!this.isEnabled || !this.audioContext) return;
    
    // Single beep for 10-second countdown - 1 second duration
    this.playTone(220, 1.0, 'sine'); // A3 note (220Hz) - 1 second beep
  }

  /**
   * Play final countdown sound - One sound per second
   */
  public playFinalCountdown(): void {
    if (!this.isEnabled || !this.audioContext) return;
    
    // Single beep for final countdown - 1 second duration
    this.playTone(880, 1.0, 'sine'); // A5 note - 1 second beep
  }

  /**
   * Play round end sound
   */
  public playRoundEnd(): void {
    if (!this.isEnabled || !this.audioContext) return;
    
    // Victory fanfare
    this.playTone(523, 0.3, 'sine'); // C5
    setTimeout(() => this.playTone(659, 0.3, 'sine'), 300); // E5
    setTimeout(() => this.playTone(784, 0.3, 'sine'), 600); // G5
    setTimeout(() => this.playTone(1047, 0.8, 'sine'), 900); // C6
  }

  /**
   * Play new round sound
   */
  public playNewRound(): void {
    if (!this.isEnabled || !this.audioContext) return;
    
    this.playTone(659, 0.4, 'sine'); // E5 note
    setTimeout(() => this.playTone(784, 0.4, 'sine'), 200); // G5 note
    setTimeout(() => this.playTone(1047, 0.6, 'sine'), 400); // C6 note
  }

  /**
   * Play break start sound
   */
  public playBreakStart(): void {
    if (!this.isEnabled || !this.audioContext) return;
    
    this.playTone(392, 0.5, 'sine'); // G4 note
    setTimeout(() => this.playTone(349, 0.5, 'sine'), 300); // F4 note
  }

  /**
   * Play winner sound
   */
  public playWinner(): void {
    if (!this.isEnabled || !this.audioContext) return;
    
    // Extended victory fanfare
    this.playTone(523, 0.2, 'sine'); // C5
    setTimeout(() => this.playTone(659, 0.2, 'sine'), 200); // E5
    setTimeout(() => this.playTone(784, 0.2, 'sine'), 400); // G5
    setTimeout(() => this.playTone(1047, 0.2, 'sine'), 600); // C6
    setTimeout(() => this.playTone(1319, 0.4, 'sine'), 800); // E6
  }

  /**
   * Play a tone
   */
  private playTone(frequency: number, duration: number, type: OscillatorType = 'sine'): void {
    if (!this.audioContext) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
    oscillator.type = type;

    gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(this.volume * 0.3, this.audioContext.currentTime + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + duration);
  }

  /**
   * Play tag sound - SUCCESS SOUND
   * Distinctive ascending chime pattern
   */
  public playTag(): void {
    if (!this.isEnabled || !this.audioContext) return;
    
    // Success chime: ascending major chord
    this.playTone(523, 0.15, 'sine'); // C5
    setTimeout(() => this.playTone(659, 0.15, 'sine'), 50); // E5
    setTimeout(() => this.playTone(784, 0.2, 'sine'), 100); // G5
  }

  /**
   * Play miss sound - FAILURE SOUND
   * Distinctive descending buzz pattern
   */
  public playMiss(): void {
    if (!this.isEnabled || !this.audioContext) return;
    
    // Failure buzz: descending sawtooth
    this.playTone(400, 0.1, 'sawtooth');
    setTimeout(() => this.playTone(300, 0.1, 'sawtooth'), 50);
    setTimeout(() => this.playTone(200, 0.15, 'sawtooth'), 100);
  }

  /**
   * Play power-up sound - COLLECTION SOUND
   * Distinctive magical sparkle pattern
   */
  public playPowerUp(): void {
    if (!this.isEnabled || !this.audioContext) return;
    
    // Magical sparkle: quick ascending arpeggio
    this.playTone(659, 0.08, 'sine'); // E5
    setTimeout(() => this.playTone(784, 0.08, 'sine'), 40); // G5
    setTimeout(() => this.playTone(988, 0.08, 'sine'), 80); // B5
    setTimeout(() => this.playTone(1319, 0.12, 'sine'), 120); // E6
  }

  /**
   * Play stun sound - STUN EFFECT
   * Distinctive low rumble with crackle
   */
  public playStun(): void {
    if (!this.isEnabled || !this.audioContext) return;
    
    // Stun rumble: low frequency with crackle
    this.playTone(100, 0.2, 'sawtooth');
    setTimeout(() => this.playTone(80, 0.15, 'sawtooth'), 50);
    setTimeout(() => this.playTone(60, 0.1, 'sawtooth'), 100);
    // Add crackle effect
    setTimeout(() => this.playTone(200, 0.05, 'square'), 150);
  }

  /**
   * Play slowed down sound - SLOW EFFECT
   * Distinctive descending slide pattern
   */
  public playSlowedDown(): void {
    if (!this.isEnabled || !this.audioContext) return;
    
    // Slow effect: descending slide with echo
    this.playTone(800, 0.1, 'triangle');
    setTimeout(() => this.playTone(600, 0.1, 'triangle'), 50);
    setTimeout(() => this.playTone(400, 0.1, 'triangle'), 100);
    setTimeout(() => this.playTone(300, 0.15, 'triangle'), 150);
  }

  /**
   * Play join game sound - SUBTLE WELCOME
   * Gentle, welcoming sound for new players
   */
  public playJoinGame(): void {
    if (!this.isEnabled || !this.audioContext) return;
    
    // Subtle welcome: gentle ascending chime
    this.playTone(440, 0.2, 'sine'); // A4 note
    setTimeout(() => this.playTone(523, 0.15, 'sine'), 100); // C5 note
    setTimeout(() => this.playTone(659, 0.1, 'sine'), 200); // E5 note
  }
}

// Export singleton instance
export const audioManager = AudioManager.getInstance();