import { Server, Socket } from "socket.io";
import { createRoom } from "./createRoom.socket.js";
import { joinRoom } from "./joinRoom.socket.js";
import { leaveRoom } from "./leaveRoom.socket.js";
import { sendMessage } from "./sendMessage.socket.js";
import { typing } from "./typing.socket.js";
import { stopTyping } from "./stopTyping.socket.js";
import { getRooms } from "./getRooms.socket.js";
import { getRoomMessages } from "./getRoomMessages.socket.js";
import { deleteMessage } from "./deleteMessage.socket.js";
import { editMessage } from "./editMessage.socket.js";
import { markAsDelivered, markAsRead } from "./receipts.socket.js";

export function roomSocket(io: Server, socket: Socket) {
  createRoom(socket);
  joinRoom(socket);
  leaveRoom(socket);
  sendMessage(socket, io);
  typing(socket, io);
  stopTyping(socket, io);
  getRooms(socket);
  getRoomMessages(socket, io);
  deleteMessage(socket, io);
  editMessage(socket, io);
  markAsDelivered(socket, io);
  markAsRead(socket, io);
}
