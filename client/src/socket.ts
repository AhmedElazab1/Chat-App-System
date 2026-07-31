import { io, Socket } from "socket.io-client";

const SOCKET_URL = "http://localhost:4000";

let socket: Socket | null = null;

export const connectSocket = (username: string): Socket => {
  if (!socket) {
    socket = io(SOCKET_URL, {
      auth: { username },
    });
  }
  return socket;
};

export const getSocket = (): Socket | null => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
