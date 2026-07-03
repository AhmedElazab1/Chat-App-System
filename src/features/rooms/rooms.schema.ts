import { z } from "zod";

export const createRoomSchema = z.object({
  roomName: z.string().min(1),
});

export const roomSchema = z.object({
  roomId: z.string().min(1),
});

export const roomMessageSchema = z.object({
  roomId: z.string().min(1),
  message: z.string().min(1),
});
