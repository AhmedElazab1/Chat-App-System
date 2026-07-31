import { getOnlineUsersService } from "./services/users.service.js";
import { USERS_ONLINE } from "../../common/constants/constants.js";
export async function emitOnlineUsers(io) {
    const users = await getOnlineUsersService();
    io.emit(USERS_ONLINE, users);
}
//# sourceMappingURL=emitOnlineUsers.js.map