# Cursor Tag Game - Implementation Plan

## Project Overview
A real-time multiplayer tag game where players are represented by their cursors. Built with Next.js 14+, Socket.IO, TypeScript, and Tailwind CSS.

## Technical Stack
- **Frontend**: Next.js 14+ with App Router, React 18+, TypeScript
- **Backend**: Next.js API routes with Socket.IO server
- **Styling**: Tailwind CSS + shadcn/ui components
- **UI Components**: shadcn/ui for consistent, accessible components
- **Real-time**: Socket.IO client and server
- **Canvas**: HTML5 Canvas API
- **Hosting**: Vercel (full-stack deployment)
- **Database**: None (in-memory only)

## Project Structure

```
cursor-tag/
├── .cursor/
│   └── rules/
│       ├── phase1-basic-setup.mdc
│       ├── phase2-core-logic.mdc
│       ├── phase3-visual-polish.mdc
│       └── phase4-testing.mdc
├── .gitignore
├── .env.local
├── .env.example
├── package.json
├── package-lock.json
├── next.config.js
├── tailwind.config.js
├── components.json
├── tsconfig.json
├── README.md
├── IMPLEMENTATION_PLAN.md
├── PLAN.md
├── AGENTS.md
├── public/
│   ├── favicon.ico
│   └── sounds/
│       ├── tag.mp3
│       ├── miss.mp3
│       └── powerup.mp3
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── globals.css
│   │   └── api/
│   │       └── socket/
│   │           └── route.ts
│   ├── components/
│   │   ├── ui/
│   │   │   ├── button.tsx
│   │   │   ├── modal.tsx
│   │   │   ├── toast.tsx
│   │   │   ├── loading-spinner.tsx
│   │   │   ├── card.tsx
│   │   │   ├── badge.tsx
│   │   │   └── progress.tsx
│   │   ├── Game/
│   │   │   ├── GameCanvas.tsx
│   │   │   ├── CursorRenderer.tsx
│   │   │   ├── PowerUpRenderer.tsx
│   │   │   └── GameUI.tsx
│   │   ├── Lobby/
│   │   │   ├── LobbyScreen.tsx
│   │   │   ├── PlayerList.tsx
│   │   │   └── GameInstructions.tsx
│   │   └── Layout/
│   │       ├── GameContainer.tsx
│   │       └── ResponsiveWrapper.tsx
│   ├── hooks/
│   │   ├── useSocket.ts
│   │   ├── useGameState.ts
│   │   ├── useMousePosition.ts
│   │   └── usePowerUps.ts
│   ├── lib/
│   │   ├── socket.ts
│   │   ├── gameLogic.ts
│   │   ├── antiCheat.ts
│   │   ├── powerUps.ts
│   │   └── utils.ts
│   ├── types/
│   │   ├── game.ts
│   │   ├── player.ts
│   │   ├── powerup.ts
│   │   └── socket.ts
│   ├── styles/
│   │   ├── globals.css
│   │   ├── components.css
│   │   └── animations.css
│   └── server/
│       ├── socket/
│       │   ├── server.ts
│       │   ├── gameManager.ts
│       │   ├── playerManager.ts
│       │   └── antiCheatEngine.ts
│       └── utils/
│           ├── validation.ts
│           └── helpers.ts
└── tests/
    ├── __mocks__/
    ├── components/
    ├── hooks/
    └── lib/
```

## TypeScript Types and Interfaces

### Core Game Types

