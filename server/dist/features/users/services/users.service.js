import { prisma } from "../../../config/prisma.js";
export async function setUserOnlineService(userId, socketId) {
    await prisma.user.update({
        where: { id: userId },
        data: { isOnline: true, socketId },
    });
}
export async function setUserOfflineService(userId) {
    await prisma.user.update({
        where: { id: userId },
        data: { isOnline: false, socketId: null },
    });
}
export async function getUsersService() {
    return await prisma.user.findMany({
        select: {
            id: true,
            username: true,
            isOnline: true,
        },
    });
}
export async function getOnlineUsersService() {
    return await prisma.user.findMany({
        where: { isOnline: true },
        select: {
            id: true,
            username: true,
            isOnline: true,
        },
    });
}
//# sourceMappingURL=users.service.js.map