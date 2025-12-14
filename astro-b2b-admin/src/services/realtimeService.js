import io from 'socket.io-client';
import { API_BASE_URL } from '../config';

let socket = null;

export function getRealtimeSocket() {
  if (socket) return socket;

  const token = localStorage.getItem('local_token') || '';

  socket = io(API_BASE_URL, {
    transports: ['websocket', 'polling'],
    auth: { token },
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 800,
    timeout: 10000
  });

  // Keep auth token fresh on reconnect attempts
  socket.on('reconnect_attempt', () => {
    socket.auth = { token: localStorage.getItem('local_token') || '' };
  });

  return socket;
}

export function closeRealtimeSocket() {
  if (!socket) return;
  try {
    socket.close();
  } finally {
    socket = null;
  }
}


