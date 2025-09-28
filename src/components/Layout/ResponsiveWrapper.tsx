/**
 * Responsive wrapper component for Phase 3
 * Visual polish and responsive design
 */

import React from 'react';
import { LandscapePrompt } from './LandscapePrompt';

interface ResponsiveWrapperProps {
  children: React.ReactNode;
  className?: string;
}

export const ResponsiveWrapper: React.FC<ResponsiveWrapperProps> = ({
  children,
  className = ''
}) => {
  return (
    <div className={`min-h-screen bg-gray-900 flex items-center justify-center ${className}`}>
      {/* Landscape prompt for mobile portrait mode */}
      <LandscapePrompt />
      
      {/* Game content wrapper */}
      <div className="relative w-full h-full">
        {children}
      </div>
    </div>
  );
};
