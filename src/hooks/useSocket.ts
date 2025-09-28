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
  const [powerUps, setPowerUps] = useState<any[]>([]);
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
      
      // Use functional updates to prevent unnecessary re-renders
      setGameState(prevState => {
        // Only update if there are actual changes
        if (prevState && 
            prevState.itPlayerId === fullGameState.itPlayerId && 
            prevState.gameStatus === fullGameState.gameStatus &&
            prevState.players.size === fullGameState.players.size) {
          return prevState;
        }
        return fullGameState;
      });
      
      setPlayers(prevPlayers => {
        // Only update if players array actually changed
        if (prevPlayers.length === data.players.length &&
            prevPlayers.every((player, index) => 
              data.players[index] && 
              player.id === data.players[index].id &&
              player.position.x === data.players[index].position.x &&
              player.position.y === data.players[index].position.y
            )) {
          return prevPlayers;
        }
        return data.players;
      });

      // Update power-ups only if changed
      setPowerUps(prevPowerUps => {
        const newPowerUps = data.powerUps || [];
        if (prevPowerUps.length === newPowerUps.length &&
            prevPowerUps.every((powerUp, index) => 
              newPowerUps[index] && 
              powerUp.id === newPowerUps[index].id &&
              powerUp.position.x === newPowerUps[index].position.x &&
              powerUp.position.y === newPowerUps[index].position.y
            )) {
          return prevPowerUps;
        }
        return newPowerUps;
      });
    });

    socketInstance.on('game:player_joined', (data) => {
      console.log('Player joined:', data.player);
      // Play subtle join sound
      window.dispatchEvent(new CustomEvent('player-joined', { detail: data }));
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

      // Handle tagged events
      socketInstance.on('game:tagged', (data: { newItPlayer: string; taggedPlayer: string; taggerPlayer: string; timestamp: number }) => {
        console.log('Tagged event received:', data);
        // Emit a custom event for tagged visual feedback
        window.dispatchEvent(new CustomEvent('game:tagged', { detail: data }));
      });

      // Handle miss feedback
      socketInstance.on('game:miss', (data: { message: string; timestamp: number; clickPosition: { x: number; y: number }; position: { x: number; y: number }; playerId: string }) => {
        console.log('Miss event received:', data);
        // Emit a custom event for miss visual feedback
        window.dispatchEvent(new CustomEvent('game:miss', { detail: data }));
      });

      // Handle power-up collection
      socketInstance.on('game:powerup_collected', (data: { powerUpId: string; playerId: string; powerUpType: string; timestamp: number }) => {
        console.log('Power-up collected:', data);
        // Emit a custom event for power-up collection visual feedback
        window.dispatchEvent(new CustomEvent('powerup:collected', { detail: data }));
      });

      // Handle cooldown events
      socketInstance.on('game:cooldown', (data: { playerId: string; position: { x: number; y: number }; duration: number }) => {
        console.log('Cooldown event received:', data);
        // Emit a custom event for cooldown visual feedback
        window.dispatchEvent(new CustomEvent('player-cooldown', { detail: data }));
      });

      // Handle stun events
      socketInstance.on('player:stunned', (data: { stunnerId: string; stunnedId: string; duration: number; timestamp: number }) => {
        console.log('Stun event received:', data);
        // Emit a custom event for stun visual feedback
        window.dispatchEvent(new CustomEvent('player-stunned', { detail: data }));
      });

    // Cleanup on unmount
    return () => {
      socketInstance.off('connect');
      socketInstance.off('disconnect');
      socketInstance.off('game:state');
      socketInstance.off('game:player_joined');
      socketInstance.off('game:player_left');
      socketInstance.off('game:player_poof');
      socketInstance.off('game:miss');
      socketInstance.off('game:powerup_collected');
      socketInstance.off('game:cooldown');
      socketInstance.off('player:stunned');
      socketInstance.disconnect();
    };
  }, []);

  const joinGame = useCallback((playerData: { name: string; deviceFingerprint: string; image?: string | null }) => {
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

  const emitPlayerClick = useCallback((targetPosition: { x: number; y: number }, powerUpData?: { powerUpId: string; powerUpType: string }) => {
    if (socket && isConnected) {
      if (powerUpData) {
        // Emit power-up collection
        console.log('Emitting power-up click to server:', {
          powerUpId: powerUpData.powerUpId,
          powerUpType: powerUpData.powerUpType,
          clickPosition: targetPosition,
          timestamp: Date.now(),
        });
        socket.emit('player:click', {
          powerUpId: powerUpData.powerUpId,
          powerUpType: powerUpData.powerUpType,
          clickPosition: targetPosition,
          timestamp: Date.now(),
        });
      } else {
        // Emit regular player click
        console.log('Emitting regular player click to server:', {
          targetPosition,
          timestamp: Date.now(),
        });
        socket.emit('player:click', {
          targetPosition,
          timestamp: Date.now(),
        });
      }
    } else {
      console.log('Socket not connected or not available for emitPlayerClick');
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
    powerUps,
    gameState,
    selfId,
    joinGame,
    emitPlayerMove,
    emitPlayerClick,
    disconnect,
  };
};
