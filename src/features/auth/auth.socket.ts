import { onlineUsers } from "../users/users.state.js";
import type { ExtendedError, Socket } from "socket.io";
import { findOrCreateUser } from "./auth.service.js";

export async function authSocket(
  socket: Socket,
  next: (err?: ExtendedError) => void,
) {
  const username = socket.data.username;

  try {
    const user = await findOrCreateUser(username);

    socket.data.username = user.username;
    socket.data.userId = user.id;

    onlineUsers.set(user.id, socket.id);

    next();
  } catch {
    next(new Error("Authentication failed"));
  }
}
