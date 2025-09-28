/**
 * GameEndScreen Component - Displays final game results after 5 rounds
 * Shows overall winner, final rankings, and game restart options
 */

import React, { useEffect } from 'react';
import { GameEndData, GameEndStats } from '../../types/round';
import { RoundLogic } from '../../lib/roundLogic';
import { cn } from '../../lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { AudioManager } from '../../lib/audio';

interface GameEndScreenProps {
  gameEndData: GameEndData | null;
  finalStats: GameEndStats[];
  restartError?: string | null;
  currentPlayerCount?: number;
  onPlayAgain?: () => void;
  onReturnToLobby?: () => void;
  className?: string;
}

export const GameEndScreen: React.FC<GameEndScreenProps> = ({
  gameEndData,
  finalStats,
  restartError,
  currentPlayerCount,
  onPlayAgain,
  onReturnToLobby,
  className,
}) => {
  // Play victory sound when component mounts
  useEffect(() => {
    const audioManager = AudioManager.getInstance();
    audioManager.playWinner();
  }, []);

  if (!gameEndData || !finalStats.length) {
    return null;
  }

  const sortedStats = [...finalStats].sort((a, b) => a.finalRank - b.finalRank);
  const overallWinner = sortedStats[0];

  return (
    <div className={cn(
      "fixed inset-0 bg-black/80 backdrop-blur-sm z-50",
      "flex items-center justify-center p-4",
      "overflow-y-auto", // Allow scrolling if needed
      className
    )}>
      <Card className={cn(
        "w-full max-w-4xl bg-black/90 border-2 border-white/20",
        "max-h-[95vh] overflow-y-auto" // Constrain height and allow scrolling
      )}>
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-white">
            🏆 Game Complete! 🏆
          </CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Overall Winner */}
          <div className="text-center">
            <div className="text-3xl font-bold text-yellow-400 mb-2">
              🎉 {overallWinner.playerName} is the Champion! 🎉
            </div>
            <div className="text-sm text-white/80">
              Won {overallWinner.roundsWon} rounds • Was "it" for {RoundLogic.formatTime(overallWinner.totalTimeAsIt)}
            </div>
          </div>

          {/* Game Summary */}
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="bg-white/10 rounded-lg p-3">
              <div className="text-lg font-bold text-white">{gameEndData.totalRounds}</div>
              <div className="text-xs text-white/80">Rounds</div>
            </div>
            <div className="bg-white/10 rounded-lg p-3">
              <div className="text-lg font-bold text-white">{RoundLogic.formatTime(gameEndData.gameDuration)}</div>
              <div className="text-xs text-white/80">Duration</div>
            </div>
            <div className="bg-white/10 rounded-lg p-3">
              <div className="text-lg font-bold text-white">{gameEndData.totalTags}</div>
              <div className="text-xs text-white/80">Total Tags</div>
            </div>
          </div>

          {/* Final Rankings */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-3">Final Rankings</h3>
            <div className="space-y-2">
              {sortedStats.map((stat, index) => {
                const isChampion = index === 0;
                const isPodium = index < 3;
                
                return (
                  <div
                    key={stat.playerId}
                    className={cn(
                      "flex items-center justify-between p-3 rounded-lg",
                      isChampion ? "bg-yellow-500/20 border border-yellow-500/50" : "bg-white/10"
                    )}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold",
                        isChampion ? "bg-yellow-500 text-black" : "bg-white/20 text-white"
                      )}>
                        {index + 1}
                      </div>
                      <div>
                        <div className={cn(
                          "font-semibold",
                          isChampion ? "text-yellow-400" : "text-white"
                        )}>
                          {stat.playerName}
                          {isChampion && " 👑"}
                        </div>
                        <div className="text-xs text-white/80">
                          Won {stat.roundsWon} rounds • Avg Rank: {stat.averageRank.toFixed(1)}
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right text-sm">
                      <div className="text-white/80">
                        {RoundLogic.formatTime(stat.totalTimeAsIt)} as "it"
                      </div>
                      <div className="text-white/60">
                        {stat.totalTagsMade} tags • {stat.totalPowerUpsCollected} power-ups
                      </div>
                      {stat.totalTimeAsIt === 0 && (
                        <div className="text-xs text-green-400 font-medium">
                          Never tagged! 🎯
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Restart Error */}
          {restartError && (
            <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-4 mb-4">
              <div className="text-center">
                <div className="text-red-400 font-bold text-lg mb-2">
                  ❌ Cannot Start New Game
                </div>
                <div className="text-red-300 text-sm">
                  {restartError}
                </div>
                {currentPlayerCount !== undefined && (
                  <div className="text-red-200 text-xs mt-2">
                    Current players: {currentPlayerCount}/3 (Need 3 to start)
                  </div>
                )}
                <div className="text-red-200 text-xs mt-1">
                  Wait for more players to join or return to lobby
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="text-center">
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Button
                onClick={onPlayAgain}
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-2"
                disabled={!!restartError}
              >
                🎮 Play Again
              </Button>
              <Button
                onClick={onReturnToLobby}
                variant="outline"
                className="bg-white/10 border-white/20 text-white hover:bg-white/20 px-6 py-2"
              >
                🏠 Return to Lobby
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