```typescript
// src/types/game.ts
export interface GameState {
  id: string;
  players: Map<string, Player>;
  itPlayerId: string | null;
  gameStatus: GameStatus;
  powerUps: PowerUp[];
  gameStartTime: number;
  lastActivity: number;
}

export type GameStatus = 'waiting' | 'playing' | 'paused' | 'ended';

export interface GameConfig {
  maxPlayers: number;
  minPlayers: number;
  tagCooldown: number;
  afkTimeout: number;
  powerUpSpawnRate: number;
  gameAreaWidth: number;
  gameAreaHeight: number;
}

// src/types/player.ts
export interface Player {
  id: string;
  name: string;
  position: Position;
  isIt: boolean;
  color: string;
  lastActivity: number;
  clickCooldown: number;
  powerUps: PowerUpInventory;
  stats: PlayerStats;
  deviceFingerprint: string;
  connectionQuality: ConnectionQuality;
}

export interface Position {
  x: number;
  y: number;
}

export interface PlayerStats {
  tags: number;
  escapes: number;
  timeAsIt: number;
  powerUpsCollected: number;
  joinTime: number;
}

export interface PowerUpInventory {
  clickRadius: boolean;
  invisibility: boolean;
  shield: boolean;
}

export type ConnectionQuality = 'excellent' | 'good' | 'fair' | 'poor';

// src/types/powerup.ts
export interface PowerUp {
  id: string;
  type: PowerUpType;
  position: Position;
  spawnTime: number;
  duration: number;
  collectedBy: string | null;
}

export type PowerUpType = 'clickRadius' | 'invisibility' | 'shield';

// src/types/socket.ts
export interface SocketEvents {
  // Client to Server
  'player:join': (data: { name: string; deviceFingerprint: string }) => void;
  'player:move': (data: { position: Position }) => void;
  'player:click': (data: { targetPosition: Position; timestamp: number }) => void;
  'player:leave': () => void;
  
  // Server to Client
  'game:state': (data: GameState) => void;
  'player:tagged': (data: { newItPlayer: string; taggedPlayer: string }) => void;
  'powerup:spawn': (data: PowerUp) => void;
  'powerup:collected': (data: { powerUpId: string; playerId: string }) => void;
  'game:error': (data: { message: string; code: string }) => void;
}
```

## Development Phases

### Phase 1: Basic Setup (Days 1-2)
**Goal**: Project foundation, WebSocket connection, basic cursor rendering

#### Files to Create:
1. `package.json` - Dependencies and scripts
2. `next.config.js` - Next.js configuration
3. `tailwind.config.js` - Tailwind CSS configuration
4. `tsconfig.json` - TypeScript configuration
5. `src/app/layout.tsx` - Root layout component
6. `src/app/page.tsx` - Main game page
7. `src/app/globals.css` - Global styles
8. `src/lib/socket.ts` - Socket.IO client setup
9. `src/server/socket/server.ts` - Socket.IO server setup
10. `src/app/api/socket/route.ts` - Socket API route
11. `src/types/` - All TypeScript type definitions
12. `src/components/Layout/GameContainer.tsx` - Game container component
13. `src/components/Game/GameCanvas.tsx` - Canvas component
14. `src/hooks/useSocket.ts` - Socket connection hook
15. `src/hooks/useMousePosition.ts` - Mouse tracking hook

#### Phase 1 Cursor Rules:
- **ONLY** create basic project structure
- **NO** game logic implementation
- **NO** anti-cheat systems
- **NO** power-ups
- **FOCUS** on WebSocket connection and cursor rendering
- **VALIDATE** that cursors appear and move with mouse
- **TEST** multiple browser tabs to ensure real-time updates

### Phase 2: Core Game Logic (Days 3-5)
**Goal**: Player management, tag mechanics, basic anti-spam

#### Files to Create:
1. `src/server/socket/gameManager.ts` - Game state management
2. `src/server/socket/playerManager.ts` - Player lifecycle management
3. `src/lib/gameLogic.ts` - Core game mechanics
4. `src/components/Game/CursorRenderer.tsx` - Cursor rendering logic
5. `src/hooks/useGameState.ts` - Game state management hook
6. `src/components/Lobby/LobbyScreen.tsx` - Lobby interface
7. `src/components/Lobby/PlayerList.tsx` - Player list component
8. `src/components/Lobby/GameInstructions.tsx` - Game instructions
9. `src/components/UI/Button.tsx` - Reusable button component
10. `src/components/UI/LoadingSpinner.tsx` - Loading component
11. `src/lib/antiCheat.ts` - Basic anti-cheat foundation
12. `src/server/utils/validation.ts` - Input validation
13. `src/server/utils/helpers.ts` - Server utilities

#### Phase 2 Cursor Rules:
- **IMPLEMENT** player join/leave mechanics
- **IMPLEMENT** basic tag detection (20px radius)
- **IMPLEMENT** click cooldown (500ms)
- **IMPLEMENT** "it" player assignment (new players become "it")
- **IMPLEMENT** AFK detection (30-second timeout)
- **NO** power-ups or advanced features
- **NO** complex animations
- **FOCUS** on core gameplay mechanics
- **TEST** with 3+ players to ensure tag mechanics work

