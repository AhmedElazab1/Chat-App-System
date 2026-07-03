import { Socket } from "socket.io";

export function emitError(socket: Socket, message: string) {
  socket.emit("error", { message });
}

export function callbackError(
  callback: (response: any) => void,
  message: string,
) {
  callback({ success: false, message });
}
