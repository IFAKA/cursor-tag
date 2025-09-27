'use client';

/**
 * GameCanvas component for rendering cursors
 * Phase 1: Basic cursor rendering and mouse tracking only
 */

import React, { useRef, useEffect, useCallback } from 'react';
import { Player } from '@/types/player';

interface GameCanvasProps {
  width: number;
  height: number;
  players: Player[];
  currentPlayerId?: string;
  hasJoinedGame?: boolean; // Add flag to check if player has joined
  isConnected?: boolean;
  onCanvasRef?: (ref: React.RefObject<HTMLCanvasElement>) => void;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({ width, height, players, currentPlayerId, hasJoinedGame, isConnected, onCanvasRef }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Pass canvas ref to parent component
  useEffect(() => {
    if (onCanvasRef) {
      onCanvasRef(canvasRef);
    }
  }, [onCanvasRef]);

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

    // Render game status overlay
    renderGameStatus(ctx);
  }, [players, width, height, currentPlayerId, hasJoinedGame, isConnected]);

  const renderPlayer = (ctx: CanvasRenderingContext2D, player: Player) => {
    const { position, color } = player;
    
    const x = position.x;
    const y = position.y;
    
    // Simple cursor - just a colored circle for now
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.fill();
    
    // White border
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
  };

  const renderGameStatus = (ctx: CanvasRenderingContext2D) => {
    // Set up text styling
    ctx.font = 'bold 16px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const statusText = players.length < 3 
      ? `Waiting for players (${players.length}/3 minimum)` 
      : `Ready to start (${players.length} players)`;
    
    const statusX = width / 2;
    const statusY = 40;

    // Draw text
    ctx.fillStyle = '#ffffff';
    ctx.fillText(statusText, statusX, statusY);

    // Connection status indicator
    if (!isConnected) {
      ctx.font = '12px Arial, sans-serif';
      ctx.fillStyle = '#ef4444';
      ctx.fillText('Disconnected', statusX, statusY + 20);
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
    />
  );
};