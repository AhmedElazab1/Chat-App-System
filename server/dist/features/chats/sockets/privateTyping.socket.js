import { validateEvent } from "../../../common/validation/eventValidation.js";
import { privateChatSchema } from "../chats.schema.js";
import { PRIVATE_TYPING } from "../../../common/constants/constants.js";
import { callbackError } from "../../../common/errors/errors.js";
import { findRoomAndMemberOrThrowService } from "../../rooms/services/rooms.service.js";
export function privateTyping(socket, io) {
    socket.on(PRIVATE_TYPING, async (data, callback) => {
        const result = validateEvent(privateChatSchema, data);
        if (!result.success) {
            return callbackError(callback, "Invalid chat ID");
        }
        try {
            const { chatId } = result.data;
            const sender = socket.data.username;
            await findRoomAndMemberOrThrowService(chatId, socket.data.userId);
            io.to(chatId).emit(PRIVATE_TYPING, {
                chatId,
                sender,
                isTyping: true,
            });
            callback({
                success: true,
                message: "Typing",
            });
        }
        catch (error) {
            callbackError(callback, "Failed to send typing status");
        }
    });
}
//# sourceMappingURL=privateTyping.socket.js.map