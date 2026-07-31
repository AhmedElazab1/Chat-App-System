import { getUsers } from "./getUsers.socket.js";
import { disconnect } from "./disconnect.socket.js";
export async function userSocket(io, socket) {
    getUsers(socket);
    disconnect(socket, io);
}
//# sourceMappingURL=index.js.map