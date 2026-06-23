import { usernames } from "../users/users.state.js";
import type { ExtendedError, Socket } from "socket.io";

export function authSocket(
  socket: Socket,
  next: (err?: ExtendedError) => void,
) {
  const username = socket.data.username;

  if (!username) {
    return next(new Error("Invalid username"));
  }

  if (usernames.has(username)) {
    return next(new Error("Username already taken"));
  }

  usernames.set(username, socket.id);

  next();
}
