/**
 * Main page component for the Cursor Tag Game
 * Phase 2: Core game logic, player management, and tag mechanics
 * PRESERVES original Phase 1 UI/UX design
 */

import { GameContainer } from '@/components/Layout/GameContainer';

export default function Home() {
  return (
    <main className="min-h-screen bg-white dark:bg-gray-900">
      <GameContainer />
    </main>
  );
}
