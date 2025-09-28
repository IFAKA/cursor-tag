'use client';

/**
 * GameCanvas component for rendering cursors
 * Phase 2: Core game logic, player management, and tag mechanics
 */

import React, { useRef, useEffect, useCallback, useState } from 'react';
import { Player } from '@/types/player';

interface GameCanvasProps {
  width: number;
  height: number;
  players: Player[];
  currentPlayerId?: string;
  hasJoinedGame?: boolean;
  isConnected?: boolean;
  onCanvasRef?: (ref: React.RefObject<HTMLCanvasElement>) => void;
  onPlayerClick?: (targetPosition: { x: number; y: number }) => void;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({ 
  width, 
  height, 
  players, 
  currentPlayerId, 
  hasJoinedGame, 
  isConnected, 
  onCanvasRef,
  onPlayerClick
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [poofAnimations, setPoofAnimations] = useState<Array<{
    id: string;
    x: number;
    y: number;
    color: string;
    startTime: number;
  }>>([]);

  const [missAnimations, setMissAnimations] = useState<Array<{
    id: string;
    x: number;
    y: number;
    startTime: number;
  }>>([]);

  // Pass canvas ref to parent component
  useEffect(() => {
    if (onCanvasRef) {
      onCanvasRef(canvasRef);
    }
  }, [onCanvasRef]);

  // Listen for poof animation events
  useEffect(() => {
    const handlePoof = (event: CustomEvent) => {
      const data = event.detail;
      console.log('POOF animation triggered:', data);
      setPoofAnimations(prev => [...prev, {
        id: data.playerId,
        x: data.position.x,
        y: data.position.y,
        color: data.color,
        startTime: Date.now(),
      }]);
    };

    // Listen for custom poof events
    window.addEventListener('player-poof', handlePoof as EventListener);

    // Handle miss events
    const handleMiss = (event: CustomEvent) => {
      const data = event.detail;
      console.log('MISS animation triggered:', data);
      // Get click position from the miss event data
      const clickX = data.clickPosition?.x || 600;
      const clickY = data.clickPosition?.y || 400;
      
      setMissAnimations(prev => [...prev, {
        id: `miss-${Date.now()}`,
        x: clickX, // At click position
        y: clickY,
        startTime: Date.now(),
      }]);
    };

    window.addEventListener('player-miss', handleMiss as EventListener);

    // Clean up old animations
    const cleanup = setInterval(() => {
      setPoofAnimations(prev => prev.filter(anim => Date.now() - anim.startTime < 300)); // 300ms cleanup
      setMissAnimations(prev => prev.filter(anim => Date.now() - anim.startTime < 800)); // 0.8s cleanup for miss
    }, 100);

    return () => {
      clearInterval(cleanup);
      window.removeEventListener('player-poof', handlePoof as EventListener);
      window.removeEventListener('player-miss', handleMiss as EventListener);
    };
  }, []);

  // Handle canvas click for tag attempts
  const handleCanvasClick = useCallback((event: React.MouseEvent<HTMLCanvasElement>) => {
    if (!onPlayerClick || !hasJoinedGame) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    onPlayerClick({ x, y });
  }, [onPlayerClick, hasJoinedGame]);


  const renderFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Render other players first
    players.forEach((player) => {
      if (player.id !== currentPlayerId) {
        renderPlayer(ctx, player);
      }
    });

    // Render current player last (on top) - only if they have joined the game
    const currentPlayer = players.find(player => player.id === currentPlayerId);
    if (currentPlayer && hasJoinedGame) {
      renderPlayer(ctx, currentPlayer);
    }

    // Render poof animations
    poofAnimations.forEach(anim => {
      renderPoofAnimation(ctx, anim);
    });

    // Render miss animations
    missAnimations.forEach(anim => {
      renderMissAnimation(ctx, anim);
    });

    // Render game status overlay
    renderGameStatus(ctx);
  }, [players, width, height, currentPlayerId, hasJoinedGame, isConnected, poofAnimations, missAnimations]);

