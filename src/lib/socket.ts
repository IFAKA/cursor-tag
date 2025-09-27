/**
 * Socket.IO client setup for the Cursor Tag Game
 * Phase 1: Basic cursor rendering and mouse tracking only
 */

import { io, Socket } from 'socket.io-client';
import { SocketEvents } from '@/types/socket';

class SocketClient {
  private socket: Socket<SocketEvents, SocketEvents> | null = null;
  private isConnected = false;

  connect(): Socket<SocketEvents, SocketEvents> {
    if (this.socket?.connected) {
      return this.socket;
    }

    this.socket = io(process.env.NODE_ENV === 'production' ? '' : 'http://localhost:3000', {
      transports: ['websocket'],
      autoConnect: true,
    });

    this.socket.on('connect', () => {
      this.isConnected = true;
      console.log('Connected to server');
    });

    this.socket.on('disconnect', () => {
      this.isConnected = false;
      console.log('Disconnected from server');
    });

    this.socket.on('connect_error', (error) => {
      console.error('Connection error:', error);
    });

    return this.socket;
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
    }
  }

  getSocket(): Socket<SocketEvents, SocketEvents> | null {
    return this.socket;
  }

  isSocketConnected(): boolean {
    return this.isConnected && this.socket?.connected === true;
  }
}

// Create a singleton instance
const socketClient = new SocketClient();

export default socketClient;
