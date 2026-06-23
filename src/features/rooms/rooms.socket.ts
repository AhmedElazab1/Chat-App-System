import { Server, Socket } from "socket.io";
import { validateEvent } from "../../common/validation/eventValidation.js";
import { roomMessageSchema, roomSchema, typingSchema } from "./rooms.schema.js";
import type { callbackResponse } from "./rooms.DTOs.js";
import {
  JOIN_ROOM,
  LEAVE_ROOM,
  SEND_MESSAGE,
  TYPING,
  STOP_TYPING,
} from "../../common/constants/constants.js";

export function roomSocket(io: Server, socket: Socket) {
  socket.on(
    JOIN_ROOM,
    (data: unknown, callback: (response: callbackResponse) => void) => {
      const result = validateEvent(roomSchema, data);

      if (!result.success) {
        return callback({
          success: false,
          message: "Invalid room",
        });
      }

      const { room } = result.data;

      socket.join(room);

      callback({
        success: true,
        message: "Joined successfully",
        room,
      });
    },
  );

  socket.on(
    LEAVE_ROOM,
    (data: unknown, callback: (response: callbackResponse) => void) => {
      const result = validateEvent(roomSchema, data);

      if (!result.success) {
        return callback({
          success: false,
          message: "Invalid room",
        });
      }

      const { room } = result.data;

      socket.leave(room);

      callback({
        success: true,
        message: "Left successfully",
        room,
      });
    },
  );

  socket.on(
    SEND_MESSAGE,
    (data: unknown, callback: (response: callbackResponse) => void) => {
      const result = validateEvent(roomMessageSchema, data);

      if (!result.success) {
        return callback({
          success: false,
          message: "Invalid message",
        });
      }

      const { room, message } = result.data;
      const sender = socket.data.username;

      if (!socket.rooms.has(room)) {
        return callback({
          success: false,
          message: "You are not in this room",
        });
      }

      io.to(room).emit("message", {
        room,
        message,
        sender,
      });
      callback({
        success: true,
        message: "Message sent successfully",
        room,
      });
    },
  );

  socket.on(TYPING, (data: unknown) => {
    const result = validateEvent(typingSchema, data);
    if (!result.success) {
      return socket.emit("error", {
        message: "Invalid typing",
      });
    }

    const { room } = result.data;
    const sender = socket.data.username;

    if (!socket.rooms.has(room)) {
      return socket.emit("error", {
        message: "You are not in this room",
      });
    }

    socket.to(room).emit(TYPING, {
      sender,
    });
  });

  socket.on(STOP_TYPING, (data: unknown) => {
    const result = validateEvent(typingSchema, data);
    if (!result.success) {
      return socket.emit("error", {
        message: "Invalid typing",
      });
    }

    const { room } = result.data;
    const sender = socket.data.username;

    if (!socket.rooms.has(room)) {
      return socket.emit("error", {
        message: "You are not in this room",
      });
    }

    socket.to(room).emit(STOP_TYPING, {
      sender,
    });
  });
}
