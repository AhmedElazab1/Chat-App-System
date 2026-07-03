import "socket.io";

declare module "socket.io" {
  interface SocketData {
    username?: string;
    userId?: string;
  }
}
