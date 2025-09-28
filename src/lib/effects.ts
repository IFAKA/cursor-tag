/**
 * Visual effects utilities for Phase 3
 * Visual polish and enhanced feedback
 */

export interface ScreenShakeConfig {
  intensity: number;
  duration: number;
  frequency: number;
  startTime: number;
}

export interface ParticleEffect {
  id: string;
  x: number;
  y: number;
  color: string;
  startTime: number;
  duration: number;
  type: 'explosion' | 'trail' | 'sparkle';
}

export class EffectsManager {
  private screenShake: ScreenShakeConfig | null = null;
  private particles: Map<string, ParticleEffect> = new Map();
  private animationFrame: number | null = null;

  constructor() {
    // Don't start animation loop automatically
    // It will be started when needed
  }

  /**
   * Start animation loop
   */
  private startAnimationLoop(): void {
    if (typeof window === 'undefined') return;
    if (this.animationFrame) return; // Already running
    
    const animate = () => {
      this.updateEffects();
      this.animationFrame = requestAnimationFrame(animate);
    };
    this.animationFrame = requestAnimationFrame(animate);
  }

  /**
   * Start effects system
   */
  public start(): void {
    if (typeof window !== 'undefined' && !this.animationFrame) {
      this.startAnimationLoop();
    }
  }

  /**
   * Update all effects
   */
  private updateEffects(): void {
    this.updateScreenShake();
    this.updateParticles();
  }

  /**
   * Update screen shake
   */
  private updateScreenShake(): void {
    if (!this.screenShake) return;

    const elapsed = Date.now() - this.screenShake.startTime;
    const progress = elapsed / this.screenShake.duration;

    if (progress >= 1) {
      this.screenShake = null;
      this.resetScreenShake();
      return;
    }

    const intensity = this.screenShake.intensity * (1 - progress);
    const x = Math.sin(elapsed * this.screenShake.frequency) * intensity;
    const y = Math.cos(elapsed * this.screenShake.frequency) * intensity;

    this.applyScreenShake(x, y);
  }

  /**
   * Update particles
   */
  private updateParticles(): void {
    const now = Date.now();
    const expiredParticles: string[] = [];

    this.particles.forEach((particle, id) => {
      if (now - particle.startTime >= particle.duration) {
        expiredParticles.push(id);
      }
    });

    expiredParticles.forEach(id => {
      this.particles.delete(id);
    });
  }

  /**
   * Apply screen shake
   */
  private applyScreenShake(x: number, y: number): void {
    if (typeof window === 'undefined') return;
    
    const gameContainer = document.querySelector('.game-container');
    if (gameContainer) {
      (gameContainer as HTMLElement).style.transform = `translate(${x}px, ${y}px)`;
    }
  }

  /**
   * Reset screen shake
   */
  private resetScreenShake(): void {
    if (typeof window === 'undefined') return;
    
    const gameContainer = document.querySelector('.game-container');
    if (gameContainer) {
      (gameContainer as HTMLElement).style.transform = 'translate(0px, 0px)';
    }
  }

  /**
   * Trigger screen shake
   */
  public triggerScreenShake(intensity: number = 5, duration: number = 300): void {
    this.screenShake = {
      intensity,
      duration,
      frequency: 0.02,
      startTime: Date.now(),
    };
  }

  /**
   * Create particle effect
   */
  public createParticleEffect(
    x: number,
    y: number,
    color: string,
    type: 'explosion' | 'trail' | 'sparkle',
    duration: number = 1000
  ): void {
    const particle: ParticleEffect = {
      id: `particle-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      x,
      y,
      color,
      startTime: Date.now(),
      duration,
      type,
    };

    this.particles.set(particle.id, particle);
  }

  /**
   * Get active particles
   */
  public getActiveParticles(): ParticleEffect[] {
    return Array.from(this.particles.values());
  }

  /**
   * Create explosion effect
   */
  public createExplosion(x: number, y: number, color: string): void {
    this.createParticleEffect(x, y, color, 'explosion', 800);
  }

  /**
   * Create trail effect
   */
  public createTrail(x: number, y: number, color: string): void {
    this.createParticleEffect(x, y, color, 'trail', 500);
  }

  /**
   * Create sparkle effect
   */
  public createSparkle(x: number, y: number, color: string): void {
    this.createParticleEffect(x, y, color, 'sparkle', 300);
  }

  /**
   * Cleanup
   */
  public destroy(): void {
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
    }
    this.resetScreenShake();
  }
}

// Export singleton instance
export const effectsManager = new EffectsManager();
