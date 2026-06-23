import { z } from "zod";

export const roomSchema = z.object({
  room: z.string().min(1),
});

export const roomMessageSchema = z.object({
  room: z.string().min(1),
  message: z.string().min(1),
});

export const typingSchema = z.object({
  room: z.string().min(1),
});
