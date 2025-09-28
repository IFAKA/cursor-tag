/**
 * Power-up rendering component for Phase 3
 * Visual polish and power-up system
 */

import React, { useRef, useEffect, useCallback, useState } from 'react';
import { useUnifiedAnimation } from '@/hooks/useUnifiedAnimation';
import { PowerUp } from '@/types/powerup';
import { POWERUP_CONFIG } from '@/lib/powerUps';

interface PowerUpRendererProps {
  powerUps: PowerUp[];
  onPowerUpClick?: (powerUpId: string, position: { x: number; y: number }) => void;
  currentPlayerId?: string;
  width: number;
  height: number;
}

export const PowerUpRenderer: React.FC<PowerUpRendererProps> = ({
  powerUps,
  onPowerUpClick,
  currentPlayerId,
  width,
  height
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [spawnAnimations, setSpawnAnimations] = useState<Array<{
    id: string;
    x: number;
    y: number;
    startTime: number;
    duration: number;
  }>>([]);
  const [disappearAnimations, setDisappearAnimations] = useState<Array<{
    id: string;
    x: number;
    y: number;
    startTime: number;
    duration: number;
  }>>([]);
  
  // Unified animation system
  const { addCallback, removeCallback } = useUnifiedAnimation();

  // Set canvas dimensions
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.width = width;
      canvas.height = height;
    }
  }, [width, height]);

  // Track power-up changes for animations
  useEffect(() => {
    // Check for new power-ups (spawn animation)
    powerUps.forEach(powerUp => {
      setSpawnAnimations(prev => {
        if (!prev.some(anim => anim.id === powerUp.id)) {
          return [...prev, {
            id: powerUp.id,
            x: powerUp.position.x,
            y: powerUp.position.y,
            startTime: Date.now(),
            duration: 1000 // 1 second spawn animation
          }];
        }
        return prev;
      });
    });

    // Clean up old spawn animations
    setSpawnAnimations(prev => prev.filter(anim => 
      Date.now() - anim.startTime < anim.duration
    ));
  }, [powerUps]);

  // Listen for power-up collection events
  useEffect(() => {
    const handlePowerUpCollected = (event: CustomEvent) => {
      const { powerUpId, position } = event.detail;
      setDisappearAnimations(prev => [...prev, {
        id: `disappear-${powerUpId}`,
        x: position.x,
        y: position.y,
        startTime: Date.now(),
        duration: 500 // 0.5 second disappear animation
      }]);
    };

    window.addEventListener('powerup:collected', handlePowerUpCollected as EventListener);
    
    return () => {
      window.removeEventListener('powerup:collected', handlePowerUpCollected as EventListener);
    };
  }, []);

  // Handle power-up click
  const handlePowerUpClick = useCallback((event: React.MouseEvent<HTMLCanvasElement>) => {
    if (!onPowerUpClick) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    // Check if click is on a power-up
    let clickedPowerUp = false;
    for (const powerUp of powerUps) {
      const dx = powerUp.position.x - x;
      const dy = powerUp.position.y - y;
      const distanceSquared = dx * dx + dy * dy;
      
      if (distanceSquared <= 400) { // 20px radius squared (400)
        onPowerUpClick(powerUp.id, { x, y });
        clickedPowerUp = true;
        break;
      }
    }

    // If no power-up was clicked, let the click pass through to the main canvas
    if (!clickedPowerUp) {
      event.stopPropagation();
    }
  }, [powerUps, onPowerUpClick]);

  // Render power-ups
  const renderPowerUps = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Render each power-up
    powerUps.forEach(powerUp => {
      renderPowerUp(ctx, powerUp);
    });

    // Render spawn animations
    spawnAnimations.forEach(anim => {
      renderSpawnAnimation(ctx, anim);
    });

    // Render disappear animations
    disappearAnimations.forEach(anim => {
      renderDisappearAnimation(ctx, anim);
    });
  }, [powerUps, spawnAnimations, disappearAnimations]);

  // Render individual power-up
  const renderPowerUp = (ctx: CanvasRenderingContext2D, powerUp: PowerUp) => {
    const { position, type } = powerUp;
    const config = POWERUP_CONFIG[type];
    const x = position.x;
    const y = position.y;

    // Enhanced animation properties
    const time = Date.now() - powerUp.spawnTime;
    const pulse = Math.sin(time * 0.003) * 0.15 + 0.85; // 0.7 to 1.0 - smoother pulse
    const rotation = time * 0.003; // Same speed as pulse animation

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(pulse, pulse);
    // Don't rotate the entire power-up, let the internal elements handle their own rotation
    // ctx.rotate(rotation); // Removed - let internal elements rotate

    // Power-up specific rendering
    switch (type) {
      case 'invisibility':
        renderInvisibilityPowerUp(ctx, config);
        break;
    }

    ctx.restore();

    // Draw collection indicator
    if (currentPlayerId) {
      const distance = Math.sqrt(
        Math.pow(position.x - x, 2) + Math.pow(position.y - y, 2)
      );
      
      if (distance <= 30) { // Show collection hint
        ctx.save();
        ctx.translate(x, y);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, 25, 0, 2 * Math.PI);
        ctx.stroke();
        ctx.restore();
      }
    }
  };


  // Render invisibility power-up with new style
  const renderInvisibilityPowerUp = (ctx: CanvasRenderingContext2D, config: any) => {
    const radius = 20;
    const time = Date.now() * 0.003; // Animation speed
    
    // 1. Outer pulsing ring with dotted border
    ctx.save();
    ctx.strokeStyle = config.color;
    ctx.lineWidth = 4;
    ctx.setLineDash([6, 6]); // Dotted pattern
    ctx.globalAlpha = 0.8 + Math.sin(time * 2) * 0.2; // Pulsing alpha
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, 2 * Math.PI);
    ctx.stroke();
    
    // 2. Inner dotted ring
    ctx.strokeStyle = config.color;
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]); // Smaller dots
    ctx.globalAlpha = 0.6 + Math.sin(time * 3) * 0.2;
    ctx.beginPath();
    ctx.arc(0, 0, radius - 8, 0, 2 * Math.PI);
    ctx.stroke();
    
    // Reset line dash
    ctx.setLineDash([]);
    
    // 3. Rotating triangle with glow effect
    ctx.save();
    ctx.rotate(time * 2); // Rotate with animation
    ctx.shadowColor = config.color;
    ctx.shadowBlur = 12;
    ctx.fillStyle = config.color;
    
    // Main triangle
    ctx.beginPath();
    ctx.moveTo(0, -8); // Top point
    ctx.lineTo(-6, 6); // Bottom left
    ctx.lineTo(6, 6);  // Bottom right
    ctx.closePath();
    ctx.fill();
    
    // Inner triangle with different color
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.beginPath();
    ctx.moveTo(0, -5);
    ctx.lineTo(-4, 3);
    ctx.lineTo(4, 3);
    ctx.closePath();
    ctx.fill();
    
    // 4. Center dot
    ctx.fillStyle = config.color;
    ctx.beginPath();
    ctx.arc(0, 0, 2, 0, 2 * Math.PI);
    ctx.fill();
    
    ctx.restore();
    
    // 5. Floating particles around the power-up
    ctx.save();
    ctx.globalAlpha = 0.7;
    ctx.fillStyle = config.color;
    for (let i = 0; i < 6; i++) {
      const angle = (time * 1.5 + i * Math.PI / 3) % (Math.PI * 2);
      const distance = 25 + Math.sin(time * 4 + i) * 5;
      const x = Math.cos(angle) * distance;
      const y = Math.sin(angle) * distance;
      const size = 2 + Math.sin(time * 3 + i) * 1;
      
      ctx.beginPath();
      ctx.arc(x, y, size, 0, 2 * Math.PI);
      ctx.fill();
    }
    ctx.restore();
    
    ctx.restore();
  };

  // Render spawn animation
  const renderSpawnAnimation = (ctx: CanvasRenderingContext2D, anim: any) => {
    const progress = Math.min((Date.now() - anim.startTime) / anim.duration, 1);
    const scale = progress; // Scale from 0 to 1
    const alpha = progress; // Fade from 0 to 1

    ctx.save();
    ctx.translate(anim.x, anim.y);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;

    // Elegant spawn effect - expanding rings
    const ringCount = 3;
    for (let i = 0; i < ringCount; i++) {
      const ringProgress = Math.max(0, progress - (i * 0.2));
      const ringScale = ringProgress * (1.5 + i * 0.3);
      const ringAlpha = (1 - ringProgress) * 0.6;
      
      ctx.strokeStyle = '#8B5CF6';
      ctx.lineWidth = 2;
      ctx.globalAlpha = ringAlpha;
      ctx.beginPath();
      ctx.arc(0, 0, 12 * ringScale, 0, 2 * Math.PI);
      ctx.stroke();
    }

    // Central glow
    ctx.globalAlpha = alpha * 0.8;
    ctx.fillStyle = '#8B5CF6';
    ctx.beginPath();
    ctx.arc(0, 0, 8 * progress, 0, 2 * Math.PI);
    ctx.fill();

    ctx.restore();
  };

  // Render disappear animation
  const renderDisappearAnimation = (ctx: CanvasRenderingContext2D, anim: any) => {
    const progress = Math.min((Date.now() - anim.startTime) / anim.duration, 1);
    const scale = 1 + progress * 0.3; // Scale from 1 to 1.3
    const alpha = 1 - progress; // Fade from 1 to 0

    ctx.save();
    ctx.translate(anim.x, anim.y);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;

    // Elegant disappear effect - shrinking rings
    const ringCount = 2;
    for (let i = 0; i < ringCount; i++) {
      const ringProgress = Math.max(0, 1 - progress - (i * 0.3));
      const ringScale = ringProgress * (1.2 - i * 0.2);
      const ringAlpha = ringProgress * 0.8;
      
      ctx.strokeStyle = '#8B5CF6';
      ctx.lineWidth = 3;
      ctx.globalAlpha = ringAlpha;
      ctx.beginPath();
      ctx.arc(0, 0, 10 * ringScale, 0, 2 * Math.PI);
      ctx.stroke();
    }

    // Central fade
    ctx.globalAlpha = alpha * 0.6;
    ctx.fillStyle = '#8B5CF6';
    ctx.beginPath();
    ctx.arc(0, 0, 6 * (1 - progress), 0, 2 * Math.PI);
    ctx.fill();

    ctx.restore();
  };

  // Unified animation loop
  useEffect(() => {
    const animationId = 'powerup-renderer';
    addCallback(animationId, renderPowerUps, 1); // Priority 1 for power-ups
    
    return () => {
      removeCallback(animationId);
    };
  }, [addCallback, removeCallback, renderPowerUps]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none"
      style={{ imageRendering: 'pixelated' }}
    />
  );
};
