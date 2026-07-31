import { validateEvent } from "../../../common/validation/eventValidation.js";
import { createRoomSchema } from "../rooms.schema.js";
import { CREATE_ROOM } from "../../../common/constants/constants.js";
import { callbackError } from "../../../common/errors/errors.js";
import { createRoomService } from "../services/rooms.service.js";
export function createRoom(socket) {
    socket.on(CREATE_ROOM, async (data, callback) => {
        const result = validateEvent(createRoomSchema, data);
        if (!result.success) {
            return callbackError(callback, "Invalid room name");
        }
        try {
            const room = await createRoomService(result.data.roomName, socket.data.userId);
            socket.join(room.id);
            callback({
                success: true,
                message: "Room created",
                roomId: room.id,
                roomName: room.name,
            });
        }
        catch (error) {
            callbackError(callback, "Room already exists");
        }
    });
}
//# sourceMappingURL=createRoom.socket.js.map