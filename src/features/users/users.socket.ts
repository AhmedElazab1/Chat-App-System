import { Server, Socket } from "socket.io";
import { onlineUsers } from "./users.state.js";
import { disconnectUser, getOnlineUsers } from "./users.service.js";

export async function userSocket(io: Server, socket: Socket) {
  const users = await getOnlineUsers();
  io.emit("users-online", users);

  socket.on("disconnect", () => {
    disconnectUser(socket.data.userId);

    io.emit("users-online", getOnlineUsers());
  });
}
