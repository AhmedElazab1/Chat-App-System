import { prisma } from "../../../config/prisma.js";
import { RoomType } from "../../../generated/prisma/client.js";
export async function createPrivateChatService(currentUserId, targetUserId) {
    if (currentUserId === targetUserId) {
        throw new Error("Cannot create a private chat with yourself");
    }
    const ids = [currentUserId, targetUserId].sort();
    const roomName = `private_${ids[0]}_${ids[1]}`;
    let room = await prisma.room.findUnique({
        where: { name: roomName },
    });
    if (!room) {
        room = await prisma.room.create({
            data: {
                name: roomName,
                type: RoomType.PRIVATE,
                roomMembers: {
                    create: [{ userId: currentUserId }, { userId: targetUserId }],
                },
            },
        });
    }
    return room;
}
export async function getPrivateChatsService(userId) {
    const rooms = await prisma.room.findMany({
        where: {
            type: RoomType.PRIVATE,
            roomMembers: {
                some: { userId },
            },
        },
        include: {
            roomMembers: {
                include: {
                    user: {
                        select: {
                            id: true,
                            username: true,
                            isOnline: true,
                        },
                    },
                },
            },
            messages: {
                take: 1,
                orderBy: {
                    createdAt: "desc",
                },
                select: {
                    content: true,
                    createdAt: true,
                    sender: {
                        select: {
                            username: true,
                        },
                    },
                },
            },
        },
        orderBy: {
            createdAt: "desc",
        },
    });
    const response = await Promise.all(rooms.map(async (room) => {
        const myMember = room.roomMembers.find((m) => m.userId === userId);
        const otherMember = room.roomMembers.find((m) => m.userId !== userId);
        const lastReadAt = myMember?.lastReadAt || new Date(0);
        const unreadCount = await prisma.message.count({
            where: {
                roomId: room.id,
                createdAt: { gt: lastReadAt },
                senderId: { not: userId },
            },
        });
        const lastMsg = room.messages[0];
        return {
            id: room.id,
            name: room.name,
            type: room.type,
            createdAt: room.createdAt,
            otherUser: otherMember?.user || null,
            lastMessage: lastMsg?.content || null,
            lastMessageSender: lastMsg?.sender?.username || null,
            lastMessageAt: lastMsg?.createdAt || null,
            unreadCount,
        };
    }));
    return response;
}
//# sourceMappingURL=chats.service.js.map