### Phase 3: Visual Polish (Days 6-8)
**Goal**: Animations, visual feedback, responsive design, power-ups

#### Files to Create:
1. `src/components/Game/PowerUpRenderer.tsx` - Power-up rendering
2. `src/components/Game/GameUI.tsx` - Game interface overlay
3. `src/hooks/usePowerUps.ts` - Power-up management hook
4. `src/lib/powerUps.ts` - Power-up logic
5. `src/components/UI/Modal.tsx` - Modal component
6. `src/components/UI/Toast.tsx` - Toast notifications
7. `src/components/Layout/ResponsiveWrapper.tsx` - Responsive wrapper
8. `src/styles/animations.css` - Animation styles
9. `src/styles/components.css` - Component styles
10. `src/server/socket/antiCheatEngine.ts` - Advanced anti-cheat
11. `src/lib/utils.ts` - Utility functions

#### Phase 3 Cursor Rules:
- **IMPLEMENT** cursor animations and transformations
- **IMPLEMENT** power-up system (3 types: click radius, invisibility, shield)
- **IMPLEMENT** visual feedback (screen shake, particle effects)
- **IMPLEMENT** responsive design (fixed 1200x800px game area)
- **IMPLEMENT** cooldown visualization
- **IMPLEMENT** miss animations
- **NO** complex anti-cheat algorithms
- **FOCUS** on visual polish and user experience
- **TEST** on different screen sizes and devices

### Phase 4: Testing & Refinement (Days 9-10)
**Goal**: Performance optimization, bug fixes, final polish

#### Files to Create:
1. `tests/` - Test files and mocks
2. `src/components/UI/` - Additional UI components
3. `src/server/utils/` - Additional server utilities
4. `public/sounds/` - Audio files
5. `README.md` - Project documentation
6. `.env.example` - Environment variables template
7. `.gitignore` - Git ignore rules

#### Phase 4 Cursor Rules:
- **IMPLEMENT** comprehensive testing
- **IMPLEMENT** performance optimization
- **IMPLEMENT** advanced anti-cheat algorithms
- **IMPLEMENT** audio feedback
- **FOCUS** on bug fixes and edge cases
- **FOCUS** on performance monitoring
- **TEST** with maximum players (20) and concurrent games (5)
- **VALIDATE** all features work together seamlessly

## Detailed File Specifications

### Core Configuration Files

#### `package.json`
```json
{
  "name": "cursor-tag-game",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "test": "jest",
    "test:watch": "jest --watch"
  },
  "dependencies": {
    "next": "^14.0.0",
    "react": "^18.0.0",
    "react-dom": "^18.0.0",
    "socket.io": "^4.7.0",
    "socket.io-client": "^4.7.0",
    "typescript": "^5.0.0",
    "@types/node": "^20.0.0",
    "@types/react": "^18.0.0",
    "@types/react-dom": "^18.0.0",
    "@radix-ui/react-slot": "^1.0.2",
    "class-variance-authority": "^0.7.0",
    "clsx": "^2.0.0",
    "tailwind-merge": "^2.0.0",
    "lucide-react": "^0.294.0"
  },
  "devDependencies": {
    "tailwindcss": "^3.3.0",
    "autoprefixer": "^10.4.0",
    "postcss": "^8.4.0",
    "eslint": "^8.0.0",
    "eslint-config-next": "^14.0.0",
    "jest": "^29.0.0",
    "@testing-library/react": "^13.0.0",
    "@testing-library/jest-dom": "^5.0.0"
  }
}
```

#### `next.config.js`
```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    appDir: true,
  },
  webpack: (config) => {
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
    };
    return config;
  },
};

module.exports = nextConfig;
```

#### `tailwind.config.js`
```javascript
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        game: {
          primary: '#3B82F6',
          secondary: '#EF4444',
          success: '#10B981',
          warning: '#F59E0B',
        },
      },
      animation: {
        'pulse-slow': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-slow': 'bounce 1s infinite',
        'shake': 'shake 0.5s ease-in-out',
      },
      keyframes: {
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '25%': { transform: 'translateX(-5px)' },
          '75%': { transform: 'translateX(5px)' },
        },
      },
    },
  },
  plugins: [],
};
```

### Game Configuration

