import { Server, Socket } from "socket.io";
import { usernames } from "./users.state.js";

export function userSocket(io: Server, socket: Socket) {
  io.emit("users-online", Array.from(usernames.keys()));

  socket.on("disconnect", () => {
    const username = socket.data.username;

    if (username) {
      usernames.delete(username);
    }
    io.emit("users-online", Array.from(usernames.keys()));
  });
}
