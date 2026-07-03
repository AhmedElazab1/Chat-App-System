import { LEAVE_ROOM } from "../../../common/constants/constants";
import { callbackResponse } from "../rooms.DTOs";
import type { Socket } from "socket.io";
import { validateEvent } from "../../../common/validation/eventValidation.js";
import { roomSchema } from "../rooms.schema.js";
import { callbackError } from "../../../common/errors/errors.js";
import { leaveRoomService } from "../services/rooms.service.js";

export function leaveRoom(socket: Socket) {
  socket.on(
    LEAVE_ROOM,
    async (data: unknown, callback: (response: callbackResponse) => void) => {
      const result = validateEvent(roomSchema, data);

      if (!result.success) {
        return callbackError(callback, "Invalid room");
      }

      try {
        const { roomId } = result.data;

        await leaveRoomService(roomId, socket.data.userId);

        socket.leave(roomId);

        callback({
          success: true,
          message: "Left successfully",
          roomId,
        });
      } catch (error) {
        callbackError(
          callback,
          error instanceof Error ? error.message : "Failed to leave room",
        );
      }
    },
  );
}
