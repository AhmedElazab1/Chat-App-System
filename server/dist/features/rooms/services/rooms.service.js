import { prisma } from "../../../config/prisma.js";
import { RoomType, } from "../../../generated/prisma/client.js";
export async function findRoomAndMemberOrThrowService(id, userId, tx) {
    const db = tx || prisma;
    const room = await db.room.findUnique({
        where: {
            id,
        },
    });
    if (!room) {
        throw new Error("Room not found");
    }
    const member = await db.roomMember.findUnique({
        where: {
            userId_roomId: {
                userId,
                roomId: room.id,
            },
        },
    });
    if (!member) {
        throw new Error("You are not a member of this room");
    }
    return room;
}
export async function createRoomService(name, userId) {
    return prisma.$transaction(async (tx) => {
        const room = await tx.room.create({
            data: {
                name,
                type: RoomType.GROUP,
            },
        });
        await tx.roomMember.create({
            data: {
                roomId: room.id,
                userId,
            },
        });
        return room;
    });
}
export async function leaveRoomService(roomId, userId) {
    return prisma.$transaction(async (tx) => {
        await findRoomAndMemberOrThrowService(roomId, userId, tx);
        await tx.roomMember.delete({
            where: {
                userId_roomId: {
                    userId,
                    roomId,
                },
            },
        });
        const roomMembers = await tx.roomMember.count({
            where: {
                roomId,
            },
        });
        if (roomMembers === 0) {
            await tx.room.delete({
                where: {
                    id: roomId,
                },
            });
        }
        return roomId;
    });
}
export async function sendMessageService(roomId, userId, message) {
    const room = await findRoomAndMemberOrThrowService(roomId, userId);
    return prisma.message.create({
        data: {
            roomId: room.id,
            senderId: userId,
            content: message,
        },
    });
}
export async function getRoomsService(userId) {
    const rooms = await prisma.room.findMany({
        where: {
            type: RoomType.GROUP,
            roomMembers: {
                some: {
                    userId,
                },
            },
        },
        select: {
            id: true,
            name: true,
            type: true,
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
            roomMembers: {
                where: {
                    userId,
                },
                select: {
                    lastReadAt: true,
                },
            },
        },
    });
    const response = await Promise.all(rooms.map(async (room) => {
        const lastReadAt = room.roomMembers[0]?.lastReadAt || new Date(0);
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
            lastMessage: lastMsg?.content || null,
            lastMessageSender: lastMsg?.sender?.username || null,
            lastMessageAt: lastMsg?.createdAt || null,
            unreadCount,
        };
    }));
    return response;
}
export async function getRoomMessagesService(roomId, userId, cursor, limit = 30) {
    await findRoomAndMemberOrThrowService(roomId, userId);
    const take = limit + 1;
    const messages = await prisma.message.findMany({
        where: {
            roomId,
        },
        take,
        skip: cursor ? 1 : 0,
        cursor: cursor ? { id: cursor } : undefined,
        select: {
            id: true,
            content: true,
            createdAt: true,
            updatedAt: true,
            sender: {
                select: {
                    username: true,
                },
            },
        },
        orderBy: {
            createdAt: "desc",
        },
    });
    let nextCursor = null;
    if (messages.length === take) {
        const nextItem = messages.pop();
        nextCursor = nextItem.id;
    }
    messages.reverse();
    return { messages, nextCursor };
}
export async function deleteMessageService(messageId, userId) {
    const message = await prisma.message.findUnique({
        where: { id: messageId },
    });
    if (!message) {
        throw new Error("Message not found");
    }
    if (message.senderId !== userId) {
        throw new Error("You are not authorized to delete this message");
    }
    await prisma.message.delete({
        where: { id: messageId },
    });
    return message;
}
export async function editMessageService(messageId, userId, content) {
    const message = await prisma.message.findUnique({
        where: { id: messageId },
    });
    if (!message) {
        throw new Error("Message not found");
    }
    if (message.senderId !== userId) {
        throw new Error("You are not authorized to edit this message");
    }
    const updatedMessage = await prisma.message.update({
        where: { id: messageId },
        data: { content },
    });
    return updatedMessage;
}
export async function updateReceiptService(roomId, userId, type) {
    const room = await findRoomAndMemberOrThrowService(roomId, userId);
    const data = type === "READ"
        ? { lastReadAt: new Date(), lastDeliveredAt: new Date() }
        : { lastDeliveredAt: new Date() };
    await prisma.roomMember.update({
        where: {
            userId_roomId: {
                userId,
                roomId,
            },
        },
        data,
    });
    return room;
}
//# sourceMappingURL=rooms.service.js.map