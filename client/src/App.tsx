import { useState, useEffect } from "react";
import { connectSocket, getSocket } from "./socket";
import { Login } from "./components/Login";
import { Sidebar, type User, type Room } from "./components/Sidebar";
import { ChatWindow, type Message } from "./components/ChatWindow";

function App() {
  const [username, setUsername] = useState<string | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [privateChats, setPrivateChats] = useState<Room[]>([]);

  const [activeChat, setActiveChat] = useState<{
    id: string;
    isRoom: boolean;
    name: string;
  } | null>(null);
  const [messages, setMessages] = useState<Record<string, Message[]>>({});
  const [typingUsers, setTypingUsers] = useState<Record<string, string | null>>(
    {},
  );
  // { [roomId]: { readBy: userId[], deliveredBy: userId[] } }
  const [readReceipts, setReadReceipts] = useState<Record<string, { readBy: string[]; deliveredBy: string[] }>>({});

  useEffect(() => {
    if (!username) return;

    const socket = connectSocket(username);

    // Initial data fetch
    socket.emit("get-users", {}, (res: any) => setUsers(res.users || []));
    socket.emit("get-rooms", (res: any) => {
      if (res?.rooms) setRooms(res.rooms);
    });
    socket.emit("get-private-chats", (res: any) => {
      if (res?.chats) setPrivateChats(res.chats);
    });

    // Listeners
    socket.on("users-online", (onlineUsers: User[]) => {
      setUsers((prev) => {
        const updatedUsers = [...prev];

        onlineUsers.forEach((ou) => {
          const existingIndex = updatedUsers.findIndex((u) => u.id === ou.id);
          if (existingIndex >= 0) {
            updatedUsers[existingIndex] = {
              ...updatedUsers[existingIndex],
              isOnline: true,
            };
          } else {
            updatedUsers.push(ou);
          }
        });

        updatedUsers.forEach((u) => {
          if (!onlineUsers.find((ou) => ou.id === u.id)) {
            u.isOnline = false;
          }
        });

        return updatedUsers;
      });
    });

    socket.on("send-message", (data: any) => {
      const msg: Message = {
        id: data.id || Math.random().toString(),
        content: data.message,
        createdAt: data.createdAt || new Date().toISOString(),
        sender: { username: data.sender },
      };
      setMessages((prev) => ({
        ...prev,
        [data.roomId]: [...(prev[data.roomId] || []), msg],
      }));
    });

    socket.on("send-private-message", (data: any) => {
      const msg: Message = {
        id: data.id || Math.random().toString(),
        content: data.message,
        createdAt: data.createdAt || new Date().toISOString(),
        sender: { username: data.sender },
      };
      setMessages((prev) => ({
        ...prev,
        [data.chatId]: [...(prev[data.chatId] || []), msg],
      }));
    });

    socket.on("message-deleted", (data: any) => {
      const id = data.roomId || data.chatId;
      if (id) {
        setMessages((prev) => ({
          ...prev,
          [id]: (prev[id] || []).filter((m) => m.id !== data.messageId),
        }));
      }
    });

    socket.on("message-updated", (data: any) => {
      const id = data.roomId || data.chatId;
      if (id) {
        setMessages((prev) => ({
          ...prev,
          [id]: (prev[id] || []).map((m) =>
            m.id === data.messageId ? { ...m, content: data.content } : m,
          ),
        }));
      }
    });

    socket.on("message-read", (data: any) => {
      const id = data.roomId;
      if (id && data.userId) {
        setReadReceipts((prev) => ({
          ...prev,
          [id]: {
            readBy: [...new Set([...(prev[id]?.readBy || []), data.userId])],
            deliveredBy: [...new Set([...(prev[id]?.deliveredBy || []), data.userId])],
          },
        }));
      }
    });

    socket.on("message-delivered", (data: any) => {
      const id = data.roomId;
      if (id && data.userId) {
        setReadReceipts((prev) => ({
          ...prev,
          [id]: {
            readBy: prev[id]?.readBy || [],
            deliveredBy: [...new Set([...(prev[id]?.deliveredBy || []), data.userId])],
          },
        }));
      }
    });

    const handleTyping = (id: string, name: string) => {
      setTypingUsers((prev) => ({ ...prev, [id]: name }));
    };

    const handleStopTyping = (id: string) => {
      setTypingUsers((prev) => ({ ...prev, [id]: null }));
    };

    socket.on("typing", (data: any) =>
      handleTyping(data.roomId, data.sender),
    );
    socket.on("stop-typing", (data: any) => handleStopTyping(data.roomId));
    socket.on("private-typing", (data: any) =>
      handleTyping(data.chatId, data.sender),
    );
    socket.on("private-stop-typing", (data: any) =>
      handleStopTyping(data.chatId),
    );

    return () => {
      socket.off("get-users");
      socket.off("users-online");
      socket.off("get-rooms");
      socket.off("get-private-chats");
      socket.off("get-room-messages");
      socket.off("get-private-messages");
      socket.off("send-message");
      socket.off("send-private-message");
      socket.off("message-deleted");
      socket.off("message-updated");
      socket.off("message-read");
      socket.off("message-delivered");
      socket.off("typing");
      socket.off("stop-typing");
      socket.off("private-typing");
      socket.off("private-stop-typing");
    };
  }, [username]);

  const handleCreateRoom = (name: string) => {
    const socket = getSocket();
    if (socket) {
      socket.emit("create-room", { roomName: name }, (res: any) => {
        if (res?.success && res?.roomId) {
          socket.emit("get-rooms", (roomsRes: any) => {
            if (roomsRes?.rooms) setRooms(roomsRes.rooms);
          });
        }
      });
    }
  };

  const handleSelectChat = (id: string, isRoom: boolean) => {
    const socket = getSocket();
    if (!socket) return;

    if (isRoom) {
      const room =
        rooms.find((r) => r.id === id) || privateChats.find((r) => r.id === id);
      const name = room
        ? room.type === "PRIVATE" && room.otherUser
          ? room.otherUser.username
          : room.name
        : "Chat";

      if (rooms.find((r) => r.id === id)) {
        socket.emit("join-room", { roomId: id }, () => {});
        socket.emit("get-room-messages", { roomId: id }, (res: any) => {
          if (res?.messages) {
            setMessages((prev) => ({ ...prev, [id]: res.messages }));
          }
        });
      } else {
        socket.emit("get-private-messages", { chatId: id }, (res: any) => {
          if (res?.messages) {
            setMessages((prev) => ({ ...prev, [id]: res.messages }));
          }
        });
      }
      setActiveChat({ id, isRoom: true, name });
    } else {
      // It's a user, create or get private chat
      const user = users.find((u) => u.id === id);
      socket.emit("create-private-chat", { userId: id }, (res: any) => {
        if (res?.success && res?.chatId) {
          socket.emit("get-private-chats", (chatsRes: any) => {
            if (chatsRes?.chats) setPrivateChats(chatsRes.chats);
          });
          socket.emit(
            "get-private-messages",
            { chatId: res.chatId },
            (msgRes: any) => {
              if (msgRes?.messages) {
                setMessages((prev) => ({
                  ...prev,
                  [res.chatId]: msgRes.messages,
                }));
              }
            },
          );
          setActiveChat({
            id: res.chatId,
            isRoom: true,
            name: user?.username || "Private Chat",
          });
        }
      });
    }
  };

  const handleSendMessage = (content: string) => {
    if (!activeChat) return;
    const socket = getSocket();
    if (!socket) return;

    if (rooms.find((r) => r.id === activeChat.id)) {
      socket.emit(
        "send-message",
        { roomId: activeChat.id, message: content },
        (res: any) => {
          if (res?.success) {
            socket.emit(
              "get-room-messages",
              { roomId: activeChat.id },
              (msgRes: any) => {
                if (msgRes?.messages) {
                  setMessages((prev) => ({
                    ...prev,
                    [activeChat.id]: msgRes.messages,
                  }));
                }
              },
            );
          }
        },
      );
    } else {
      socket.emit(
        "send-private-message",
        { chatId: activeChat.id, message: content },
        (res: any) => {
          if (res?.success) {
            socket.emit(
              "get-private-messages",
              { chatId: activeChat.id },
              (msgRes: any) => {
                if (msgRes?.messages) {
                  setMessages((prev) => ({
                    ...prev,
                    [activeChat.id]: msgRes.messages,
                  }));
                }
              },
            );
          }
        },
      );
    }
  };

  const handleDeleteMessage = (messageId: string) => {
    const socket = getSocket();
    if (!socket) return;
    socket.emit("delete-message", { messageId }, (res: any) => {
      if (res?.success) {
        console.log("Message deleted successfully");
      }
    });
  };

  const handleEditMessage = (messageId: string, content: string) => {
    const socket = getSocket();
    if (!socket) return;
    socket.emit("edit-message", { messageId, content }, (res: any) => {
      if (res?.success) {
        console.log("Message edited successfully");
      }
    });
  };

  const handleLeaveRoom = () => {
    if (!activeChat || !activeChat.isRoom) return;
    const socket = getSocket();
    if (!socket) return;

    socket.emit("leave-room", { roomId: activeChat.id }, (res: any) => {
      if (res?.success) {
        setRooms((prev) => prev.filter((r) => r.id !== activeChat.id));
        setActiveChat(null);
      }
    });
  };

  const handleTyping = () => {
    const socket = getSocket();
    if (!activeChat || !socket) return;
    const isGroupRoom = !!rooms.find((r) => r.id === activeChat.id);
    if (isGroupRoom) {
      socket.emit("typing", { roomId: activeChat.id }, () => {});
    } else {
      socket.emit("private-typing", { chatId: activeChat.id }, () => {});
    }
  };

  const handleStopTyping = () => {
    const socket = getSocket();
    if (!activeChat || !socket) return;
    const isGroupRoom = !!rooms.find((r) => r.id === activeChat.id);
    if (isGroupRoom) {
      socket.emit("stop-typing", { roomId: activeChat.id }, () => {});
    } else {
      socket.emit("private-stop-typing", { chatId: activeChat.id }, () => {});
    }
  };

  if (!username) {
    return <Login onLogin={setUsername} />;
  }

  return (
    <div style={{ display: "flex", width: "100%", height: "100%" }}>
      <Sidebar
        users={users.filter((u) => u.username !== username)}
        rooms={rooms}
        privateChats={privateChats}
        currentChatId={activeChat?.id || null}
        onSelectChat={handleSelectChat}
        onCreateRoom={handleCreateRoom}
      />
      <ChatWindow
        chatId={activeChat?.id || null}
        chatName={activeChat?.name || ""}
        isRoom={activeChat ? !!rooms.find(r => r.id === activeChat.id) : false}
        messages={activeChat ? messages[activeChat.id] || [] : []}
        currentUsername={username}
        onSendMessage={handleSendMessage}
        onDeleteMessage={handleDeleteMessage}
        onEditMessage={handleEditMessage}
        onLeaveRoom={handleLeaveRoom}
        typingUser={activeChat ? typingUsers[activeChat.id] || null : null}
        onTyping={handleTyping}
        onStopTyping={handleStopTyping}
        readReceipt={activeChat ? readReceipts[activeChat.id] : undefined}
        currentUserId={users.find(u => u.username === username)?.id}
        isOtherUserOnline={
          (() => {
            if (!activeChat) return false;
            // For private chats, check the other user's online status
            const privateChat = privateChats.find(c => c.id === activeChat.id);
            if (privateChat?.otherUser) {
              return !!users.find(u => u.id === privateChat.otherUser!.id)?.isOnline;
            }
            // For group rooms, consider "online" if any other member is online
            return users.some(u => u.username !== username && u.isOnline);
          })()
        }
      />
    </div>
  );
}

export default App;
