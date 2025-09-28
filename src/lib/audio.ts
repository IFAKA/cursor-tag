/**
 * Audio management for Phase 3
 * Visual polish and sound effects
 */

export interface AudioConfig {
  enabled: boolean;
  volume: number;
  sounds: {
    tag: string;
    miss: string;
    powerup: string;
    background: string;
  };
}

export class AudioManager {
  private config: AudioConfig;
  private audioContext: AudioContext | null = null;
  private sounds: Map<string, AudioBuffer> = new Map();

  constructor() {
    this.config = {
      enabled: true,
      volume: 0.7,
      sounds: {
        tag: '/sounds/tag.mp3',
        miss: '/sounds/miss.mp3',
        powerup: '/sounds/powerup.mp3',
        background: '/sounds/background.mp3',
      },
    };

    this.initializeAudio();
  }

  /**
   * Initialize audio context
   */
  private async initializeAudio(): Promise<void> {
    if (typeof window === 'undefined') return;
    
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      await this.loadSounds();
    } catch (error) {
      console.warn('Audio initialization failed:', error);
      this.config.enabled = false;
    }
  }

  /**
   * Load sound files
   */
  private async loadSounds(): Promise<void> {
    if (!this.audioContext) return;

    for (const [name, url] of Object.entries(this.config.sounds)) {
      try {
        const response = await fetch(url);
        if (!response.ok) {
          console.warn(`Sound file ${name} not found at ${url}`);
          continue;
        }
        const arrayBuffer = await response.arrayBuffer();
        const audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer);
        this.sounds.set(name, audioBuffer);
        console.log(`Loaded sound: ${name}`);
      } catch (error) {
        console.warn(`Failed to load sound ${name}:`, error);
      }
    }
  }

  /**
   * Play a sound effect
   */
  public playSound(soundName: string, volume: number = 1): void {
    if (!this.config.enabled || !this.audioContext) return;

    let audioBuffer = this.sounds.get(soundName);
    if (!audioBuffer) {
      // Create fallback beep sound
      const fallbackBuffer = this.createBeepSound(soundName);
      if (!fallbackBuffer) return;
      audioBuffer = fallbackBuffer;
    }

    try {
      const source = this.audioContext.createBufferSource();
      const gainNode = this.audioContext.createGain();
      
      source.buffer = audioBuffer;
      gainNode.gain.value = this.config.volume * volume;
      
      source.connect(gainNode);
      gainNode.connect(this.audioContext.destination);
      
      source.start();
    } catch (error) {
      console.warn(`Failed to play sound ${soundName}:`, error);
    }
  }

  /**
   * Create a simple beep sound as fallback
   */
  private createBeepSound(soundName: string): AudioBuffer | null {
    if (!this.audioContext) return null;

    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.2; // 200ms
    const length = sampleRate * duration;
    const buffer = this.audioContext.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    // Create different beep frequencies for different sounds
    let frequency = 440; // Default A4
    if (soundName === 'tag') frequency = 880; // A5
    else if (soundName === 'miss') frequency = 220; // A3
    else if (soundName === 'powerup') frequency = 660; // E5

    for (let i = 0; i < length; i++) {
      data[i] = Math.sin(2 * Math.PI * frequency * i / sampleRate) * 0.1;
    }

    this.sounds.set(soundName, buffer);
    console.log(`Created beep sound for ${soundName} at ${frequency}Hz`);
    return buffer;
  }

  /**
   * Play tag sound
   */
  public playTagSound(): void {
    this.playSound('tag', 0.8);
  }

  /**
   * Play miss sound
   */
  public playMissSound(): void {
    this.playSound('miss', 0.6);
  }

  /**
   * Play power-up sound
   */
  public playPowerUpSound(): void {
    this.playSound('powerup', 0.7);
  }

  /**
   * Play background music
   */
  public playBackgroundMusic(): void {
    if (!this.config.enabled) return;
    this.playSound('background', 0.3);
  }

  /**
   * Set audio enabled
   */
  public setEnabled(enabled: boolean): void {
    this.config.enabled = enabled;
  }

  /**
   * Set volume
   */
  public setVolume(volume: number): void {
    this.config.volume = Math.max(0, Math.min(1, volume));
  }

  /**
   * Get current volume
   */
  public getVolume(): number {
    return this.config.volume;
  }

  /**
   * Check if audio is enabled
   */
  public isEnabled(): boolean {
    return this.config.enabled;
  }
}

// Export singleton instance
export const audioManager = new AudioManager();
