import { getUsersService } from "../services/users.service.js";
import { callbackError } from "../../../common/errors/errors.js";
import { GET_USERS } from "../../../common/constants/constants.js";
import { validateEvent } from "../../../common/validation/eventValidation.js";
import { emptySchema } from "../users.schema.js";
export function getUsers(socket) {
    socket.on(GET_USERS, async (data, callback) => {
        const result = validateEvent(emptySchema, data);
        if (!result.success) {
            return callbackError(callback, "Invalid payload");
        }
        try {
            const users = await getUsersService();
            callback({
                success: true,
                message: "Users fetched successfully",
                users,
            });
        }
        catch (error) {
            callbackError(callback, "Failed to fetch users");
        }
    });
}
//# sourceMappingURL=getUsers.socket.js.map