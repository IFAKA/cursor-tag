/**
 * Session Lobby Component - Shows available game sessions
 * Implements the Best Session-Based multiplayer system
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { cn } from '../../lib/utils';
import { useSocket } from '../../hooks/useSocket';

interface GameSession {
  id: string;
  name: string;
  playerCount: number;
  maxPlayers: number;
  gameStatus: string;
  createdAt: number;
  isPrivate: boolean;
}

interface SessionLobbyProps {
  onJoinSession: (sessionId: string) => void;
  onCreateSession: (sessionName: string, isPrivate: boolean) => void;
  onReturnToMainLobby: () => void;
  className?: string;
}

export const SessionLobby: React.FC<SessionLobbyProps> = ({
  onJoinSession,
  onCreateSession,
  onReturnToMainLobby,
  className,
}) => {
  const { socket, isConnected } = useSocket();
  const [sessions, setSessions] = useState<GameSession[]>([]);
  const [sessionStats, setSessionStats] = useState({
    totalSessions: 0,
    activeSessions: 0,
    waitingSessions: 0,
    playingSessions: 0,
    totalPlayers: 0,
  });
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newSessionName, setNewSessionName] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!socket) return;

    // Request available sessions
    const requestSessions = () => {
      socket.emit('lobby:sessions_request');
    };

    // Handle sessions list
    const handleSessionsList = (data: { sessions: GameSession[]; stats: any }) => {
      setSessions(data.sessions);
      setSessionStats(data.stats);
    };

    // Handle session updates
    const handleSessionUpdate = (data: { sessions: GameSession[]; stats: any }) => {
      setSessions(data.sessions);
      setSessionStats(data.stats);
    };

    socket.on('lobby:sessions_list', handleSessionsList);
    socket.on('lobby:sessions_update', handleSessionUpdate);

    // Request initial data
    requestSessions();

    // Set up periodic refresh
    const refreshInterval = setInterval(requestSessions, 5000);

    return () => {
      socket.off('lobby:sessions_list', handleSessionsList);
      socket.off('lobby:sessions_update', handleSessionUpdate);
      clearInterval(refreshInterval);
    };
  }, [socket]);

  const handleCreateSession = () => {
    if (!newSessionName.trim()) return;
    
    setIsLoading(true);
    onCreateSession(newSessionName.trim(), isPrivate);
    setNewSessionName('');
    setIsPrivate(false);
    setShowCreateForm(false);
    setIsLoading(false);
  };

  const handleJoinSession = (sessionId: string) => {
    onJoinSession(sessionId);
  };

  const formatTimeAgo = (timestamp: number): string => {
    const now = Date.now();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);
    
    if (minutes > 0) {
      return `${minutes}m ago`;
    } else {
      return `${seconds}s ago`;
    }
  };

  return (
    <div className={cn("w-full max-w-4xl mx-auto p-4", className)}>
      {/* Header */}
      <div className="text-center mb-6">
        <h1 className="text-3xl font-bold text-white mb-2">
          🎮 Game Sessions
        </h1>
        <p className="text-white/80">
          Join an existing game or create your own
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <div className="bg-white/10 rounded-lg p-3 text-center">
          <div className="text-lg font-bold text-white">{sessionStats.totalSessions}</div>
          <div className="text-xs text-white/80">Total Games</div>
        </div>
        <div className="bg-white/10 rounded-lg p-3 text-center">
          <div className="text-lg font-bold text-white">{sessionStats.activeSessions}</div>
          <div className="text-xs text-white/80">Active</div>
        </div>
        <div className="bg-white/10 rounded-lg p-3 text-center">
          <div className="text-lg font-bold text-white">{sessionStats.waitingSessions}</div>
          <div className="text-xs text-white/80">Waiting</div>
        </div>
        <div className="bg-white/10 rounded-lg p-3 text-center">
          <div className="text-lg font-bold text-white">{sessionStats.playingSessions}</div>
          <div className="text-xs text-white/80">Playing</div>
        </div>
        <div className="bg-white/10 rounded-lg p-3 text-center">
          <div className="text-lg font-bold text-white">{sessionStats.totalPlayers}</div>
          <div className="text-xs text-white/80">Players</div>
        </div>
      </div>

      {/* Create Session Button */}
      <div className="text-center mb-6">
        <Button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="bg-green-600 hover:bg-green-700 text-white px-6 py-2"
        >
          🎮 Create New Game
        </Button>
      </div>

      {/* Create Session Form */}
      {showCreateForm && (
        <Card className="mb-6 bg-black/90 border-2 border-white/20">
          <CardHeader>
            <CardTitle className="text-white">Create New Game</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-white mb-2">
                Game Name
              </label>
              <input
                type="text"
                value={newSessionName}
                onChange={(e) => setNewSessionName(e.target.value)}
                placeholder="Enter game name..."
                className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-green-500"
                maxLength={30}
              />
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="isPrivate"
                checked={isPrivate}
                onChange={(e) => setIsPrivate(e.target.checked)}
                className="w-4 h-4 text-green-600 bg-white/10 border-white/20 rounded focus:ring-green-500"
              />
              <label htmlFor="isPrivate" className="text-sm text-white">
                Private Game (only you can see it)
              </label>
            </div>
            <div className="flex space-x-3">
              <Button
                onClick={handleCreateSession}
                disabled={!newSessionName.trim() || isLoading}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2"
              >
                {isLoading ? 'Creating...' : 'Create Game'}
              </Button>
              <Button
                onClick={() => setShowCreateForm(false)}
                variant="outline"
                className="border-white/20 text-white hover:bg-white/10 px-4 py-2"
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Sessions List */}
      <div className="space-y-3">
        {sessions.length === 0 ? (
          <Card className="bg-black/90 border-2 border-white/20">
            <CardContent className="text-center py-8">
              <div className="text-white/60 mb-2">No games available</div>
              <div className="text-sm text-white/40">
                Create a new game to get started!
              </div>
            </CardContent>
          </Card>
        ) : (
          sessions.map((session) => (
            <Card
              key={session.id}
              className="bg-black/90 border-2 border-white/20 hover:border-green-500/50 transition-colors"
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-semibold text-white">
                        {session.name}
                      </h3>
                      {session.isPrivate && (
                        <Badge variant="secondary" className="bg-yellow-500/20 text-yellow-400">
                          🔒 Private
                        </Badge>
                      )}
                      <Badge
                        variant={session.gameStatus === 'waiting' ? 'default' : 'secondary'}
                        className={
                          session.gameStatus === 'waiting'
                            ? 'bg-green-500/20 text-green-400'
                            : 'bg-blue-500/20 text-blue-400'
                        }
                      >
                        {session.gameStatus === 'waiting' ? '⏳ Waiting' : '🎮 Playing'}
                      </Badge>
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-white/80">
                      <span>👥 {session.playerCount}/{session.maxPlayers} players</span>
                      <span>🕒 {formatTimeAgo(session.createdAt)}</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      onClick={() => handleJoinSession(session.id)}
                      disabled={session.playerCount >= session.maxPlayers || session.gameStatus === 'playing'}
                      className="bg-green-600 hover:bg-green-700 text-white px-4 py-2"
                    >
                      {session.playerCount >= session.maxPlayers
                        ? 'Full'
                        : session.gameStatus === 'playing'
                        ? 'Playing'
                        : 'Join'}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Back to Main Lobby */}
      <div className="text-center mt-6">
        <Button
          onClick={onReturnToMainLobby}
          variant="outline"
          className="border-white/20 text-white hover:bg-white/10 px-6 py-2"
        >
          🏠 Back to Main Lobby
        </Button>
      </div>
    </div>
  );
};
