# Cursor Tag Game

A real-time multiplayer tag game where players are represented by their cursors. Built with Next.js 14+, Socket.IO, TypeScript, and Tailwind CSS.

## 🎮 Game Overview

Players control cursors in a real-time multiplayer environment where the objective is to tag other players. The game features:
- Real-time cursor movement tracking
- Multiplayer synchronization via WebSocket
- Session-based performance monitoring
- Clean, responsive UI

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation & Setup

1. **Clone and install dependencies:**
```bash
git clone <repository-url>
cd cursor-tag
npm install
```

2. **Start the development server:**
```bash
npm run dev
```

3. **Open your browser:**
Navigate to [http://localhost:3000](http://localhost:3000)

## 🏗️ Project Structure

```
cursor-tag/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── layout.tsx         # Root layout
│   │   ├── page.tsx           # Main game page
│   │   ├── globals.css        # Global styles
│   │   └── api/socket/        # Socket.IO API routes
│   ├── components/
│   │   ├── Game/
│   │   │   └── GameCanvas.tsx # Canvas rendering component
│   │   └── Layout/
│   │       └── GameContainer.tsx # Main game container
│   ├── hooks/
│   │   ├── useSocket.ts       # Socket.IO connection hook
│   │   ├── useMousePosition.ts # Mouse tracking hook
│   │   └── usePerformance.ts  # Performance monitoring hook
│   ├── lib/
│   │   ├── socket.ts          # Socket.IO client setup
│   │   └── utils.ts           # Utility functions
│   ├── server/socket/
│   │   └── server.ts           # Socket.IO server setup
│   └── types/                # TypeScript type definitions
├── server.js                 # Custom Node.js server
├── package.json
├── next.config.js
├── tailwind.config.js
├── tsconfig.json
└── README.md
```

## 🎯 Current Status

### ✅ Phase 1: Basic Setup (COMPLETED)
- WebSocket connection established
- Real-time cursor rendering working
- Lobby system with floating modal
- Mouse tracking only after joining game
- Performance monitoring (FPS/Ping)
- Clean console logging
- Fixed-size game canvas (1200x800px)
- **BONUS**: Advanced performance monitoring (session-only)
- **BONUS**: Enhanced lobby UI with real-time stats
- **BONUS**: Session data tracking (no persistence)
- **BONUS**: Memory usage monitoring

### 🎯 Phase 2: Core Game Logic (READY TO START)
- Implement player join/leave mechanics
- Add tag detection (20px radius)
- Create click cooldown (500ms)
- Add AFK detection (30s timeout)
- Implement basic anti-spam measures
- **PRESERVE**: Existing performance monitoring (session-only)
- **PRESERVE**: Enhanced lobby UI with real-time stats

## 🔧 Technical Stack

- **Frontend**: Next.js 14+ with App Router, React 18+, TypeScript
- **Backend**: Next.js API routes with Socket.IO server
- **Styling**: Tailwind CSS + shadcn/ui components
- **Real-time**: Socket.IO client and server
- **Canvas**: HTML5 Canvas API
- **Hosting**: Vercel (full-stack deployment)
- **Database**: None (in-memory only)

## 🎮 How It Works

1. **Connection**: Players connect via WebSocket to the server
2. **Mouse Tracking**: Client tracks mouse movement and sends updates
3. **Server Broadcasting**: Server receives and broadcasts to all clients
4. **Canvas Rendering**: Each client renders all player cursors
5. **Real-time Sync**: All players see synchronized cursor movement

## 🚫 Phase 1 Limitations

This is Phase 1 only. The following features are **NOT** implemented:
- No game logic (tag mechanics, player roles)
- No anti-cheat systems
- No power-ups or special effects
- No complex animations
- No user authentication
- No lobby systems or game states
- No audio or sound effects

## 🔄 Development Phases

This project follows a strict 4-phase development approach:

### Phase 1: Basic Setup ✅ COMPLETED
- **Goal**: Project foundation, WebSocket connection, basic cursor rendering
- **Duration**: 2 days
- **Focus**: NO game logic, NO anti-cheat, NO power-ups
- **Key Files**: Socket setup, canvas rendering, mouse tracking

### Phase 2: Core Game Logic 🎯 CURRENT PHASE
- **Goal**: Player management, tag mechanics, basic anti-spam
- **Duration**: 3 days
- **Focus**: Game mechanics, AFK detection, tag detection
- **Key Files**: Game manager, player manager, tag detection

### Phase 3: Visual Polish
- **Goal**: Animations, power-ups, responsive design, audio
- **Duration**: 3 days
- **Focus**: Visual effects, power-up system, user experience

### Phase 4: Testing & Refinement
- **Goal**: Testing, performance optimization, final polish
- **Duration**: 2 days
- **Focus**: Quality assurance, production readiness

## 🐛 Troubleshooting

### Connection Issues
- Check that the server is running on port 3000
- Ensure no firewall is blocking WebSocket connections
- Check browser console for error messages

### Cursor Not Appearing
- Verify WebSocket connection is established (green indicator)
- Check that mouse movement is being tracked
- Ensure the game canvas is properly rendered

### Build Issues
- Run `npm install` to ensure all dependencies are installed
- Check TypeScript errors with `npm run build`
- Verify all imports are correct

## 📝 Development Notes

- **Architecture**: No database, in-memory only, session-based data
- **Performance**: 60fps rendering target, <100ms latency
- **Security**: Basic input validation, no complex authentication
- **Scalability**: 20 players per game, 100 total concurrent users

## 🤝 Contributing

This project follows strict phase-based development. Each phase has specific rules and boundaries that must be followed. See the `.cursor/rules/` directory for detailed development guidelines.

## 📄 License

MIT License - see LICENSE file for details.

---

## Support

If this project is useful to you, you can support my work:

[![Support me on Ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/zfaka)
