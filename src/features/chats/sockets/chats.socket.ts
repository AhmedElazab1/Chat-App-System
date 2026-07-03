import { Server, Socket } from "socket.io";
import { usernames } from "../../users/users.state.js";
import { messageSchema } from "../chats.schema.js";
import { validateEvent } from "../../../common/validation/eventValidation.js";
import type { callbackResponse } from "../../rooms/rooms.DTOs.js";
import { PRIVATE_MESSAGE } from "../../../common/constants/constants.js";
import { callbackError } from "../../../common/errors/errors.js";

export function chatSocket(io: Server, socket: Socket) {
  socket.on(
    PRIVATE_MESSAGE,
    (data: unknown, callback: (response: callbackResponse) => void) => {
      const result = validateEvent(messageSchema, data);

      if (!result.success) {
        return callbackError(callback, "Invalid message");
      }

      const { message, to } = result.data;
      const socketId = usernames.get(to);

      if (!socketId) {
        return callbackError(callback, "User not found");
      }

      io.to(socketId).emit(PRIVATE_MESSAGE, {
        message,
        from: socket.data.username,
      });
      return callback({
        success: true,
        message: "Message sent successfully",
        room: "",
      });
    },
  );
}
