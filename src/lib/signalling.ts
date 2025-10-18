import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export const initSocket = () => {
  if (!socket) {
    socket = io();
  }
  return socket;
};

export const getSocket = () => socket;

export const joinRoom = (room: string) => {
  socket?.emit('join-room', room);
};

export const leaveRoom = (room: string) => {
  socket?.emit('leave-room', room);
};
