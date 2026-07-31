import express from "express";
import cors from "cors";
import { createServer } from "http";
import env from "./config/env.js";
import { Server } from "socket.io";
import { chatSocket } from "./features/chats/sockets/index.js";
import { roomSocket } from "./features/rooms/sockets/index.js";
import { userSocket } from "./features/users/sockets/index.js";
import { authSocket } from "./features/auth/auth.socket.js";
import { socketValidation } from "./common/validation/socketValidation.js";
import { authSchema } from "./features/auth/auth.schema.js";
import { testPostgresConnection } from "./config/prisma.js";
const PORT = env.PORT;
testPostgresConnection();
const app = express();
app.use(cors());
const server = createServer(app);
const io = new Server(server, {
    cors: {
        origin: env.CLIENT_URL,
        methods: ["GET", "POST"],
    },
});
io.use(socketValidation(authSchema));
io.use((socket, next) => authSocket(socket, io, next));
io.on("connection", (socket) => {
    console.log(`A user connected: ${socket.id}`);
    userSocket(io, socket);
    chatSocket(io, socket);
    roomSocket(io, socket);
});
server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
//# sourceMappingURL=server.js.map