import { GET_ROOMS } from "../../../common/constants/constants.js";
import { callbackError } from "../../../common/errors/errors.js";
import { getRoomsService } from "../services/rooms.service.js";
export function getRooms(socket) {
    socket.on(GET_ROOMS, async (callback) => {
        try {
            const rooms = await getRoomsService(socket.data.userId);
            callback({
                success: true,
                message: "Rooms fetched",
                rooms,
            });
        }
        catch (error) {
            callbackError(callback, "Failed to fetch rooms");
        }
    });
}
//# sourceMappingURL=getRooms.socket.js.map