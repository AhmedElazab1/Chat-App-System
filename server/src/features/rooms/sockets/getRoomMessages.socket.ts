import { Server, Socket } from "socket.io";
import {
  GET_ROOM_MESSAGES,
  MESSAGE_READ,
} from "../../../common/constants/constants.js";
import { callbackError } from "../../../common/errors/errors.js";
import {
  getRoomMessagesService,
  updateReceiptService,
} from "../services/rooms.service.js";
import type { callbackResponse } from "../rooms.DTOs.js";
import { validateEvent } from "../../../common/validation/eventValidation.js";
import { getRoomMessagesSchema } from "../rooms.schema.js";

export function getRoomMessages(socket: Socket, io: Server) {
  socket.on(
    GET_ROOM_MESSAGES,
    async (data: unknown, callback: (response: callbackResponse) => void) => {
      const result = validateEvent(getRoomMessagesSchema, data);

      if (!result.success) {
        return callbackError(callback, "Invalid input");
      }

      try {
        const { messages, nextCursor } = await getRoomMessagesService(
          result.data.roomId,
          socket.data.userId!,
          result.data.cursor,
          result.data.limit,
        );

        // Ensure the socket is subscribed to this room for real-time broadcasts
        socket.join(result.data.roomId);

        await updateReceiptService(
          result.data.roomId,
          socket.data.userId!,
          "READ",
        );
        io.to(result.data.roomId).emit(MESSAGE_READ, {
          roomId: result.data.roomId,
          userId: socket.data.userId,
          timestamp: new Date(),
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
