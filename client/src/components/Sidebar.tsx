import React from "react";

export interface User {
  id: string;
  username: string;
  isOnline: boolean;
}

export interface Room {
  id: string;
  name: string;
  type: "PRIVATE" | "GROUP";
  unreadCount?: number;
  otherUser?: User;
}

interface SidebarProps {
  users: User[];
  rooms: Room[];
  privateChats: Room[];
  currentChatId: string | null;
  onSelectChat: (id: string, isRoom: boolean) => void;
  onCreateRoom: (name: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  users,
  rooms,
  privateChats,
  currentChatId,
  onSelectChat,
  onCreateRoom,
}) => {
  const [newRoomName, setNewRoomName] = React.useState("");

  const handleCreateRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (newRoomName.trim()) {
      onCreateRoom(newRoomName.trim());
      setNewRoomName("");
    }
  };

  return (
    <div
      className="glass-panel"
      style={{
        width: "300px",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        borderTopLeftRadius: "0",
        borderBottomLeftRadius: "0",
        borderTopRightRadius: "16px",
        borderBottomRightRadius: "16px",
        borderLeft: "none",
        overflow: "hidden",
      }}
    >
      <div style={{ padding: "20px", borderBottom: "1px solid var(--panel-border)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{
            width: "36px", height: "36px", borderRadius: "10px",
            background: "linear-gradient(135deg, var(--primary-color), var(--secondary-color))",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "18px", flexShrink: 0
          }}>
            💬
          </div>
          <div>
            <h2 style={{ fontSize: "1.2rem", color: "var(--text-primary)", margin: 0, fontWeight: 700, letterSpacing: "-0.3px" }}>ChatSync</h2>
            <span style={{ fontSize: "0.7rem", color: "var(--text-secondary)" }}>Real-Time Messaging</span>
          </div>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "20px" }}>
        <div style={{ marginBottom: "30px" }}>
          <h3 style={{ fontSize: "0.9rem", color: "var(--text-secondary)", textTransform: "uppercase", marginBottom: "10px" }}>
            Groups
          </h3>
          <ul style={{ listStyle: "none", padding: 0 }}>
            {rooms.map((room) => (
              <li
                key={room.id}
                onClick={() => onSelectChat(room.id, true)}
                style={{
                  padding: "10px 12px",
                  cursor: "pointer",
                  borderRadius: "8px",
                  background: currentChatId === room.id ? "rgba(255,255,255,0.1)" : "transparent",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  transition: "background 0.2s",
                  marginBottom: "4px"
                }}
              >
                <span># {room.name}</span>
                {room.unreadCount ? (
                  <span style={{ background: "var(--primary-color)", color: "white", fontSize: "0.75rem", padding: "2px 6px", borderRadius: "10px" }}>
                    {room.unreadCount}
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
          <form onSubmit={handleCreateRoom} style={{ display: "flex", gap: "8px", marginTop: "10px" }}>
            <input
              type="text"
              placeholder="New Group..."
              value={newRoomName}
              onChange={(e) => setNewRoomName(e.target.value)}
              style={{ flex: 1, padding: "8px", fontSize: "0.85rem" }}
            />
            <button type="submit" className="primary" style={{ padding: "8px" }}>+</button>
          </form>
        </div>

        <div>
          <h3 style={{ fontSize: "0.9rem", color: "var(--text-secondary)", textTransform: "uppercase", marginBottom: "10px" }}>
            Direct Messages
          </h3>
          <ul style={{ listStyle: "none", padding: 0 }}>
            {privateChats.map((chat) => {
              const userInSystem = users.find(u => u.id === chat.otherUser?.id);
              const isOnline = userInSystem ? userInSystem.isOnline : chat.otherUser?.isOnline;
              
              return (
                <li
                  key={chat.id}
                  onClick={() => onSelectChat(chat.id, true)}
                  style={{
                    padding: "10px 12px",
                    cursor: "pointer",
                    borderRadius: "8px",
                    background: currentChatId === chat.id ? "rgba(255,255,255,0.1)" : "transparent",
                    display: "flex",
                    alignItems: "center",
                    transition: "background 0.2s",
                    marginBottom: "4px"
                  }}
                >
                  <div style={{
                    width: "8px",
                    height: "8px",
                    borderRadius: "50%",
                    background: isOnline ? "var(--success-color)" : "var(--text-secondary)",
                    marginRight: "10px"
                  }} />
                  <span>{chat.otherUser?.username || chat.name}</span>
                </li>
              );
            })}
            {users.filter(user => !privateChats.some(chat => chat.otherUser?.id === user.id)).map((user) => (
              <li
                key={user.id}
                onClick={() => onSelectChat(user.id, false)}
                style={{
                  padding: "10px 12px",
                  cursor: "pointer",
                  borderRadius: "8px",
                  background: currentChatId === user.id ? "rgba(255,255,255,0.1)" : "transparent",
                  display: "flex",
                  alignItems: "center",
                  transition: "background 0.2s",
                  marginBottom: "4px"
                }}
              >
                <div style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "50%",
                  background: user.isOnline ? "var(--success-color)" : "var(--text-secondary)",
                  marginRight: "10px"
                }} />
                <span style={{ opacity: user.isOnline ? 1 : 0.6 }}>{user.username}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
