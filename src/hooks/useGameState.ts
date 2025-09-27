/**
 * Game State Hook - Phase 2 implementation
 * Manages game state, player data, and real-time updates
 */

import { useState, useEffect, useCallback } from 'react';
import { useSocket } from './useSocket';
import { Player } from '@/types/player';
import { GameStatus, TagEvent, GameErrorEvent } from '@/types/game';

interface GameState {
  players: Player[];
  itPlayerId: string | null;
  gameStatus: GameStatus;
  timestamp: number;
}

interface UseGameStateReturn {
  gameState: GameState;
  isConnected: boolean;
  isIt: boolean;
  currentPlayer: Player | null;
  handlePlayerClick: (targetPosition: { x: number; y: number }) => void;
  handlePlayerMove: (position: { x: number; y: number }) => void;
}

export const useGameState = (): UseGameStateReturn => {
  const { socket, isConnected } = useSocket();
  const [gameState, setGameState] = useState<GameState>({
    players: [],
    itPlayerId: null,
    gameStatus: 'waiting',
    timestamp: 0,
  });
  const [currentPlayer, setCurrentPlayer] = useState<Player | null>(null);

  // Update game state from server
  useEffect(() => {
    if (!socket) return;

    const handleGameState = (data: {
      players: Player[];
      itPlayerId: string | null;
      gameStatus: GameStatus;
      timestamp: number;
    }) => {
      setGameState({
        players: data.players,
        itPlayerId: data.itPlayerId,
        gameStatus: data.gameStatus,
        timestamp: data.timestamp,
      });

      // Update current player if they exist in the list
      const player = data.players.find(p => p.id === socket.id);
      if (player) {
        setCurrentPlayer(player);
      }
    };

    const handlePlayerTagged = (data: TagEvent) => {
      setGameState(prev => ({
        ...prev,
        itPlayerId: data.newItPlayer,
      }));

      // Show tag notification
      console.log(`Player ${data.taggerPlayer} tagged player ${data.taggedPlayer}`);
    };

    const handleGameError = (data: GameErrorEvent) => {
      console.error('Game error:', data.message);
      // Could show toast notification here in Phase 3
    };

    socket.on('game:state', handleGameState);
    socket.on('game:tagged', handlePlayerTagged);
    socket.on('game:error', handleGameError);

    return () => {
      socket.off('game:state', handleGameState);
      socket.off('game:tagged', handlePlayerTagged);
      socket.off('game:error', handleGameError);
    };
  }, [socket]);

  // Handle player click (tag attempt)
  const handlePlayerClick = useCallback((targetPosition: { x: number; y: number }) => {
    if (!socket || !currentPlayer) return;

    // Only "it" players can tag
    if (!currentPlayer.isIt) return;

    // Check cooldown
    if (currentPlayer.clickCooldown > 0) {
      console.log('Click cooldown active');
      return;
    }

    socket.emit('player:click', {
      targetPosition,
      timestamp: Date.now(),
    });
  }, [socket, currentPlayer]);

  // Handle player movement
  const handlePlayerMove = useCallback((position: { x: number; y: number }) => {
    if (!socket) return;

    socket.emit('player:move', {
      position,
      timestamp: Date.now(),
    });
  }, [socket]);

  // Check if current player is "it"
  const isIt = currentPlayer?.isIt || false;

  return {
    gameState,
    isConnected,
    isIt,
    currentPlayer,
    handlePlayerClick,
    handlePlayerMove,
  };
};
