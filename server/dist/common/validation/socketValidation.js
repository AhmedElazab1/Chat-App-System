export const socketValidation = (schema) => {
    return (socket, next) => {
        const result = schema.safeParse(socket.handshake.auth);
        if (!result.success) {
            const err = new Error("Validation error");
            err.data = result.error.flatten();
            return next(err);
        }
        socket.data = {
            ...socket.data,
            ...result.data,
        };
        next();
    };
};
//# sourceMappingURL=socketValidation.js.map