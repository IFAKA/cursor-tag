/**
 * Lobby Screen - Phase 2 implementation
 * Main lobby interface with player list and game instructions
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PlayerList } from './PlayerList';
import { GameInstructions } from './GameInstructions';
import { SessionLobby } from './SessionLobby';
import { useSocket } from '@/hooks/useSocket';
import { Player } from '@/types/player';
import { GameStatus } from '@/types/game';

interface LobbyScreenProps {
  onGameStart: () => void;
}

export const LobbyScreen: React.FC<LobbyScreenProps> = ({ onGameStart }) => {
  const { socket, isConnected } = useSocket();
  const [players, setPlayers] = useState<Player[]>([]);
  const [gameStatus, setGameStatus] = useState<GameStatus>('waiting');
  const [playerName, setPlayerName] = useState('');
  const [isJoined, setIsJoined] = useState(false);
  const [canStartGame, setCanStartGame] = useState(false);
  const [showSessionLobby, setShowSessionLobby] = useState(false);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);

  useEffect(() => {
    if (!socket) return;

    // Handle player joined event
    const handlePlayerJoined = (data: { player: Player; totalPlayers: number; gameStatus: GameStatus }) => {
      setPlayers(prev => [...prev, data.player]);
      setGameStatus(data.gameStatus);
      setCanStartGame(data.totalPlayers >= 3);
    };

    // Handle player left event
    const handlePlayerLeft = (data: { playerId: string; totalPlayers: number; gameStatus: GameStatus }) => {
      setPlayers(prev => prev.filter(p => p.id !== data.playerId));
      setGameStatus(data.gameStatus);
      setCanStartGame(data.totalPlayers >= 3);
    };

    // Handle game state updates
    const handleGameState = (data: { players: Player[]; gameStatus: GameStatus }) => {
      setPlayers(data.players);
      setGameStatus(data.gameStatus);
      setCanStartGame(data.players.length >= 3);
    };

    socket.on('game:player_joined', handlePlayerJoined);
    socket.on('game:player_left', handlePlayerLeft);
    socket.on('game:state', handleGameState);

    return () => {
      socket.off('game:player_joined', handlePlayerJoined);
      socket.off('game:player_left', handlePlayerLeft);
      socket.off('game:state', handleGameState);
    };
  }, [socket]);

  const handleJoinGame = () => {
    if (!socket || !playerName.trim() || isJoined) return;

    const deviceFingerprint = generateDeviceFingerprint();
    
    socket.emit('player:join', {
      name: playerName.trim(),
      deviceFingerprint,
    });

    setIsJoined(true);
  };

  const handleLeaveGame = () => {
    if (!socket || !isJoined) return;

    socket.emit('player:leave');
    setIsJoined(false);
    setPlayers([]);
    setGameStatus('waiting');
  };

  // Session handling functions
  const handleCreateSession = (sessionName: string, isPrivate: boolean) => {
    if (!socket || !playerName.trim()) return;
    
    socket.emit('session:create', {
      playerName: playerName.trim(),
      sessionName,
      isPrivate,
    });
  };

  const handleJoinSession = (sessionId: string) => {
    if (!socket || !playerName.trim()) return;
    
    socket.emit('session:join', {
      sessionId,
      playerName: playerName.trim(),
    });
    setCurrentSessionId(sessionId);
  };

  const handleReturnToMainLobby = () => {
    setShowSessionLobby(false);
    setCurrentSessionId(null);
  };

  const handleStartGame = () => {
    if (canStartGame && gameStatus === 'waiting') {
      onGameStart();
    }
  };

  const generateDeviceFingerprint = (): string => {
    // Simple device fingerprinting for Phase 2
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.textBaseline = 'top';
      ctx.font = '14px Arial';
      ctx.fillText('Device fingerprint', 2, 2);
    }
    
    return btoa(canvas.toDataURL()).slice(0, 16);
  };

  if (!isConnected) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-gray-900">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-gray-600">Connecting to game server...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show session lobby if requested
  if (showSessionLobby) {
    return (
      <SessionLobby
        onJoinSession={handleJoinSession}
        onCreateSession={handleCreateSession}
        onReturnToMainLobby={handleReturnToMainLobby}
        className="h-screen"
      />
    );
  }

  return (
    <div className="flex h-screen w-full items-center justify-center bg-gray-900 p-4">
      <Card className="w-full max-w-4xl">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-center">
            🎮 Cursor Tag Game
          </CardTitle>
          <div className="flex justify-center space-x-4">
            <Badge variant={gameStatus === 'waiting' ? 'secondary' : 'default'}>
              {gameStatus === 'waiting' ? 'Waiting for Players' : 'Game Active'}
            </Badge>
            <Badge variant="outline">
              Players: {players.length}/20
            </Badge>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Player Name Input */}
          {!isJoined && (
            <div className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="player-name" className="text-sm font-medium">
                  Enter your name:
                </label>
                <input
                  id="player-name"
                  type="text"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  placeholder="Your name"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  maxLength={20}
                />
              </div>
              <Button 
                onClick={handleJoinGame}
                disabled={!playerName.trim()}
                className="w-full"
                size="lg"
              >
                Join Game
              </Button>
            </div>
          )}

          {/* Game Controls */}
          {isJoined && (
            <div className="space-y-4">
              <div className="flex justify-center space-x-4">
                <Button 
                  onClick={handleStartGame}
                  disabled={!canStartGame || gameStatus !== 'waiting'}
                  variant="default"
                  size="lg"
                >
                  {canStartGame ? 'Start Game' : `Need ${3 - players.length} more players`}
                </Button>
                <Button 
                  onClick={handleLeaveGame}
                  variant="outline"
                  size="lg"
                >
                  Leave Game
                </Button>
              </div>
            </div>
          )}

          {/* Session Controls - Always visible */}
          <div className="space-y-4">
            <div className="flex justify-center space-x-4">
              <Button 
                onClick={() => setShowSessionLobby(true)}
                variant="outline"
                size="lg"
                className="bg-blue-600 hover:bg-blue-700 text-white border-blue-600"
              >
                🎮 Browse Games
              </Button>
            </div>
          </div>

          {/* Player List */}
          <PlayerList players={players} />

          {/* Game Instructions */}
          <GameInstructions />
        </CardContent>
      </Card>
    </div>
  );
};
