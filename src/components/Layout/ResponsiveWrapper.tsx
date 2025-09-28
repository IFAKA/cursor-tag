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
      {/* Fixed game area - all players see identical 1200x800 area with letterboxing */}
      <div className="relative bg-black border-2 border-white rounded-lg shadow-2xl overflow-hidden" 
           style={{
             width: '1200px',
             height: '800px',
             maxWidth: '100vw',
             maxHeight: '100vh'
           }}>
        {/* Game area container that fills the fixed container */}
        <div className="absolute inset-0 w-full h-full">
          {children}
        </div>
      </div>
    </div>
  );
};
