import { GET_PRIVATE_CHATS } from "../../../common/constants/constants.js";
import { callbackError } from "../../../common/errors/errors.js";
import { getPrivateChatsService } from "../services/chats.service.js";
export function getPrivateChats(socket) {
    socket.on(GET_PRIVATE_CHATS, async (callback) => {
        try {
            const chats = await getPrivateChatsService(socket.data.userId);
            callback({
                success: true,
                message: "Private chats fetched",
                chats,
            });
        }
        catch (error) {
            callbackError(callback, "Failed to fetch private chats");
        }
    });
}
//# sourceMappingURL=getPrivateChats.socket.js.map