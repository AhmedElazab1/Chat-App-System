import { Server, Socket } from "socket.io";
import { validateEvent } from "../../../common/validation/eventValidation.js";
import { privateChatMessageSchema } from "../chats.schema.js";
import { SEND_PRIVATE_MESSAGE } from "../../../common/constants/constants.js";
import { callbackError } from "../../../common/errors/errors.js";
import { sendMessageService } from "../../rooms/services/rooms.service.js";
import { SocketResponse } from "../../../common/interfaces/socket.types.js";

export function sendPrivateMessage(socket: Socket, io: Server) {
  socket.on(
    SEND_PRIVATE_MESSAGE,
    async (data: unknown, callback: (response: SocketResponse) => void) => {
      const result = validateEvent(privateChatMessageSchema, data);

      if (!result.success) {
        return callbackError(callback, "Invalid chat ID or message");
      }

      try {
        const { chatId, message } = result.data;
        const sender = socket.data.username;

        const createdMessage = await sendMessageService(chatId, socket.data.userId, message);

        io.to(chatId).emit(SEND_PRIVATE_MESSAGE, {
          chatId,
          message,
          sender,
          id: createdMessage.id,
          createdAt: createdMessage.createdAt,
        });

        callback({
          success: true,
          message: "Message sent successfully",
        });
      } catch (error) {
        callbackError(callback, "Failed to send message");
      }
    },
  );
}
