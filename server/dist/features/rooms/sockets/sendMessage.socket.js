import { validateEvent } from "../../../common/validation/eventValidation.js";
import { roomMessageSchema } from "../rooms.schema.js";
import { SEND_MESSAGE } from "../../../common/constants/constants.js";
import { callbackError } from "../../../common/errors/errors.js";
import { sendMessageService } from "../services/rooms.service.js";
export function sendMessage(socket, io) {
    socket.on(SEND_MESSAGE, async (data, callback) => {
        const result = validateEvent(roomMessageSchema, data);
        if (!result.success) {
            return callbackError(callback, "Invalid message");
        }
        try {
            const { roomId, message } = result.data;
            const sender = socket.data.username;
            const createdMessage = await sendMessageService(roomId, socket.data.userId, message);
            io.to(roomId).emit(SEND_MESSAGE, {
                roomId,
                message,
                sender,
                id: createdMessage.id,
                createdAt: createdMessage.createdAt,
            });
            callback({
                success: true,
                message: "Message sent successfully",
            });
        }
        catch (error) {
            callbackError(callback, "Failed to send message");
        }
    });
}
//# sourceMappingURL=sendMessage.socket.js.map