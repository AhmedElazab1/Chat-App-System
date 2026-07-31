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
export const getRoomMessagesSchema = z.object({
    roomId: z.string().min(1),
    cursor: z.string().optional(),
    limit: z.number().min(1).max(100).default(30).optional(),
});
export const deleteMessageSchema = z.object({
    messageId: z.string().min(1),
});
export const editMessageSchema = z.object({
    messageId: z.string().min(1),
    content: z.string().min(1),
});
export const markRoomReceiptSchema = z.object({
    roomId: z.string().min(1),
});
//# sourceMappingURL=rooms.schema.js.map