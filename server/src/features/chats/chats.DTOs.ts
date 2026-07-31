import { z } from "zod";
import { privateChatMessageSchema } from "./chats.schema.js";

export type TMessage = z.infer<typeof privateChatMessageSchema>;
