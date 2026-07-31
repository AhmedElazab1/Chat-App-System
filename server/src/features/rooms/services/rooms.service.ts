import { prisma } from "../../../config/prisma.js";
import {
  Room,
  RoomType,
  Prisma,
  Message,
} from "../../../generated/prisma/client.js";
import type { RoomMessageResponse, RoomResponse } from "../rooms.DTOs.js";

export async function findRoomAndMemberOrThrowService(
  id: string,
  userId: string,
  tx?: Prisma.TransactionClient,
): Promise<Room> {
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

export async function createRoomService(
  name: string,
  userId: string,
): Promise<Room> {
  return prisma.$transaction(async (tx) => {
    let room = await tx.room.findUnique({
      where: { name },
    });

    if (!room) {
      room = await tx.room.create({
        data: {
          name,
          type: RoomType.GROUP,
        },
      });
    }

    const member = await tx.roomMember.findUnique({
      where: {
        userId_roomId: {
          userId,
          roomId: room.id,
        },
      },
    });

    if (!member) {
      await tx.roomMember.create({
        data: {
          roomId: room.id,
          userId,
        },
      });
    }

    return room;
  });
}

export async function joinRoomService(roomId: string, userId: string): Promise<Room> {
  const room = await prisma.room.findUnique({
    where: { id: roomId },
  });

  if (!room) {
    throw new Error("Room not found");
  }

  const member = await prisma.roomMember.findUnique({
    where: {
      userId_roomId: {
        userId,
        roomId,
      },
    },
  });

  if (!member) {
    await prisma.roomMember.create({
      data: {
        roomId,
        userId,
      },
    });
  }

  return room;
}

export async function leaveRoomService(
  roomId: string,
  userId: string,
): Promise<string> {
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

export async function sendMessageService(
  roomId: string,
  userId: string,
  message: string,
) {
  const room = await findRoomAndMemberOrThrowService(roomId, userId);

  return prisma.message.create({
    data: {
      roomId: room.id,
      senderId: userId,
      content: message,
    },
  });
}

export async function getRoomsService(userId: string): Promise<RoomResponse[]> {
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

  const response: RoomResponse[] = await Promise.all(
    rooms.map(async (room) => {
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
    }),
  );

  return response;
}

export async function getRoomMessagesService(
  roomId: string,
  userId: string,
  cursor?: string,
  limit: number = 30,
): Promise<{ messages: RoomMessageResponse[]; nextCursor: string | null }> {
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

  let nextCursor: string | null = null;
  if (messages.length === take) {
    const nextItem = messages.pop();
    nextCursor = nextItem!.id;
  }

  messages.reverse();

  return { messages, nextCursor };
}

export async function deleteMessageService(messageId: string, userId: string) {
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

export async function editMessageService(
  messageId: string,
  userId: string,
  content: string,
) {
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

export async function updateReceiptService(
  roomId: string,
  userId: string,
  type: "READ" | "DELIVERED"
) {
  const room = await findRoomAndMemberOrThrowService(roomId, userId);

  const data = type === "READ" 
    ? { lastReadAt: new Date(), lastDeliveredAt: new Date() } // Reading implies delivered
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
