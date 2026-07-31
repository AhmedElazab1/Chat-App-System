import { Server, Socket } from "socket.io";
import { getUsers } from "./getUsers.socket.js";
import { disconnect } from "./disconnect.socket.js";

export async function userSocket(io: Server, socket: Socket) {
  getUsers(socket);
  disconnect(socket, io);
}
