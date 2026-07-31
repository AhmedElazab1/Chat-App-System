import { MARK_AS_DELIVERED, MESSAGE_DELIVERED, MARK_AS_READ, MESSAGE_READ } from "../../../common/constants/constants.js";
import { callbackError } from "../../../common/errors/errors.js";
import { updateReceiptService } from "../services/rooms.service.js";
import { validateEvent } from "../../../common/validation/eventValidation.js";
import { markRoomReceiptSchema } from "../rooms.schema.js";
export function markAsDelivered(socket, io) {
    socket.on(MARK_AS_DELIVERED, async (data, callback) => {
        const result = validateEvent(markRoomReceiptSchema, data);
        if (!result.success) {
            if (callback)
                return callbackError(callback, "Invalid input");
            return;
        }
        try {
            await updateReceiptService(result.data.roomId, socket.data.userId, "DELIVERED");
            io.to(result.data.roomId).emit(MESSAGE_DELIVERED, {
                roomId: result.data.roomId,
                userId: socket.data.userId,
                timestamp: new Date()
            });
            if (callback) {
                callback({
                    success: true,
                    message: "Delivered receipt updated",
                });
            }
        }
        catch (error) {
            if (callback)
                callbackError(callback, error.message || "Failed to update receipt");
        }
    });
}
export function markAsRead(socket, io) {
    socket.on(MARK_AS_READ, async (data, callback) => {
        const result = validateEvent(markRoomReceiptSchema, data);
        if (!result.success) {
            if (callback)
                return callbackError(callback, "Invalid input");
            return;
        }
        try {
            await updateReceiptService(result.data.roomId, socket.data.userId, "READ");
            io.to(result.data.roomId).emit(MESSAGE_READ, {
                roomId: result.data.roomId,
                userId: socket.data.userId,
                timestamp: new Date()
            });
            if (callback) {
                callback({
                    success: true,
                    message: "Read receipt updated",
                });
            }
        }
        catch (error) {
            if (callback)
                callbackError(callback, error.message || "Failed to update receipt");
        }
    });
}
//# sourceMappingURL=receipts.socket.js.map