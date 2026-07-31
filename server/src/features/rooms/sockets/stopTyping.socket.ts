import { Server, Socket } from "socket.io";
import { validateEvent } from "../../../common/validation/eventValidation.js";
import { roomSchema } from "../rooms.schema.js";
import { STOP_TYPING } from "../../../common/constants/constants.js";
import { callbackError } from "../../../common/errors/errors.js";
import { findRoomAndMemberOrThrowService } from "../services/rooms.service.js";

export async function stopTyping(socket: Socket, io: Server) {
  socket.on(
    STOP_TYPING,
    async (data: unknown, callback: (data: unknown) => void) => {
      const result = validateEvent(roomSchema, data);
      if (!result.success) {
        return callbackError(callback, "Invalid typing");
      }

      try {
        const { roomId } = result.data;
        const sender = socket.data.username;

        await findRoomAndMemberOrThrowService(roomId, socket.data.userId!);

        socket.to(roomId).emit(STOP_TYPING, {
          roomId,
          sender,
        });
      } catch (error) {
        callbackError(callback, "Failed to stop typing");
      }
    },
  );
}
