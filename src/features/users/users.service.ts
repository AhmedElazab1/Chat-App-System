import { onlineUsers } from "./users.state.js";
import { prisma } from "../../config/prisma.js";

export function disconnectUser(userId: string) {
  onlineUsers.delete(userId);
}

export async function getOnlineUsers(): Promise<string[]> {
  const userIds = Array.from(onlineUsers.keys());

  const users = await prisma.user.findMany({
    where: { id: { in: userIds } },
    select: { username: true },
  });

  return users.map((u) => u.username);
}
