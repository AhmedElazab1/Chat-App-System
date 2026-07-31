import "socket.io";

export type SocketResponse<T = Record<string, unknown>> = {
  success: boolean;
  message?: string;
} & T;

declare module "socket.io" {
  interface SocketData {
    username?: string;
    userId?: string;
  }
}
