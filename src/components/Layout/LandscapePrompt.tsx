/**
 * Landscape prompt component for mobile devices
 * Encourages users to rotate their device to landscape mode
 */

import React, { useState } from 'react';
import { useOrientation } from '../../hooks/useOrientation';
import { forceLandscape } from '../../lib/orientation';
import { Button } from '../ui/button';

export const LandscapePrompt: React.FC = () => {
  const { isMobile, isPortrait } = useOrientation();
  const [isAttempting, setIsAttempting] = useState(false);

  // Only show on mobile devices in portrait mode
  if (!isMobile || !isPortrait) {
    return null;
  }

  const handleForceLandscape = async () => {
    setIsAttempting(true);
    try {
      const success = await forceLandscape();
      if (!success) {
        // If automatic rotation fails, show manual instruction
        console.log('Automatic rotation failed, user must rotate manually');
      }
    } catch (error) {
      console.error('Error attempting to force landscape:', error);
    } finally {
      setIsAttempting(false);
    }
  };

  return (
    <div className="landscape-prompt">
      <div className="phone-icon">📱</div>
      <h2>Rotate Your Device</h2>
      <p>
        For the best gaming experience, please rotate your device to landscape mode.
      </p>
      <p className="text-sm opacity-75 mt-4">
        This game is optimized for landscape orientation on mobile devices.
      </p>
      
      <div className="mt-6 space-y-3">
        <Button 
          onClick={handleForceLandscape}
          disabled={isAttempting}
          className="w-full"
        >
          {isAttempting ? 'Attempting...' : 'Try Auto-Rotate'}
        </Button>
        
        <p className="text-xs opacity-60">
          If auto-rotate doesn't work, please rotate your device manually.
        </p>
      </div>
    </div>
  );
};
