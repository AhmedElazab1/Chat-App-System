import { DELETE_MESSAGE, MESSAGE_DELETED } from "../../../common/constants/constants.js";
import { callbackError } from "../../../common/errors/errors.js";
import { deleteMessageService } from "../services/rooms.service.js";
import { validateEvent } from "../../../common/validation/eventValidation.js";
import { deleteMessageSchema } from "../rooms.schema.js";
export function deleteMessage(socket, io) {
    socket.on(DELETE_MESSAGE, async (data, callback) => {
        const result = validateEvent(deleteMessageSchema, data);
        if (!result.success) {
            return callbackError(callback, "Invalid input");
        }
        try {
            const deletedMessage = await deleteMessageService(result.data.messageId, socket.data.userId);
            if (deletedMessage.roomId) {
                io.to(deletedMessage.roomId).emit(MESSAGE_DELETED, {
                    messageId: deletedMessage.id,
                    roomId: deletedMessage.roomId,
                });
            }
            callback({
                success: true,
                message: "Message deleted successfully",
            });
        }
        catch (error) {
            callbackError(callback, error.message || "Failed to delete message");
        }
    });
}
//# sourceMappingURL=deleteMessage.socket.js.map