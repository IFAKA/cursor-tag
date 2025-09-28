/**
 * Main page component for the Cursor Tag Game
 * Phase 2: Core game logic, player management, and tag mechanics
 * PRESERVES original Phase 1 UI/UX design
 */

import { GameContainer } from '@/components/Layout/GameContainer';
import { ResponsiveWrapper } from '@/components/Layout/ResponsiveWrapper';

export default function Home() {
  return (
    <ResponsiveWrapper>
      <GameContainer />
    </ResponsiveWrapper>
  );
}
