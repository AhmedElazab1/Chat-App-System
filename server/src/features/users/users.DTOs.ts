import type { User } from "../../generated/prisma/client.js";

export type UserResponse = Pick<User, "id" | "username" | "isOnline">;
