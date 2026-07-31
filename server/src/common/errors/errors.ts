import { Socket } from "socket.io";
import { SocketResponse } from "../interfaces/socket.types.js";

export function emitError(socket: Socket, message: string) {
  socket.emit("error", { message });
}

export function callbackError(
  callback: (response: SocketResponse) => void,
  message: string,
) {
  if (typeof callback === "function") {
    callback({ success: false, message });
  } else {
    console.error("callbackError: callback is not a function", callback);
  }
}
