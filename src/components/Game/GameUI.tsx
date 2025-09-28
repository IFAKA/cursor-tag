/**
 * Game UI overlay component for Phase 3
 * Visual polish and enhanced user interface
 */

import React, { useState, useEffect } from 'react';
import { Player } from '@/types/player';
import { usePerformance } from '@/hooks/usePerformance';

interface GameUIProps {
  players: Player[];
  currentPlayerId?: string;
  gameStatus: 'waiting' | 'playing' | 'paused' | 'ended';
  isConnected: boolean;
}

export const GameUI: React.FC<GameUIProps> = ({
  players,
  currentPlayerId,
  gameStatus,
  isConnected
}) => {
  const { metrics } = usePerformance();
  const [powerUpTimers, setPowerUpTimers] = useState<Map<string, { startTime: number; duration: number }>>(new Map());

  // Get current player
  const currentPlayer = players.find(p => p.id === currentPlayerId);
  const isIt = currentPlayer?.isIt || false;

  // Get power-up durations
  const getPowerUpDuration = (powerUpType: string): number => {
    switch (powerUpType) {
        case 'invisibility':
          return 3000; // 3 seconds
        default:
          return 3000; // Default 3 seconds
    }
  };

  // Update power-up timers based on current player's power-ups
  useEffect(() => {
    if (currentPlayer?.powerUps) {
      const newTimers = new Map();
      const now = Date.now();
      let hasChanges = false;
      
      Object.entries(currentPlayer.powerUps).forEach(([powerUpType, isActive]) => {
        if (isActive) {
          const duration = getPowerUpDuration(powerUpType);
          // Use existing timer or create new one
          const existingTimer = powerUpTimers.get(powerUpType);
          if (existingTimer) {
            newTimers.set(powerUpType, existingTimer);
          } else {
            newTimers.set(powerUpType, { startTime: now, duration });
            console.log(`Starting timer for ${powerUpType} with duration ${duration}ms`);
            hasChanges = true;
          }
        } else {
          // Only log if we had a timer for this power-up
          if (powerUpTimers.has(powerUpType)) {
            console.log(`🔥 POWER-UP REMOVAL: ${powerUpType} is no longer active on server - removing from client`);
            hasChanges = true;
          }
        }
        // If power-up is not active, don't add it to newTimers (it will be removed)
      });
      
      // Only update if there are actual changes
      if (hasChanges || newTimers.size !== powerUpTimers.size) {
        console.log('🔄 POWER-UP STATE UPDATE: Current player power-ups changed:', currentPlayer?.powerUps);
        setPowerUpTimers(newTimers);
      }
    } else {
      // If no power-ups, clear all timers
      if (powerUpTimers.size > 0) {
        console.log('No power-ups, clearing all timers');
        setPowerUpTimers(new Map());
      }
    }
  }, [currentPlayer?.powerUps]);

  // Clean up expired timers - only keep timers for power-ups that are still active on server
  useEffect(() => {
    const interval = setInterval(() => {
      setPowerUpTimers(prev => {
        const newTimers = new Map();
        
        prev.forEach((timer, powerUpType) => {
          // Only keep timer if power-up is still active on server
          const isActiveOnServer = currentPlayer?.powerUps?.[powerUpType as keyof typeof currentPlayer.powerUps] || false;
          
          if (isActiveOnServer) {
            newTimers.set(powerUpType, timer);
          }
        });
        
        return newTimers;
      });
    }, 100); // Update every 100ms for smooth countdown

    return () => clearInterval(interval);
  }, [currentPlayer?.powerUps]);

  // Get active power-ups with remaining time
  const getActivePowerUps = () => {
    const activePowerUps: Array<{ type: string; remainingTime: number; duration: number }> = [];
    
    // Only show power-ups that are still active on the server
    if (currentPlayer?.powerUps) {
      Object.entries(currentPlayer.powerUps).forEach(([powerUpType, isActive]) => {
        if (isActive) {
          // If we have a timer, use it for countdown
          if (powerUpTimers.has(powerUpType)) {
            const timer = powerUpTimers.get(powerUpType)!;
            const now = Date.now();
            const remainingTime = Math.max(0, timer.duration - (now - timer.startTime));
            
            if (remainingTime > 0) {
              activePowerUps.push({
                type: powerUpType,
                remainingTime,
                duration: timer.duration
              });
            }
          } else {
            // If no timer but power-up is active, show as active (fallback)
            activePowerUps.push({
              type: powerUpType,
              remainingTime: 1000, // Show 1 second as fallback
              duration: getPowerUpDuration(powerUpType)
            });
          }
        }
      });
    }
    
    return activePowerUps;
  };

  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Connection Status */}
      {!isConnected && (
        <div className="absolute top-4 left-4 bg-red-500 text-white px-3 py-1 rounded-md text-sm font-medium">
          Disconnected
        </div>
      )}

      {/* Game Status */}
      {gameStatus === 'waiting' && (
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 text-sm font-medium">
          <div className="bg-yellow-500 dark:bg-yellow-600 text-white dark:text-gray-100 px-4 py-2 rounded-md">
            Waiting for players ({players.length}/3 minimum)
          </div>
        </div>
      )}

      {/* Shame Leaderboard */}
      {players.length > 0 && (
        <div className="absolute top-4 right-4 bg-black bg-opacity-30 text-white px-3 py-2 rounded-md text-sm max-w-xs">
          <div className="font-bold text-xs mb-2 text-white">MORE TAGGED PLAYER</div>
          <div className="space-y-1">
            {players
              .filter(player => player.stats.timesTagged > 0)
              .sort((a, b) => b.stats.timesTagged - a.stats.timesTagged)
              .slice(0, 5)
              .map((player, index) => (
                <div key={player.id} className="flex items-center justify-between">
                  <span className="text-xs text-white">
                    {player.name}
                  </span>
                  <span className="text-xs text-white">
                    {player.stats.timesTagged}
                  </span>
                </div>
              ))}
            {players.filter(player => player.stats.timesTagged > 0).length === 0 && (
              <div className="text-xs text-white">
                No one has been tagged yet
              </div>
            )}
          </div>
        </div>
      )}

      {/* Active Power-ups Display */}
      {getActivePowerUps().length > 0 && (
        <div className="absolute bottom-4 left-4 bg-black bg-opacity-30 text-white px-3 py-2 rounded-md text-sm">
          <div className="space-y-1">
            <div className="text-xs font-semibold mb-1 text-white">Active Power-ups:</div>
            {getActivePowerUps().map((powerUp, index) => (
              <div key={index} className="flex items-center justify-between space-x-3">
                <div className="flex items-center space-x-2">
                  <div className={`w-2 h-2 rounded-full ${
                    powerUp.type === 'invisibility' ? 'bg-purple-400' : 'bg-gray-400'
                  }`} />
                  <span className="text-xs text-white">
                    {powerUp.type === 'invisibility' && 'Invisibility'}
                  </span>
                </div>
                <div className="text-xs text-white">
                  {Math.ceil(powerUp.remainingTime / 1000)}s
                </div>
              </div>
            ))}
          </div>
        </div>
      )}


    </div>
  );
};
