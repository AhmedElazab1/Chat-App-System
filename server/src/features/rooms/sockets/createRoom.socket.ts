import { Socket } from "socket.io";
import { validateEvent } from "../../../common/validation/eventValidation.js";
import { createRoomSchema } from "../rooms.schema.js";
import { CREATE_ROOM } from "../../../common/constants/constants.js";
import { callbackError } from "../../../common/errors/errors.js";
import { createRoomService } from "../services/rooms.service.js";
import type { callbackResponse } from "../rooms.DTOs.js";

export function createRoom(socket: Socket) {
  socket.on(
    CREATE_ROOM,
    async (data: unknown, callback: (response: callbackResponse) => void) => {
      const result = validateEvent(createRoomSchema, data);

      if (!result.success) {
        return callbackError(callback, "Invalid room name");
      }

      try {
        const room = await createRoomService(
          result.data.roomName,
          socket.data.userId,
        );

        socket.join(room.id);

        callback({
          success: true,
          message: "Room created",
          roomId: room.id,
          roomName: room.name,
        });
      } catch (error: any) {
        callbackError(callback, error.message || "Failed to join or create room");
      }
    },
  );
}
