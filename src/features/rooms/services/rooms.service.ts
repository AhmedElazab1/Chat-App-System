import { prisma } from "../../../config/prisma.js";
import { Room, RoomType, Prisma } from "../../../generated/prisma/client.js";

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
