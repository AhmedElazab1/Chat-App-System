import { validateEvent } from "../../../common/validation/eventValidation.js";
import { createPrivateChatSchema } from "../chats.schema.js";
import { CREATE_PRIVATE_CHAT } from "../../../common/constants/constants.js";
import { callbackError } from "../../../common/errors/errors.js";
import { createPrivateChatService } from "../services/chats.service.js";
export function createPrivateChat(socket) {
    socket.on(CREATE_PRIVATE_CHAT, async (data, callback) => {
        const result = validateEvent(createPrivateChatSchema, data);
        if (!result.success) {
            return callbackError(callback, "Invalid user ID");
        }
        try {
            const room = await createPrivateChatService(socket.data.userId, result.data.userId);
            socket.join(room.id);
            callback({
                success: true,
                message: "Private chat created",
                chatId: room.id,
            });
        }
        catch (error) {
            callbackError(callback, "Failed to create private chat");
        }
    });
}
//# sourceMappingURL=createPrivateChat.socket.js.map