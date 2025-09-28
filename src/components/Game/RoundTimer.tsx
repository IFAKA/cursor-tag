/**
 * RoundTimer Component - Displays round countdown timer
 * Shows round progress, warnings, and status
 */

import React from 'react';
import { RoundState, RoundTimer as RoundTimerType } from '../../types/round';
import { RoundLogic } from '../../lib/roundLogic';
import { cn } from '../../lib/utils';

interface RoundTimerProps {
  roundState: RoundState | null;
  roundTimer: RoundTimerType | null;
  warning: any;
  className?: string;
}

export const RoundTimer: React.FC<RoundTimerProps> = ({
  roundState,
  roundTimer,
  warning,
  className,
}) => {
  if (!roundState) {
    return null;
  }

  // Handle break countdown
  if (roundState.status === 'break') {
    const breakTimeRemaining = RoundLogic.calculateBreakTimer(roundState);
    const secondsRemaining = Math.ceil(breakTimeRemaining / 1000);
    const progress = Math.max(0, Math.min(100, ((10 - secondsRemaining) / 10) * 100));

    return (
      <div className={cn(
        "absolute top-4 left-1/2 transform -translate-x-1/2 z-50",
        "bg-black/80 backdrop-blur-sm rounded-lg px-4 py-2",
        "border-2 border-white/20 shadow-lg",
        className
      )}>
        {/* Next Round */}
        <div className="text-center mb-1">
          <span className="text-sm font-medium text-white/80">
            {roundState.roundNumber >= (roundState.totalRounds || 5) 
              ? "Game Complete!" 
              : `Starting Round ${roundState.roundNumber + 1}...`}
          </span>
        </div>

        {/* Break Timer Display */}
        {/* <div className="text-center">
          <div className="text-2xl font-bold font-mono text-yellow-400">
            {secondsRemaining}s
          </div>
        </div> */}

        {/* Progress Bar */}
        <div className="w-full bg-white/20 rounded-full h-1 mt-2">
          <div
            className="h-1 rounded-full bg-yellow-400 transition-all duration-1000 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Status Message */}
        {/* <div className="text-center mt-1">
          <span className="text-xs font-medium text-yellow-400">
            Get ready for Round {roundState.roundNumber + 1}!
          </span>
        </div> */}
      </div>
    );
  }

  // Handle normal round timer
  if (!roundTimer) {
    return null;
  }

  // Don't show timer if game has ended
  if (roundState.status === 'gameEnd') {
    return null;
  }

  const statusMessage = RoundLogic.getStatusMessage(roundState);
  const statusColor = RoundLogic.getStatusColor(roundState);
  const timeRemaining = RoundLogic.formatTime(roundTimer.remaining);

  return (
    <div className={cn(
      "absolute top-4 left-1/2 transform -translate-x-1/2 z-50",
      "bg-black/80 backdrop-blur-sm rounded-lg px-4 py-2",
      "border-2 border-white/20 shadow-lg",
      className
    )}>
      {/* Round Number and Progress */}
      <div className="text-center mb-1">
        <span className="text-sm font-medium text-white/80">
          Round {roundState.roundNumber} of {roundState.totalRounds || 5}
        </span>
        {roundState.isFinalRound && (
          <div className="text-xs font-bold text-yellow-400 animate-pulse">
            🏁 FINAL ROUND! 🏁
          </div>
        )}
      </div>

      {/* Timer Display */}
      {/* <div className="text-center">
        <div className={cn(
          "text-2xl font-bold font-mono",
          statusColor,
          warning && "animate-pulse"
        )}>
          {timeRemaining}
        </div>
      </div> */}

      {/* Progress Bar */}
      <div className="w-full bg-white/20 rounded-full h-1 mt-2">
        <div
          className={cn(
            "h-1 rounded-full transition-all duration-100",
            roundTimer.warningLevel === 'final' && "bg-red-500",
            roundTimer.warningLevel === '10s' && "bg-orange-500",
            roundTimer.warningLevel === '30s' && "bg-yellow-500",
            roundTimer.warningLevel === 'none' && "bg-green-500"
          )}
          style={{ width: `${roundTimer.percentage}%` }}
        />
      </div>

      {/* Status Message */}
      {/* <div className="text-center mt-1">
        <span className={cn("text-xs font-medium", statusColor)}>
          {statusMessage}
        </span>
      </div> */}

      {/* Warning Message */}
      {/* {warning && (
        <div className="text-center mt-1">
          <span className="text-xs font-bold text-red-400 animate-pulse">
            {warning.message}
          </span>
        </div>
      )} */}
    </div>
  );
};
