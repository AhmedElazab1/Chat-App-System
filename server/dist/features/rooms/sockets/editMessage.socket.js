import { EDIT_MESSAGE, MESSAGE_UPDATED } from "../../../common/constants/constants.js";
import { callbackError } from "../../../common/errors/errors.js";
import { editMessageService } from "../services/rooms.service.js";
import { validateEvent } from "../../../common/validation/eventValidation.js";
import { editMessageSchema } from "../rooms.schema.js";
export function editMessage(socket, io) {
    socket.on(EDIT_MESSAGE, async (data, callback) => {
        const result = validateEvent(editMessageSchema, data);
        if (!result.success) {
            return callbackError(callback, "Invalid input");
        }
        try {
            const updatedMessage = await editMessageService(result.data.messageId, socket.data.userId, result.data.content);
            if (updatedMessage.roomId) {
                io.to(updatedMessage.roomId).emit(MESSAGE_UPDATED, {
                    messageId: updatedMessage.id,
                    roomId: updatedMessage.roomId,
                    content: updatedMessage.content,
                    updatedAt: updatedMessage.updatedAt,
                });
            }
            callback({
                success: true,
                message: "Message updated successfully",
            });
        }
        catch (error) {
            callbackError(callback, error.message || "Failed to edit message");
        }
    });
}
//# sourceMappingURL=editMessage.socket.js.map