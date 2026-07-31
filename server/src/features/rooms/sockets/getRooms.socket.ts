import { Socket } from "socket.io";
import { GET_ROOMS } from "../../../common/constants/constants.js";
import { callbackError } from "../../../common/errors/errors.js";
import { getRoomsService } from "../services/rooms.service.js";
import type { callbackResponse } from "../rooms.DTOs.js";

export function getRooms(socket: Socket) {
  socket.on(
    GET_ROOMS,
    async (callback: (response: callbackResponse) => void) => {
      try {
        const rooms = await getRoomsService(socket.data.userId);

        callback({
          success: true,
          message: "Rooms fetched",
          rooms,
        });
      } catch (error) {
        callbackError(callback, "Failed to fetch rooms");
      }
    },
  );
}
