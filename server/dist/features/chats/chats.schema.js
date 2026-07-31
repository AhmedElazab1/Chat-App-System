import { z } from "zod";
export const createPrivateChatSchema = z.object({
    userId: z.string().min(1, "User ID is required"),
});
export const privateChatSchema = z.object({
    chatId: z.string().min(1, "Chat ID is required"),
});
export const privateChatMessageSchema = z.object({
    chatId: z.string().min(1, "Chat ID is required"),
    message: z.string().min(1, "Message cannot be empty"),
});
export const getPrivateMessagesSchema = z.object({
    chatId: z.string().min(1, "Chat ID is required"),
    cursor: z.string().optional(),
    limit: z.number().min(1).max(100).default(30).optional(),
});
//# sourceMappingURL=chats.schema.js.map