/**
 * Cursor Renderer - Phase 2 implementation
 * Renders player cursors with proper styling and "it" status
 */

import React, { useCallback } from 'react';
import { Player } from '@/types/player';

interface CursorRendererProps {
  players: Player[];
  onPlayerClick: (playerId: string) => void;
  currentPlayerId: string | null;
}

export const CursorRenderer: React.FC<CursorRendererProps> = ({
  players,
  onPlayerClick,
  currentPlayerId,
}) => {
  const handleCursorClick = useCallback((playerId: string) => {
    onPlayerClick(playerId);
  }, [onPlayerClick]);

  return (
    <>
      {players.map((player) => {
        const isCurrentPlayer = player.id === currentPlayerId;
        const isIt = player.isIt;
        const hasCooldown = player.clickCooldown > 0;

        return (
          <div
            key={player.id}
            className={`absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-100 ${
              isCurrentPlayer ? 'pointer-events-none' : ''
            }`}
            style={{
              left: player.position.x,
              top: player.position.y,
            }}
            onClick={() => !isCurrentPlayer && handleCursorClick(player.id)}
          >
            {/* Cursor body */}
            <div
              className={`w-4 h-4 rounded-full border-2 transition-all duration-300 ${
                isIt
                  ? 'bg-red-500 border-red-300 animate-pulse scale-125 shadow-lg shadow-red-500/50'
                  : 'bg-blue-500 border-blue-300 hover:scale-110'
              } ${
                hasCooldown ? 'opacity-50' : ''
              }`}
              style={{ backgroundColor: player.color }}
            />
            
            {/* "IT" indicator */}
            {isIt && (
              <div className="absolute -top-8 left-1/2 transform -translate-x-1/2">
                <div className="bg-red-500 text-white text-xs px-2 py-1 rounded-full font-bold animate-bounce">
                  IT
                </div>
              </div>
            )}
            
            {/* Player name */}
            <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2">
              <div className="bg-black/80 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                {player.name}
                {isCurrentPlayer && ' (You)'}
              </div>
            </div>
            
            {/* Cooldown indicator */}
            {hasCooldown && (
              <div className="absolute -top-6 left-1/2 transform -translate-x-1/2">
                <div className="bg-yellow-500 text-black text-xs px-2 py-1 rounded-full font-bold">
                  {Math.ceil(player.clickCooldown / 1000)}s
                </div>
              </div>
            )}
          </div>
        );
      })}
    </>
  );
};
