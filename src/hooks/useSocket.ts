/**
 * Custom hook for Socket.IO connection management
 * Phase 1: Basic cursor rendering and mouse tracking only
 */

import { useEffect, useState, useCallback } from 'react';
import { Socket } from 'socket.io-client';
import { SocketEvents } from '@/types/socket';
import { Player } from '@/types/player';
import { GameState } from '@/types/game';
import socketClient from '@/lib/socket';
import { getPersistentPlayerId } from '@/lib/playerData';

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
      // Get persistent player ID from localStorage
      const persistentPlayerId = getPersistentPlayerId();
      setSelfId(persistentPlayerId);
      console.log('Connected to server with ID:', persistentPlayerId);
      
      // Don't join the game immediately - wait for user to click "Start Game"
    });

    socketInstance.on('disconnect', () => {
      setIsConnected(false);
      setSelfId(null);
      console.log('Disconnected from server');
    });

    socketInstance.on('game:state', (data) => {
      setGameState(data);
      setPlayers(data.players);
    });

    socketInstance.on('game:player_joined', (data) => {
      console.log('Player joined:', data.player);
    });

    socketInstance.on('game:player_left', (data) => {
      console.log('Player left:', data.playerId);
    });

    // Cleanup on unmount
    return () => {
      socketInstance.disconnect();
    };
  }, []);

  const joinGame = useCallback(() => {
    if (socket && isConnected) {
      console.log('Joining game...');
      socket.emit('player:join');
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
    disconnect,
  };
};
