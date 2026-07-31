import { Server, Socket } from "socket.io";
import { validateEvent } from "../../../common/validation/eventValidation.js";
import { getPrivateMessagesSchema } from "../chats.schema.js";
import { GET_PRIVATE_MESSAGES, MESSAGE_READ } from "../../../common/constants/constants.js";
import { callbackError } from "../../../common/errors/errors.js";
import { getRoomMessagesService, updateReceiptService } from "../../rooms/services/rooms.service.js";
import { callbackResponse } from "../../rooms/rooms.DTOs.js";

export function getPrivateMessages(socket: Socket, io: Server) {
  socket.on(
    GET_PRIVATE_MESSAGES,
    async (data: unknown, callback: (response: callbackResponse) => void) => {
      const result = validateEvent(getPrivateMessagesSchema, data);

      if (!result.success) {
        return callbackError(callback, "Invalid input");
      }

      try {
        const { messages, nextCursor } = await getRoomMessagesService(
          result.data.chatId,
          socket.data.userId!,
          result.data.cursor,
          result.data.limit,
        );

        // Join socket room so user receives broadcasts (MESSAGE_DELETED, etc.)
        socket.join(result.data.chatId);

        // Mark as read when fetching messages
        await updateReceiptService(result.data.chatId, socket.data.userId!, "READ");
        io.to(result.data.chatId).emit(MESSAGE_READ, {
          roomId: result.data.chatId,
          userId: socket.data.userId,
          timestamp: new Date()
        });

        callback({
          success: true,
          message: "Messages fetched",
          messages,
          nextCursor,
        });
      } catch (error) {
        callbackError(callback, "Failed to fetch messages");
      }
    },
  );
}