  const renderPlayer = (ctx: CanvasRenderingContext2D, player: Player) => {
    const { position, color, isIt, clickCooldown, name } = player;
    
    const x = position.x;
    const y = position.y;
    
    // Render cursor body (48px height = 24px radius)
    ctx.beginPath();
    ctx.arc(x, y, 24, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.fill();
    
    // Border color based on player status (IT status takes priority)
    if (isIt) {
      // "It" player - red border (highest priority)
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 4;
    } else if (player.id === currentPlayerId) {
      // Current player - green border (only if not "it")
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 4;
    } else {
      // Regular player - white border
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
    }
    ctx.stroke();
    
    // "IT" indicator - now handled by red name color
    
    // Circular cooldown timer
    if (clickCooldown > 0) {
      const cooldownProgress = 1 - (clickCooldown / 500); // 0 to 1
      const radius = 30; // Larger radius for bigger player
      
      // Background circle (empty)
      ctx.strokeStyle = '#333333';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, 2 * Math.PI);
      ctx.stroke();
      
      // Progress circle (filling up)
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(x, y, radius, -Math.PI / 2, -Math.PI / 2 + (2 * Math.PI * cooldownProgress));
      ctx.stroke();
    }
    
    // Player name - red for "it" player, green for current player, gray for others
    ctx.font = '14px Arial'; // Larger font for bigger player
    if (isIt) {
      ctx.fillStyle = '#ef4444'; // Red for "it" player (highest priority)
    } else if (player.id === currentPlayerId) {
      ctx.fillStyle = '#22c55e'; // Green for current player (only if not "it")
    } else {
      ctx.fillStyle = '#9ca3af'; // Gray for others (text-gray-400)
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(name, x, y + 32); // Moved 2px lower for better positioning
  };

        const renderPoofAnimation = (ctx: CanvasRenderingContext2D, anim: {
          id: string;
          x: number;
          y: number;
          color: string;
          startTime: number;
        }) => {
          const elapsed = Date.now() - anim.startTime;
          const progress = Math.min(elapsed / 300, 1); // 0.3 second animation (300ms)
    
    if (progress >= 1) return;
    
    const alpha = 1 - progress;
    const scale = 1 + progress * 1.5; // Grow from 1x to 2.5x (smaller)
    
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(anim.x, anim.y);
    ctx.scale(scale, scale);
    
          // Draw poof particles (more and smaller)
          for (let i = 0; i < 12; i++) {
            const angle = (i / 12) * Math.PI * 2;
            const distance = progress * 12; // Reduced spread to 12px
            const particleX = Math.cos(angle) * distance;
            const particleY = Math.sin(angle) * distance;
            
            ctx.beginPath();
            ctx.arc(particleX, particleY, 1, 0, 2 * Math.PI); // Smaller particles (1px)
            ctx.fillStyle = anim.color;
            ctx.fill();
          }
    
    // Draw main poof circle (smaller)
    ctx.beginPath();
    ctx.arc(0, 0, 4 * (1 - progress), 0, 2 * Math.PI); // Smaller main circle
    ctx.fillStyle = anim.color;
    ctx.fill();
    
    ctx.restore();
  };

  const renderMissAnimation = (ctx: CanvasRenderingContext2D, anim: {
    id: string;
    x: number;
    y: number;
    startTime: number;
  }) => {
    const elapsed = Date.now() - anim.startTime;
    const progress = Math.min(elapsed / 800, 1); // 0.8 second animation
    
    if (progress >= 1) return;
    
    const alpha = 1 - progress;
    const scale = 1 + progress * 0.5;
    
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(anim.x, anim.y);
    ctx.scale(scale, scale);
    
    // Draw visual miss effect - red burst with particles (scaled for 48px players)
    const burstRadius = 12; // Increased from 8 for larger players
    const particleCount = 12; // Increased from 8 for more particles
    
    // Main burst circle
    ctx.beginPath();
    ctx.arc(0, 0, burstRadius * (1 - progress), 0, 2 * Math.PI);
    ctx.fillStyle = '#ef4444';
    ctx.fill();
    
    // Burst particles
    for (let i = 0; i < particleCount; i++) {
      const angle = (i / particleCount) * Math.PI * 2;
      const distance = progress * 24; // Increased from 15 for larger spread
      const particleX = Math.cos(angle) * distance;
      const particleY = Math.sin(angle) * distance;
      
      ctx.beginPath();
      ctx.arc(particleX, particleY, 3 * (1 - progress), 0, 2 * Math.PI); // Increased from 2
      ctx.fillStyle = '#ff6666';
      ctx.fill();
    }
    
    // Outer ring effect
    ctx.beginPath();
    ctx.arc(0, 0, burstRadius + (progress * 16), 0, 2 * Math.PI); // Increased from 10
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3; // Increased from 2
    ctx.globalAlpha = alpha * 0.5;
    ctx.stroke();
    
    ctx.restore();
  };

  const renderGameStatus = (ctx: CanvasRenderingContext2D) => {
    // Only show waiting message when less than 3 players
    if (players.length < 3) {
      // Set up text styling
      ctx.font = 'bold 16px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const statusText = `Waiting for players (${players.length}/3 minimum)`;
      const statusX = width / 2;
      const statusY = 40;

      // Draw text
      ctx.fillStyle = '#ffffff';
      ctx.fillText(statusText, statusX, statusY);
    }

    // Connection status indicator
    if (!isConnected) {
      ctx.font = '12px Arial, sans-serif';
      ctx.fillStyle = '#ef4444';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Disconnected', width / 2, 40);
    }
  };

  useEffect(() => {
    renderFrame();
  }, [renderFrame]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className={`absolute inset-0 ${hasJoinedGame ? 'cursor-none' : 'cursor-default'}`}
      style={{ imageRendering: 'pixelated' }}
      onClick={handleCanvasClick}
    />
  );
};