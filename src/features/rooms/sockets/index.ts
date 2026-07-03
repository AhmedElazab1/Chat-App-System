import { Server, Socket } from "socket.io";
import { createRoom } from "./createRoom.socket.js";
import { joinRoom } from "./joinRoom.socket.js";
import { leaveRoom } from "./leaveRoom.socket.js";
import { sendMessage } from "./sendMessage.socket.js";
import { typing } from "./typing.socket.js";
import { stopTyping } from "./stopTyping.socket.js";

export function roomSocket(io: Server, socket: Socket) {
  createRoom(socket);
  joinRoom(socket);
  leaveRoom(socket);
  sendMessage(socket, io);
  typing(socket, io);
  stopTyping(socket, io);
}
