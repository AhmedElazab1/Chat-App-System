import { z } from "zod";
import { messageSchema } from "./chats.schema.js";

export type TMessage = z.infer<typeof messageSchema>;
