# 💬 ChatSync — Real-Time Chat Application

A full-stack, real-time chat application built with a modern TypeScript stack. ChatSync supports both **public group rooms** and **private one-on-one messaging**, with live presence indicators, typing notifications, message editing, and more.

> **Note:** The backend is fully hand-written. The frontend UI was built with the assistance of AI tooling.

---

## ✨ Features

- **Real-time messaging** via WebSockets (Socket.IO)
- **Group Rooms** — Create or join any group by name
- **Private Direct Messages** — Start a 1-on-1 conversation with any online user
- **Online Presence** — Live green/grey dot indicator shows who is currently online
- **Typing Indicators** — See when someone is typing in real-time
- **Message Actions** — Edit or delete your own messages (reflected live for all participants)
- **Leave Room** — Voluntarily leave any group chat
- **Unread Count** — Badge showing number of unread messages per room
- **Read Receipts** — Server-side tracking of message delivery and read status
- **Persistent History** — Messages are stored in PostgreSQL and paginated on load
- **Auto-reconnect** — Sidebar updates automatically when new users join

---

## 🏗️ Architecture

```
Chat App System/
├── client/          # React + TypeScript + Vite frontend
│   └── src/
│       ├── components/
│       │   ├── ChatWindow.tsx    # Message area with edit/delete UI
│       │   └── Sidebar.tsx       # Users, groups, private chat list
│       └── App.tsx               # Socket wiring, state management
│
└── server/          # Node.js + Socket.IO + Express backend
    └── src/
        ├── features/
        │   ├── auth/             # Username-based socket authentication
        │   ├── rooms/            # Group chat: create, join, leave, message
        │   ├── chats/            # Private chat: create, message, typing
        │   └── users/            # Online presence tracking
        ├── common/               # Shared constants, validation, errors
        └── config/               # Prisma DB client, env config
```

### Communication Pattern
All client-server interactions use **Socket.IO with RPC-style callbacks** (not polling):
```ts
socket.emit("send-message", { roomId, message }, (response) => { ... });
```

---

## 🛠️ Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | React 18, TypeScript, Vite          |
| Backend    | Node.js, Express, TypeScript        |
| Realtime   | Socket.IO (WebSockets)              |
| Database   | PostgreSQL + Prisma ORM             |
| Validation | Zod                                 |

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL database

### 1. Clone the repository
```bash
git clone https://github.com/AhmedElazab1/Chat-App-System.git
cd Chat-App-System
```

### 2. Setup the Server
```bash
cd server
npm install
```

Create a `.env` file in the `server/` directory:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/chatsync"
CLIENT_URL="http://localhost:5173"
PORT=4000
```

Run Prisma migrations and start the server:
```bash
npx prisma migrate dev
npm run dev
```

### 3. Setup the Client
```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

---

## 📡 Socket Event Reference

| Event | Direction | Description |
|---|---|---|
| `create-room` | Client → Server | Create or join a group by name |
| `join-room` | Client → Server | Join a group socket room |
| `leave-room` | Client → Server | Leave a group |
| `send-message` | Bidirectional | Send / receive a group message |
| `send-private-message` | Bidirectional | Send / receive a private message |
| `delete-message` | Client → Server | Delete a message |
| `message-deleted` | Server → Client | Broadcast: message was deleted |
| `edit-message` | Client → Server | Edit a message |
| `message-updated` | Server → Client | Broadcast: message was updated |
| `typing` / `stop-typing` | Bidirectional | Group typing indicator |
| `private-typing` / `private-stop-typing` | Bidirectional | Private typing indicator |
| `users-online` | Server → Client | Broadcast: updated online user list |

---

## 📄 License

MIT
