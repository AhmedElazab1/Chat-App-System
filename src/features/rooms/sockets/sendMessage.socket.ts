import { Server, Socket } from "socket.io";
import { validateEvent } from "../../../common/validation/eventValidation.js";
import { roomMessageSchema } from "../rooms.schema.js";
import { SEND_MESSAGE } from "../../../common/constants/constants.js";
import { callbackError } from "../../../common/errors/errors.js";
import { callbackResponse } from "../rooms.DTOs.js";
import { sendMessageService } from "../services/rooms.service.js";

export function sendMessage(socket: Socket, io: Server) {
  socket.on(
    SEND_MESSAGE,
    async (data: unknown, callback: (response: callbackResponse) => void) => {
      const result = validateEvent(roomMessageSchema, data);

      if (!result.success) {
        return callbackError(callback, "Invalid message");
      }

      const { roomId, message } = result.data;
      const sender = socket.data.username;

      await sendMessageService(roomId, socket.data.userId, message);

      io.to(roomId).emit(SEND_MESSAGE, {
        roomId,
        message,
        sender,
      });
      callback({
        success: true,
        message: "Message sent successfully",
      });
    },
  );
}
