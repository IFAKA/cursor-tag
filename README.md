# Cursor Tag Game - Phase 1

A real-time multiplayer tag game where players are represented by their cursors. This is Phase 1 of the development, focusing on basic setup, WebSocket connection, and cursor rendering.

## 🎯 Phase 1 Features

- **WebSocket Connection**: Real-time communication between client and server
- **Mouse Tracking**: Track mouse position and broadcast to all connected clients
- **Cursor Rendering**: Render all player cursors on HTML5 Canvas
- **Real-time Updates**: Cursors move in real-time across all connected clients
- **Basic Styling**: Clean, simple cursor appearance with Tailwind CSS

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open multiple browser tabs to `http://localhost:3000` to test real-time cursor updates

## 🧪 Testing Phase 1

1. **WebSocket Connection**: 
   - Open the browser console to see connection status
   - Green indicator shows "Connected" when WebSocket is active

2. **Mouse Tracking**:
   - Move your mouse around the game area
   - Your cursor should appear as a colored circle

3. **Real-time Updates**:
   - Open multiple browser tabs/windows
   - Move mouse in one tab - cursor should appear in all other tabs
   - Each tab gets a different colored cursor

4. **Player Count**:
   - Top-right corner shows current player count
   - Should update when new tabs are opened/closed

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Main game page
│   ├── globals.css        # Global styles
│   └── api/socket/        # Socket API routes
├── components/
│   ├── Game/
│   │   └── GameCanvas.tsx # Canvas rendering component
│   └── Layout/
│       └── GameContainer.tsx # Main game container
├── hooks/
│   ├── useSocket.ts       # Socket connection hook
│   └── useMousePosition.ts # Mouse tracking hook
├── lib/
│   └── socket.ts          # Socket.IO client setup
├── server/socket/
│   └── server.ts          # Socket.IO server setup
└── types/
    ├── game.ts            # Game state types
    ├── player.ts          # Player types
    └── socket.ts          # Socket event types
```

## 🎮 How It Works

1. **Client Connection**: When a player opens the game, they automatically connect to the WebSocket server
2. **Mouse Tracking**: The client tracks mouse movement and sends position updates to the server
3. **Server Broadcasting**: The server receives position updates and broadcasts them to all connected clients
4. **Canvas Rendering**: Each client renders all player cursors on an HTML5 Canvas
5. **Real-time Sync**: All clients see the same cursor positions in real-time

## 🔧 Technical Details

- **Framework**: Next.js 14+ with App Router
- **Real-time**: Socket.IO for WebSocket communication
- **Rendering**: HTML5 Canvas for cursor rendering
- **Styling**: Tailwind CSS for responsive design
- **TypeScript**: Full type safety throughout the application

## 🚫 Phase 1 Limitations

This is Phase 1 only. The following features are **NOT** implemented:
- No game logic (tag mechanics, player roles)
- No anti-cheat systems
- No power-ups or special effects
- No complex animations
- No user authentication
- No lobby systems or game states
- No audio or sound effects

## 🔄 Next Steps

After Phase 1 completion, Phase 2 will implement:
- Player management system
- Tag mechanics
- Basic anti-spam measures
- Lobby system
- AFK detection

## 🐛 Troubleshooting

### Connection Issues
- Check that the server is running on port 3000
- Ensure no firewall is blocking WebSocket connections
- Check browser console for error messages

### Cursor Not Appearing
- Verify WebSocket connection is established (green indicator)
- Check that mouse is moving within the game area
- Ensure JavaScript is enabled in the browser

### Performance Issues
- Close unnecessary browser tabs
- Check system resources (CPU, memory)
- Ensure stable internet connection

## 📝 Development Notes

- Phase 1 focuses on basic setup and cursor rendering only
- No game logic or advanced features should be implemented
- All code follows TypeScript best practices
- Components are optimized for performance
- Socket.IO events are properly typed
