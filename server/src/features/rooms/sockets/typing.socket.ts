import { Server, Socket } from "socket.io";
import { validateEvent } from "../../../common/validation/eventValidation.js";
import { roomSchema } from "../rooms.schema.js";
import { TYPING } from "../../../common/constants/constants.js";
import { callbackError } from "../../../common/errors/errors.js";
import { callbackResponse } from "../rooms.DTOs.js";
import { findRoomAndMemberOrThrowService } from "../services/rooms.service.js";

export function typing(socket: Socket, io: Server) {
  socket.on(
    TYPING,
    async (data: unknown, callback: (response: callbackResponse) => void) => {
      const result = validateEvent(roomSchema, data);

      if (!result.success) {
        return callbackError(callback, "Invalid message");
      }

      try {
        const { roomId } = result.data;
        const sender = socket.data.username;

        await findRoomAndMemberOrThrowService(roomId, socket.data.userId!);

        socket.to(roomId).emit(TYPING, {
          roomId,
          sender,
          isTyping: true,
        });
        callback({
          success: true,
          message: "Typing",
        });
      } catch (error) {
        callbackError(callback, "Failed to send message");
      }
    },
  );
}
