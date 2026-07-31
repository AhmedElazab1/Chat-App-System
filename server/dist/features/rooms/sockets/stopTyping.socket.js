import { validateEvent } from "../../../common/validation/eventValidation.js";
import { roomSchema } from "../rooms.schema.js";
import { STOP_TYPING } from "../../../common/constants/constants.js";
import { callbackError } from "../../../common/errors/errors.js";
import { findRoomAndMemberOrThrowService } from "../services/rooms.service.js";
export async function stopTyping(socket, io) {
    socket.on(STOP_TYPING, async (data, callback) => {
        const result = validateEvent(roomSchema, data);
        if (!result.success) {
            return callbackError(callback, "Invalid typing");
        }
        try {
            const { roomId } = result.data;
            const sender = socket.data.username;
            await findRoomAndMemberOrThrowService(roomId, socket.data.userId);
            io.to(roomId).emit(STOP_TYPING, {
                sender,
            });
        }
        catch (error) {
            callbackError(callback, "Failed to stop typing");
        }
    });
}
//# sourceMappingURL=stopTyping.socket.js.map