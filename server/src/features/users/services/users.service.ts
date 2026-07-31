import { prisma } from "../../../config/prisma.js";
import type { UserResponse } from "../users.DTOs.js";

export async function setUserOnlineService(
  userId: string,
  socketId: string,
): Promise<void> {
  await prisma.user.update({
    where: { id: userId },
    data: { isOnline: true, socketId },
  });
}

export async function setUserOfflineService(userId: string): Promise<void> {
  await prisma.user.update({
    where: { id: userId },
    data: { isOnline: false, socketId: null },
  });
}

export async function getUsersService(): Promise<UserResponse[]> {
  return await prisma.user.findMany({
    select: {
      id: true,
      username: true,
      isOnline: true,
    },
  });
}

export async function getOnlineUsersService(): Promise<UserResponse[]> {
  return await prisma.user.findMany({
    where: { isOnline: true },
    select: {
      id: true,
      username: true,
      isOnline: true,
    },
  });
}