#### `src/lib/gameLogic.ts`
```typescript
export const GAME_CONFIG: GameConfig = {
  maxPlayers: 20,
  minPlayers: 3,
  tagCooldown: 500,
  afkTimeout: 30000,
  powerUpSpawnRate: 0.1, // 10% chance per second
  gameAreaWidth: 1200,
  gameAreaHeight: 800,
};

export const CURSOR_CONFIG = {
  size: 16,
  clickRadius: 20,
  maxSpeed: 1000, // pixels per second
  colors: [
    '#3B82F6', // Blue
    '#EF4444', // Red
    '#10B981', // Green
    '#F59E0B', // Yellow
    '#8B5CF6', // Purple
    '#F97316', // Orange
    '#06B6D4', // Cyan
    '#84CC16', // Lime
  ],
};

export const POWERUP_CONFIG = {
  clickRadius: {
    duration: 10000,
    multiplier: 1.5,
    color: '#F59E0B',
  },
  invisibility: {
    duration: 5000,
    color: '#8B5CF6',
  },
  shield: {
    duration: 15000,
    color: '#10B981',
  },
};
```

## Development Workflow

### Phase 1: Basic Setup
1. Initialize Next.js project with TypeScript
2. Install and configure dependencies
3. Set up Socket.IO server and client
4. Create basic canvas component
5. Implement mouse tracking
6. Test real-time cursor updates

### Phase 2: Core Game Logic
1. Implement player management system
2. Add tag detection and mechanics
3. Create lobby system
4. Implement AFK detection
5. Add basic anti-spam measures
6. Test with multiple players

### Phase 3: Visual Polish
1. Add cursor animations and effects
2. Implement power-up system
3. Create responsive design
4. Add visual feedback systems
5. Implement audio feedback
6. Test on different devices

### Phase 4: Testing & Refinement
1. Add comprehensive testing
2. Optimize performance
3. Implement advanced anti-cheat
4. Fix bugs and edge cases
5. Final polish and documentation
6. Deploy to production

## Success Criteria

### Phase 1 Success:
- [ ] WebSocket connection established
- [ ] Cursors render and move in real-time
- [ ] Multiple browser tabs show synchronized cursors
- [ ] Basic project structure complete

### Phase 2 Success:
- [ ] Players can join and leave game
- [ ] Tag mechanics work correctly
- [ ] AFK players are removed automatically
- [ ] Click cooldown prevents spam
- [ ] Game works with 3+ players

### Phase 3 Success:
- [ ] Cursor animations and effects work
- [ ] Power-ups spawn and function correctly
- [ ] Responsive design works on all screen sizes
- [ ] Visual feedback is clear and engaging
- [ ] Audio feedback enhances experience

### Phase 4 Success:
- [ ] All tests pass
- [ ] Performance meets targets (60fps, <100ms latency)
- [ ] Anti-cheat systems are effective
- [ ] Game is stable with maximum players
- [ ] Ready for production deployment

## Deployment Strategy

### Development Environment:
- Local development with `npm run dev`
- Hot reloading for rapid iteration
- Local Socket.IO server

### Production Environment:
- Vercel deployment with full-stack Next.js
- Socket.IO server running on Vercel
- Global CDN for optimal performance
- Environment variables for configuration

### Monitoring:
- Connection count tracking
- Error rate monitoring
- Performance metrics
- User engagement analytics

## Risk Mitigation

### Technical Risks:
- **WebSocket connection issues**: Implement auto-retry and fallback
- **Performance degradation**: Optimize rendering and limit players
- **Anti-cheat bypass**: Implement multiple detection methods
- **Mobile compatibility**: Focus on desktop-only experience

### Development Risks:
- **Scope creep**: Strict phase boundaries and cursor rules
- **Technical debt**: Regular refactoring and code review
- **Testing gaps**: Comprehensive test coverage
- **Performance issues**: Early performance testing

## Maintenance Strategy

### Code Quality:
- TypeScript for type safety
- ESLint for code consistency
- Jest for testing
- Regular refactoring

### Performance:
- Monitor connection counts
- Optimize rendering loops
- Implement rate limiting
- Cache frequently used data

### Security:
- Regular security audits
- Input validation
- Rate limiting
- Anti-cheat monitoring

This implementation plan provides a clear roadmap for building the cursor tag game with specific phases, file structures, and success criteria. Each phase has clear boundaries and objectives to ensure systematic development.
