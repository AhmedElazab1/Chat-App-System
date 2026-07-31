import { validateEvent } from "../../../common/validation/eventValidation.js";
import { getPrivateMessagesSchema } from "../chats.schema.js";
import { GET_PRIVATE_MESSAGES, MESSAGE_READ } from "../../../common/constants/constants.js";
import { callbackError } from "../../../common/errors/errors.js";
import { getRoomMessagesService, updateReceiptService } from "../../rooms/services/rooms.service.js";
export function getPrivateMessages(socket, io) {
    socket.on(GET_PRIVATE_MESSAGES, async (data, callback) => {
        const result = validateEvent(getPrivateMessagesSchema, data);
        if (!result.success) {
            return callbackError(callback, "Invalid input");
        }
        try {
            const { messages, nextCursor } = await getRoomMessagesService(result.data.chatId, socket.data.userId, result.data.cursor, result.data.limit);
            await updateReceiptService(result.data.chatId, socket.data.userId, "READ");
            io.to(result.data.chatId).emit(MESSAGE_READ, {
                roomId: result.data.chatId,
                userId: socket.data.userId,
                timestamp: new Date()
            });
            callback({
                success: true,
                message: "Messages fetched",
                messages,
                nextCursor,
            });
        }
        catch (error) {
            callbackError(callback, "Failed to fetch messages");
        }
    });
}
//# sourceMappingURL=getPrivateMessages.socket.js.map