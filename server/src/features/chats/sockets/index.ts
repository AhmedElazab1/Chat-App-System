import { Server, Socket } from "socket.io";
import { createPrivateChat } from "./createPrivateChat.socket.js";
import { getPrivateChats } from "./getPrivateChats.socket.js";
import { getPrivateMessages } from "./getPrivateMessages.socket.js";
import { sendPrivateMessage } from "./sendPrivateMessage.socket.js";
import { privateTyping } from "./privateTyping.socket.js";
import { privateStopTyping } from "./privateStopTyping.socket.js";

export function chatSocket(io: Server, socket: Socket) {
  createPrivateChat(socket);
  getPrivateChats(socket);
  getPrivateMessages(socket, io);
  sendPrivateMessage(socket, io);
  privateTyping(socket, io);
  privateStopTyping(socket, io);
}
