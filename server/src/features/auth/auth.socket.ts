import type { ExtendedError, Socket, Server } from "socket.io";
import { findOrCreateUser } from "./auth.service.js";
import { setUserOnlineService } from "../users/services/users.service.js";
import { emitOnlineUsers } from "../users/emitOnlineUsers.js";

export async function authSocket(
  socket: Socket,
  io: Server,
  next: (err?: ExtendedError) => void,
) {
  const username = socket.data.username;

  try {
    const user = await findOrCreateUser(username);

    socket.data.username = user.username;
    socket.data.userId = user.id;

    await setUserOnlineService(user.id, socket.id);

    emitOnlineUsers(io);

    next();
  } catch {
    next(new Error("Authentication failed"));
  }
}
