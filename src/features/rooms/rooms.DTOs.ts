import { z } from "zod";
import { roomSchema, roomMessageSchema, typingSchema } from "./rooms.schema.js";

export type TRoom = z.infer<typeof roomSchema>;
export type TRoomMessage = z.infer<typeof roomMessageSchema>;
export type TTyping = z.infer<typeof typingSchema>;

export type callbackResponse = {
  success: boolean;
  message: string;
  room?: string;
};
