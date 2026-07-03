import { JOIN_ROOM } from "../../../common/constants/constants";
import { callbackResponse } from "../rooms.DTOs";
import type { Socket } from "socket.io";
import { validateEvent } from "../../../common/validation/eventValidation.js";
import { roomSchema } from "../rooms.schema.js";
import { callbackError } from "../../../common/errors/errors.js";
import { findRoomAndMemberOrThrowService } from "../services/rooms.service.js";

export function joinRoom(socket: Socket) {
  socket.on(
    JOIN_ROOM,
    async (data: unknown, callback: (response: callbackResponse) => void) => {
      const result = validateEvent(roomSchema, data);

      if (!result.success) {
        return callbackError(callback, "Invalid room id");
      }

      const { roomId } = result.data;

      try {
        const room = await findRoomAndMemberOrThrowService(
          roomId,
          socket.data.userId!,
        );

        socket.join(roomId);

        callback({
          success: true,
          message: "Joined successfully",
          roomId: room.id,
          roomName: room.name,
        });
      } catch (error) {
        callbackError(
          callback,
          error instanceof Error ? error.message : "Failed to join room",
        );
      }
    },
  );
}
