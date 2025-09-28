/**
 * StatisticsDisplay Component - Shows real-time player statistics
 * Displays current round stats, rankings, and performance
 */

import React from 'react';
import { PlayerRoundStats } from '../../types/round';
import { RoundLogic } from '../../lib/roundLogic';
import { cn } from '../../lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';

interface StatisticsDisplayProps {
  playerStats: PlayerRoundStats[];
  currentPlayerId?: string;
  className?: string;
}

export const StatisticsDisplay: React.FC<StatisticsDisplayProps> = ({
  playerStats,
  currentPlayerId,
  className,
}) => {
  if (playerStats.length === 0) {
    return null;
  }

  const sortedStats = [...playerStats].sort((a, b) => a.rank - b.rank);
  const currentPlayer = currentPlayerId 
    ? playerStats.find(stat => stat.playerId === currentPlayerId)
    : null;

  return (
    <div className={cn("space-y-4", className)}>
      {/* Current Player Stats */}
      {currentPlayer && (
        <Card className="bg-black/80 border-white/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-white">Your Stats</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid grid-cols-2 gap-2 text-center">
              <div>
                <div className="text-lg font-bold text-white">
                  {RoundLogic.formatTime(currentPlayer.timeAsIt)}
                </div>
                <div className="text-xs text-white/80">Time as "it"</div>
              </div>
              <div>
                <div className="text-lg font-bold text-white">
                  {currentPlayer.powerUpsCollected}
                </div>
                <div className="text-xs text-white/80">Power-ups</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Leaderboard */}
      <Card className="bg-black/90 border-2 border-white/30 shadow-xl">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-bold text-white flex items-center space-x-2">
            <span>🏆</span>
            <span>Leaderboard</span>
            <span className="text-xs text-yellow-400">(Least Time as "It")</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-3">
            {sortedStats.slice(0, 5).map((stat, index) => {
              const isCurrentPlayer = stat.playerId === currentPlayerId;
              const performanceScore = RoundLogic.calculatePerformanceScore(stat);
              const grade = RoundLogic.getPerformanceGrade(performanceScore);
              
              return (
                <div
                  key={stat.playerId}
                  className={cn(
                    "flex items-center justify-between p-3 rounded-lg border-2 transition-all duration-200",
                    isCurrentPlayer 
                      ? "bg-blue-500/30 border-blue-400 shadow-lg shadow-blue-500/20" 
                      : index === 0 
                        ? "bg-yellow-500/20 border-yellow-400 shadow-lg shadow-yellow-500/20"
                        : "bg-white/15 border-white/20 hover:bg-white/20"
                  )}
                >
                  <div className="flex items-center space-x-3">
                    <div className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2",
                      index === 0 
                        ? "bg-yellow-500 text-black border-yellow-600" 
                        : isCurrentPlayer
                          ? "bg-blue-500 text-white border-blue-400"
                          : "bg-white/30 text-white border-white/40"
                    )}>
                      {index + 1}
                    </div>
                    <div>
                      <div className={cn(
                        "text-sm font-bold flex items-center space-x-1",
                        isCurrentPlayer ? "text-blue-300" : "text-white"
                      )}>
                        <span>{stat.playerName}</span>
                        {isCurrentPlayer && <span className="text-xs">(You)</span>}
                        {index === 0 && <span className="text-yellow-400">👑</span>}
                      </div>
                      <div className="text-xs text-white/70">
                        Grade: <span className="font-semibold text-yellow-400">{grade}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="text-sm font-bold text-white flex items-center space-x-1">
                      <span>{Math.round(stat.timeAsIt / 1000)}s</span>
                      <span className="text-xs text-white/60">as "it"</span>
                    </div>
                    <div className="text-xs text-white/70">
                      {stat.powerUpsCollected} power-ups
                    </div>
                    <div className="text-xs text-yellow-400 font-medium">
                      {stat.timeAsIt === 0 ? "Never tagged!" : ""}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Performance Summary */}
      <Card className="bg-black/80 border-white/20">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm text-white">Round Summary</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="text-center">
            <div>
              <div className="text-lg font-bold text-white">
                {playerStats.reduce((sum, stat) => sum + stat.powerUpsCollected, 0)}
              </div>
              <div className="text-xs text-white/80">Total Power-ups</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
