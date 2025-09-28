/**
 * RoundEndScreen Component - Displays round results and winner
 * Shows statistics, rankings, and next round countdown
 */

import React from 'react';
import { RoundState, PlayerRoundStats } from '../../types/round';
import { RoundLogic } from '../../lib/roundLogic';
import { cn } from '../../lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface RoundEndScreenProps {
  roundState: RoundState | null;
  playerStats: PlayerRoundStats[];
  winner: PlayerRoundStats | null;
  roundSummary: {
    duration: string;
    winner: string;
    totalPlayers: number;
    totalTags: number;
    totalPowerUps: number;
  } | null;
  onClose?: () => void;
  className?: string;
}

export const RoundEndScreen: React.FC<RoundEndScreenProps> = ({
  roundState,
  playerStats,
  winner,
  roundSummary,
  onClose,
  className,
}) => {
  if (!roundState || roundState.status !== 'finished') {
    return null;
  }

  const sortedStats = [...playerStats].sort((a, b) => a.rank - b.rank);

  return (
    <div className={cn(
      "fixed inset-0 bg-black/80 backdrop-blur-sm z-50",
      "flex items-center justify-center p-4",
      className
    )}>
      <Card className="w-full max-w-2xl bg-black/90 border-2 border-white/20">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-white">
            🏆 Round {roundState.roundNumber} Complete!
          </CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Winner Display */}
          {winner ? (
            <div className="text-center">
              <div className="text-3xl font-bold text-yellow-400 mb-2">
                🎉 {winner.playerName} Wins! 🎉
              </div>
              <div className="text-sm text-white/80">
                {winner.timeAsIt === 0 ? 'Never was "it"!' : `Was "it" for ${RoundLogic.formatTime(winner.timeAsIt)}`}
              </div>
            </div>
          ) : (
            <div className="text-center">
              <div className="text-3xl font-bold text-gray-400 mb-2">
                ⏸️ No Winner
              </div>
              <div className="text-sm text-white/80">
                Not enough players to determine a winner
              </div>
            </div>
          )}

          {/* Round Summary */}
          {roundSummary && (
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="bg-white/10 rounded-lg p-3">
                <div className="text-lg font-bold text-white">{roundSummary.duration}</div>
                <div className="text-xs text-white/80">Duration</div>
              </div>
              <div className="bg-white/10 rounded-lg p-3">
                <div className="text-lg font-bold text-white">{roundSummary.totalPlayers}</div>
                <div className="text-xs text-white/80">Players</div>
              </div>
              <div className="bg-white/10 rounded-lg p-3">
                <div className="text-lg font-bold text-white">{roundSummary.totalPowerUps}</div>
                <div className="text-xs text-white/80">Power-ups</div>
              </div>
            </div>
          )}

          {/* Player Rankings */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-3">Player Rankings</h3>
            <div className="space-y-2">
              {sortedStats.map((stat, index) => {
                const isWinner = stat.isWinner;
                const performanceScore = RoundLogic.calculatePerformanceScore(stat);
                const grade = RoundLogic.getPerformanceGrade(performanceScore);
                
                return (
                  <div
                    key={stat.playerId}
                    className={cn(
                      "flex items-center justify-between p-3 rounded-lg",
                      isWinner ? "bg-yellow-500/20 border border-yellow-500/50" : "bg-white/10"
                    )}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold",
                        isWinner ? "bg-yellow-500 text-black" : "bg-white/20 text-white"
                      )}>
                        {stat.rank}
                      </div>
                      <div>
                        <div className={cn(
                          "font-semibold",
                          isWinner ? "text-yellow-400" : "text-white"
                        )}>
                          {stat.playerName}
                          {isWinner && " 👑"}
                        </div>
                        <div className="text-xs text-white/80">
                          Grade: {grade} | Score: {Math.round(performanceScore)}
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right text-sm">
                      <div className="text-white/80">
                        {RoundLogic.formatTime(stat.timeAsIt)} as "it"
                      </div>
                      <div className="text-white/60">
                        {stat.powerUpsCollected} power-ups
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Next Round Info */}
          {roundState && (roundState.status as string) !== 'active' && (roundState.status as string) !== 'waiting' && (
            <div className="text-center">
              <div className="text-lg font-semibold text-white mb-2">
                Next Round Starting Soon...
              </div>
              <div className="text-sm text-white/80">
                Get ready for Round {roundState.roundNumber + 1}!
              </div>
            </div>
          )}

          {/* Close Button */}
          {onClose && (
            <div className="text-center">
              <Button
                onClick={onClose}
                variant="outline"
                className="bg-white/10 border-white/20 text-white hover:bg-white/20"
              >
                Continue Playing
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
