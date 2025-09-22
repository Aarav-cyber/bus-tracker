import { io } from 'socket.io-client';

class SocketService {
  constructor() {
    this.socket = null;
  }

  connect() {
    if (!this.socket) {
      const token = localStorage.getItem('token');
      const options = { withCredentials: true };
      if (token) {
        options.auth = { token };
      }

      this.socket = io('http://localhost:5000', options);

      this.socket.on('connect', () => {
        console.log('Connected to server');
      });

      this.socket.on('disconnect', () => {
        console.log('Disconnected from server');
      });

      this.socket.on('error', (error) => {
        console.error('Socket error:', error);
      });
    }
    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  joinRoute(routeId) {
    if (this.socket) {
      this.socket.emit('join:route', routeId);
    }
  }

  leaveRoute(routeId) {
    if (this.socket) {
      this.socket.emit('leave:route', routeId);
    }
  }

  emitDriverLocation(data) {
    if (this.socket) {
      this.socket.emit('driver:location', data);
    }
  }

  emitDriverStopped(data) {
    if (this.socket) {
      this.socket.emit('driver:stopped', data);
    }
  }

  onLocationUpdate(callback) {
    if (this.socket) {
      this.socket.on('location:update', callback);
    }
  }

  offLocationUpdate(callback) {
    if (this.socket) {
      this.socket.off('location:update', callback);
    }
  }

  onTrackerStopped(callback) {
    if (this.socket) {
      this.socket.on('tracker:stopped', callback);
    }
  }

  offTrackerStopped(callback) {
    if (this.socket) {
      this.socket.off('tracker:stopped', callback);
    }
  }
}

export const socketService = new SocketService();