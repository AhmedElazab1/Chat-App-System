import { prisma } from "../../config/prisma.js";
import type { User } from "../../generated/prisma/client";

export const findOrCreateUser = async (username: string): Promise<User> => {
  return prisma.user.upsert({
    where: {
      username,
    },
    update: {},
    create: {
      username,
    },
  });
};
