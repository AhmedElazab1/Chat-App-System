import { Server, Socket } from "socket.io";
import { validateEvent } from "../../../common/validation/eventValidation.js";
import { privateChatSchema } from "../chats.schema.js";
import { PRIVATE_TYPING } from "../../../common/constants/constants.js";
import { callbackError } from "../../../common/errors/errors.js";
import { findRoomAndMemberOrThrowService } from "../../rooms/services/rooms.service.js";
import { SocketResponse } from "../../../common/interfaces/socket.types.js";

export function privateTyping(socket: Socket, io: Server) {
  socket.on(
    PRIVATE_TYPING,
    async (data: unknown, callback: (response: SocketResponse) => void) => {
      const result = validateEvent(privateChatSchema, data);

      if (!result.success) {
        return callbackError(callback, "Invalid chat ID");
      }

      try {
        const { chatId } = result.data;
        const sender = socket.data.username;

        await findRoomAndMemberOrThrowService(chatId, socket.data.userId!);

        socket.to(chatId).emit(PRIVATE_TYPING, {
          chatId,
          sender,
          isTyping: true,
        });

        callback({
          success: true,
          message: "Typing",
        });
      } catch (error) {
        callbackError(callback, "Failed to send typing status");
      }
    },
  );
}
