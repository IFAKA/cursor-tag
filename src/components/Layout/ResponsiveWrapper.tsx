/**
 * Responsive wrapper component for Phase 3
 * Visual polish and responsive design
 */

import React from 'react';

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
      {/* Responsive game area based on viewport size and aspect ratio */}
      <div className="relative w-full h-full max-w-none max-h-none bg-black border-2 border-white rounded-lg shadow-2xl overflow-hidden" 
           style={{
             aspectRatio: '3/2',
             width: 'min(100vw, 100vh * 1.5)',
             height: 'min(100vh, 100vw / 1.5)',
             maxWidth: '100vw',
             maxHeight: '100vh'
           }}>
        {/* Game area container that fills the responsive container */}
        <div className="absolute inset-0 w-full h-full">
          {children}
        </div>
      </div>
    </div>
  );
};
