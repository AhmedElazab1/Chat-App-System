import type { Socket, ExtendedError, SocketData } from "socket.io";
import type { ZodSchema } from "zod";

export const socketValidation = <T>(schema: ZodSchema<T>) => {
  return (socket: Socket, next: (err?: ExtendedError) => void) => {
    const result = schema.safeParse(socket.handshake.auth);

    if (!result.success) {
      const err: ExtendedError = new Error("Validation error");
      err.data = result.error.flatten();
      return next(err);
    }

    socket.data = {
      ...socket.data,
      ...(result.data as Partial<SocketData>),
    };

    next();
  };
};
