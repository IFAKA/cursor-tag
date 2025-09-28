/**
 * Game Instructions - Phase 2 implementation
 * Displays game rules and instructions
 */

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export const GameInstructions: React.FC = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">How to Play</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <h4 className="font-semibold text-sm">🎯 Objective</h4>
          <p className="text-sm text-gray-600">
            The player marked as "IT" must click on other players' cursors to tag them. 
            When you tag someone, they become "IT" and you're safe!
          </p>
        </div>
        
        <div className="space-y-2">
          <h4 className="font-semibold text-sm">🎮 Controls</h4>
          <ul className="text-sm text-gray-600 space-y-1">
            <li>• Move your mouse to move your cursor</li>
            <li>• Click on other players' cursors to tag them (if you're "IT")</li>
            <li>• Stay within the game area to avoid being removed</li>
          </ul>
        </div>
        
        <div className="space-y-2">
          <h4 className="font-semibold text-sm">📏 Rules</h4>
          <ul className="text-sm text-gray-600 space-y-1">
            <li>• Tag distance: 52px radius around cursor</li>
            <li>• Click cooldown: 500ms after being tagged</li>
            <li>• AFK timeout: 30 seconds of inactivity</li>
            <li>• New players automatically become "IT"</li>
            <li>• Minimum 3 players required to start</li>
          </ul>
        </div>
        
        <div className="space-y-2">
          <h4 className="font-semibold text-sm">⚠️ Tips</h4>
          <ul className="text-sm text-gray-600 space-y-1">
            <li>• Keep moving to avoid being tagged</li>
            <li>• Use the cooldown period strategically</li>
            <li>• Watch for the "IT" player's special cursor</li>
            <li>• Stay active to avoid AFK removal</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};
