import { setUserOfflineService, getOnlineUsersService, } from "../services/users.service.js";
import { USERS_ONLINE } from "../../../common/constants/constants.js";
export function disconnect(socket, io) {
    socket.on("disconnect", async () => {
        try {
            if (socket.data.userId) {
                await setUserOfflineService(socket.data.userId);
                const users = await getOnlineUsersService();
                io.emit(USERS_ONLINE, users);
            }
        }
        catch (error) {
            console.error("Error during disconnect:", error);
        }
    });
}
//# sourceMappingURL=disconnect.socket.js.map