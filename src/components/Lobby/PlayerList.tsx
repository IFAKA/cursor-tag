/**
 * Player List - Phase 2 implementation
 * Displays current players in the lobby
 */

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Player } from '@/types/player';

interface PlayerListProps {
  players: Player[];
}

export const PlayerList: React.FC<PlayerListProps> = ({ players }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">
          Players ({players.length}/20)
        </CardTitle>
      </CardHeader>
      <CardContent>
        {players.length === 0 ? (
          <p className="text-gray-500 text-center py-4">
            No players in game yet
          </p>
        ) : (
          <div className="space-y-2">
            {players.map((player) => (
              <div
                key={player.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: player.color }}
                  />
                  <span className="font-medium">{player.name}</span>
                  {player.isIt && (
                    <Badge variant="destructive" className="text-xs">
                      IT
                    </Badge>
                  )}
                </div>
                <div className="text-sm text-gray-500">
                  {player.stats.tags} tags
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
