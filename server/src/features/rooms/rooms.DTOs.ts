import type {
  Message,
  Prisma,
  RoomType,
} from "../../generated/prisma/client.js";

export interface RoomResponse {
  id: string;
  name: string;
  type: RoomType;
  lastMessage?: string | null;
  lastMessageSender?: string | null;
  lastMessageAt?: Date | null;
  unreadCount?: number;
}

export type RoomMessageResponse = Prisma.MessageGetPayload<{
  select: {
    id: true;
    content: true;
    createdAt: true;
    updatedAt: true;
    sender: {
      select: {
        username: true;
      };
    };
  };
}>;

export type callbackResponse = {
  success: boolean;
  message?: string;
  roomId?: string;
  roomName?: string;
  rooms?: RoomResponse[];
  messages?: RoomMessageResponse[];
  nextCursor?: string | null;
};
