/**
 * Custom hook for Socket.IO connection management
 * Phase 2: Core game logic, player management, and tag mechanics
 */

import { useEffect, useState, useCallback } from 'react';
import { Socket } from 'socket.io-client';
import { SocketEvents } from '@/types/socket';
import { Player } from '@/types/player';
import { GameState } from '@/types/game';
import socketClient from '@/lib/socket';

export const useSocket = () => {
  const [socket, setSocket] = useState<Socket<SocketEvents, SocketEvents> | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [players, setPlayers] = useState<Player[]>([]);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [selfId, setSelfId] = useState<string | null>(null);

  useEffect(() => {
    // Connect to socket
    const socketInstance = socketClient.connect();
    setSocket(socketInstance);

    // Set up event listeners
    socketInstance.on('connect', () => {
      setIsConnected(true);
      setSelfId(socketInstance.id || null);
      console.log('Connected to server with ID:', socketInstance.id);
      
      // Don't join the game immediately - wait for user to click "Start Game"
    });

    socketInstance.on('disconnect', () => {
      setIsConnected(false);
      setSelfId(null);
      console.log('Disconnected from server');
    });

    socketInstance.on('game:state', (data) => {
      // Convert GameStateData to GameState format
      const fullGameState: GameState = {
        id: 'main-game',
        players: new Map(data.players.map(p => [p.id, p])),
        itPlayerId: data.itPlayerId,
        gameStatus: data.gameStatus,
        powerUps: [],
        gameStartTime: Date.now(),
        lastActivity: Date.now(),
      };
      setGameState(fullGameState);
      setPlayers(data.players);
    });

    socketInstance.on('game:player_joined', (data) => {
      console.log('Player joined:', data.player);
    });

    socketInstance.on('game:player_left', (data) => {
      console.log('Player left:', data.playerId);
    });

    // Listen for poof animation events
      socketInstance.on('game:player_poof', (data: { playerId: string; position: { x: number; y: number }; color: string }) => {
        console.log('POOF animation event received:', data);
        // Emit a custom event that GameCanvas can listen to
        window.dispatchEvent(new CustomEvent('player-poof', { detail: data }));
      });

      // Handle miss feedback
      socketInstance.on('game:miss', (data: { message: string; timestamp: number; clickPosition: { x: number; y: number } }) => {
        console.log('Miss event received:', data);
        // Emit a custom event for miss visual feedback
        window.dispatchEvent(new CustomEvent('player-miss', { detail: data }));
      });

    // Cleanup on unmount
    return () => {
      socketInstance.disconnect();
    };
  }, []);

  const joinGame = useCallback((playerData: { name: string; deviceFingerprint: string }) => {
    if (socket && isConnected) {
      console.log('Joining game...');
      socket.emit('player:join', playerData);
    }
  }, [socket, isConnected]);

  const emitPlayerMove = useCallback((position: { x: number; y: number }) => {
    if (socket && isConnected) {
      socket.emit('player:move', {
        position,
        timestamp: Date.now(),
      });
    }
  }, [socket, isConnected]);

  const emitPlayerClick = useCallback((targetPosition: { x: number; y: number }) => {
    if (socket && isConnected) {
      socket.emit('player:click', {
        targetPosition,
        timestamp: Date.now(),
      });
    }
  }, [socket, isConnected]);

  const disconnect = useCallback(() => {
    if (socket) {
      socket.emit('player:leave');
      socket.disconnect();
    }
  }, [socket]);

  return {
    socket,
    isConnected,
    players,
    gameState,
    selfId,
    joinGame,
    emitPlayerMove,
    emitPlayerClick,
    disconnect,
  };
};
