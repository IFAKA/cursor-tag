/**
 * Main page component for the Cursor Tag Game
 * Phase 1: Basic cursor rendering and mouse tracking only
 */

import { GameContainer } from '@/components/Layout/GameContainer';

export default function Home() {
  return (
    <main className="min-h-screen bg-white dark:bg-gray-900">
      <GameContainer />
    </main>
  );
}
