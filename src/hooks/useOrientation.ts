/**
 * Hook to detect device orientation and screen size
 * Used for responsive design and landscape prompts
 */

import { useState, useEffect } from 'react';

interface OrientationState {
  isLandscape: boolean;
  isMobile: boolean;
  isPortrait: boolean;
  screenWidth: number;
  screenHeight: number;
}

export const useOrientation = (): OrientationState => {
  const [orientation, setOrientation] = useState<OrientationState>({
    isLandscape: false,
    isMobile: false,
    isPortrait: false,
    screenWidth: 0,
    screenHeight: 0,
  });

  useEffect(() => {
    // Check if we're in a browser environment
    if (typeof window === 'undefined') {
      return;
    }

    const updateOrientation = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const isLandscape = width > height;
      const isMobile = width <= 768;
      const isPortrait = !isLandscape;

      setOrientation({
        isLandscape,
        isMobile,
        isPortrait,
        screenWidth: width,
        screenHeight: height,
      });
    };

    // Initial check
    updateOrientation();

    // Listen for orientation changes
    window.addEventListener('resize', updateOrientation);
    window.addEventListener('orientationchange', updateOrientation);

    return () => {
      window.removeEventListener('resize', updateOrientation);
      window.removeEventListener('orientationchange', updateOrientation);
    };
  }, []);

  return orientation;
};
