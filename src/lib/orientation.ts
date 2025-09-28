/**
 * Orientation utilities for forcing landscape mode on mobile devices
 * Provides multiple approaches for landscape orientation
 */

/**
 * Attempts to force landscape orientation using the Screen Orientation API
 * This is the most reliable method when supported
 */
export const requestLandscapeOrientation = async (): Promise<boolean> => {
  // Check if we're in a browser environment
  if (typeof window === 'undefined' || typeof screen === 'undefined') {
    return false;
  }
  
  try {
    // Check if Screen Orientation API is supported
    if (screen.orientation && 'lock' in screen.orientation) {
      await (screen.orientation as any).lock('landscape');
      return true;
    }
    return false;
  } catch (error) {
    console.warn('Failed to lock orientation:', error);
    return false;
  }
};

/**
 * Attempts to force landscape orientation using the Fullscreen API
 * This can sometimes trigger landscape mode
 */
export const requestFullscreenLandscape = async (): Promise<boolean> => {
  // Check if we're in a browser environment
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }
  
  try {
    if (document.documentElement.requestFullscreen) {
      await document.documentElement.requestFullscreen();
      // Try to lock orientation after fullscreen
      return await requestLandscapeOrientation();
    }
    return false;
  } catch (error) {
    console.warn('Failed to request fullscreen:', error);
    return false;
  }
};

/**
 * Detects if the device is in portrait mode
 */
export const isPortrait = (): boolean => {
  if (typeof window === 'undefined') return false;
  return window.innerHeight > window.innerWidth;
};

/**
 * Detects if the device is mobile
 */
export const isMobile = (): boolean => {
  if (typeof window === 'undefined') return false;
  return window.innerWidth <= 768;
};

/**
 * Detects if the device is in landscape mode
 */
export const isLandscape = (): boolean => {
  if (typeof window === 'undefined') return false;
  return window.innerWidth > window.innerHeight;
};

/**
 * Gets the current orientation information
 */
export const getOrientationInfo = () => {
  if (typeof window === 'undefined') {
    return {
      isPortrait: false,
      isLandscape: false,
      isMobile: false,
      width: 0,
      height: 0,
      orientation: 'unknown',
    };
  }
  
  return {
    isPortrait: isPortrait(),
    isLandscape: isLandscape(),
    isMobile: isMobile(),
    width: window.innerWidth,
    height: window.innerHeight,
    orientation: typeof screen !== 'undefined' && screen.orientation?.type || 'unknown',
  };
};

/**
 * Attempts multiple methods to force landscape orientation
 */
export const forceLandscape = async (): Promise<boolean> => {
  // Try Screen Orientation API first
  const orientationSuccess = await requestLandscapeOrientation();
  if (orientationSuccess) {
    return true;
  }

  // Try fullscreen + orientation lock
  const fullscreenSuccess = await requestFullscreenLandscape();
  if (fullscreenSuccess) {
    return true;
  }

  return false;
};

/**
 * Shows a prompt to the user to manually rotate their device
 */
export const showRotationPrompt = (): void => {
  // This is handled by the CSS and React component
  // This function is here for future enhancements
  console.log('Showing rotation prompt to user');
};
