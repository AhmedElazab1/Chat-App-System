import React, { useState, useRef, useEffect } from "react";

export interface Message {
  id: string;
  content: string;
  createdAt: string;
  sender: {
    username: string;
  };
}

interface ChatWindowProps {
  chatId: string | null;
  chatName: string;
  isRoom?: boolean;
  messages: Message[];
  currentUsername: string;
  currentUserId?: string;
  onSendMessage: (content: string) => void;
  onDeleteMessage: (messageId: string) => void;
  onEditMessage?: (messageId: string, content: string) => void;
  onLeaveRoom?: () => void;
  typingUser: string | null;
  onTyping: () => void;
  onStopTyping: () => void;
  readReceipt?: { readBy: string[]; deliveredBy: string[] };
  isOtherUserOnline?: boolean;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({
  chatId,
  chatName,
  isRoom,
  messages,
  currentUsername,
  currentUserId,
  onSendMessage,
  onDeleteMessage,
  onEditMessage,
  onLeaveRoom,
  typingUser,
  onTyping,
  onStopTyping,
  readReceipt,
  isOtherUserOnline,
}) => {
  const [inputValue, setInputValue] = useState("");
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typingUser]);

  if (!chatId) {
    return (
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          className="glass-panel"
          style={{ padding: "40px", textAlign: "center" }}
        >
          <h2 style={{ color: "var(--text-secondary)" }}>
            Select a chat to start messaging
          </h2>
        </div>
      </div>
    );
  }

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      onSendMessage(inputValue.trim());
      setInputValue("");
      onStopTyping();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
    onTyping();

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      onStopTyping();
    }, 2000);
  };

  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        height: "100%",
        padding: "20px",
      }}
    >
      <div
        className="glass-panel"
        style={{ padding: "20px", marginBottom: "20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}
      >
        <h2 style={{ fontSize: "1.2rem", margin: 0 }}>{chatName}</h2>
        {isRoom && onLeaveRoom && (
          <button 
            onClick={onLeaveRoom} 
            style={{ 
              background: "var(--danger-color)", 
              color: "white", 
              padding: "6px 12px", 
              border: "none", 
              borderRadius: "6px", 
              cursor: "pointer", 
              fontSize: "0.85rem" 
            }}
          >
            Leave Group
          </button>
        )}
      </div>

      <div
        className="glass-panel"
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "20px",
            display: "flex",
            flexDirection: "column",
            gap: "15px",
          }}
        >
          {messages.map((msg) => {
            const isMe = msg.sender?.username === currentUsername;
            return (
              <div
                key={msg.id}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: isMe ? "flex-end" : "flex-start",
                }}
              >
                {!isMe && (
                  <span
                    style={{
                      fontSize: "0.75rem",
                      color: "var(--text-secondary)",
                      marginBottom: "4px",
                      marginLeft: "4px",
                    }}
                  >
                    {msg.sender?.username || "Unknown"}
                  </span>
                )}
                <div
                  style={{
                    background: isMe
                      ? "var(--primary-color)"
                      : "var(--panel-bg)",
                    border: isMe ? "none" : "1px solid var(--panel-border)",
                    padding: "10px 14px",
                    borderRadius: "16px",
                    borderBottomRightRadius: isMe ? "4px" : "16px",
                    borderBottomLeftRadius: isMe ? "16px" : "4px",
                    maxWidth: "70%",
                    position: "relative",
                  }}
                  className="message-bubble"
                >
                  {editingMessageId === msg.id ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "150px" }}>
                      <input 
                        type="text" 
                        value={editContent} 
                        onChange={(e) => setEditContent(e.target.value)} 
                        style={{ padding: "6px", borderRadius: "4px", border: "1px solid rgba(255,255,255,0.3)", background: "rgba(0,0,0,0.2)", color: "white", outline: "none", fontSize: "0.9rem" }} 
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && onEditMessage && editContent.trim()) {
                            onEditMessage(msg.id, editContent.trim());
                            setEditingMessageId(null);
                          } else if (e.key === "Escape") {
                            setEditingMessageId(null);
                          }
                        }}
                      />
                      <div style={{ display: "flex", gap: "5px", justifyContent: "flex-end" }}>
                        <button onClick={() => setEditingMessageId(null)} style={{ padding: "4px 8px", fontSize: "0.75rem", cursor: "pointer", background: "rgba(255,255,255,0.1)", border: "none", color: "white", borderRadius: "4px" }}>Cancel</button>
                        <button onClick={() => { if(onEditMessage && editContent.trim()) { onEditMessage(msg.id, editContent.trim()); setEditingMessageId(null); } }} style={{ padding: "4px 8px", fontSize: "0.75rem", cursor: "pointer", background: "var(--success-color)", border: "none", color: "white", borderRadius: "4px" }}>Save</button>
                      </div>
                    </div>
                  ) : (
                    <p style={{ margin: 0, wordBreak: "break-word" }}>
                      {msg.content}
                    </p>
                  )}

                  {isMe && editingMessageId !== msg.id && (
                    <div style={{ position: "absolute", top: "-10px", right: "-10px", display: "flex", gap: "4px" }}>
                      <button
                        onClick={() => { setEditingMessageId(msg.id); setEditContent(msg.content); }}
                        style={{
                          background: "var(--primary-color)",
                          color: "white",
                          border: "none",
                          borderRadius: "50%",
                          width: "22px",
                          height: "22px",
                          fontSize: "12px",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          boxShadow: "0 2px 5px rgba(0,0,0,0.2)"
                        }}
                        title="Edit Message"
                      >
                        ✎
                      </button>
                      <button
                        onClick={() => onDeleteMessage(msg.id)}
                        style={{
                          background: "var(--danger-color)",
                          color: "white",
                          border: "none",
                          borderRadius: "50%",
                          width: "22px",
                          height: "22px",
                          fontSize: "10px",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          boxShadow: "0 2px 5px rgba(0,0,0,0.2)"
                        }}
                        title="Delete Message"
                      >
                        ✕
                      </button>
                    </div>
                  )}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "4px", justifyContent: isMe ? "flex-end" : "flex-start" }}>
                  <span
                    style={{
                      fontSize: "0.65rem",
                      color: "var(--text-secondary)",
                      marginTop: "4px",
                    }}
                  >
                    {msg.createdAt
                      ? new Date(msg.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : ""}
                  </span>
                  {isMe && currentUserId && (
                    <span
                      style={{
                        fontSize: "0.75rem",
                        marginTop: "4px",
                        color: readReceipt?.readBy?.some(id => id !== currentUserId)
                          ? "#4fc3f7"   // blue = read
                          : "var(--text-secondary)",  // grey = sent or delivered
                        opacity: isOtherUserOnline || readReceipt?.readBy?.some(id => id !== currentUserId) ? 1 : 0.45,
                      }}
                      title={
                        readReceipt?.readBy?.some(id => id !== currentUserId)
                          ? "Read"
                          : isOtherUserOnline
                          ? "Delivered"
                          : "Sent"
                      }
                    >
                      {readReceipt?.readBy?.some(id => id !== currentUserId) || isOtherUserOnline
                        ? "✓✓"
                        : "✓"}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
          {typingUser && (
            <div style={{ display: "flex", alignItems: "flex-start" }}>
              <div
                style={{
                  background: "var(--panel-bg)",
                  border: "1px solid var(--panel-border)",
                  padding: "10px 14px",
                  borderRadius: "16px",
                  borderBottomLeftRadius: "4px",
                  fontSize: "0.85rem",
                  color: "var(--text-secondary)",
                  fontStyle: "italic",
                }}
              >
                {typingUser} is typing...
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div
          style={{
            padding: "20px",
            borderTop: "1px solid var(--panel-border)",
            background: "rgba(0,0,0,0.1)",
          }}
        >
          <form onSubmit={handleSend} style={{ display: "flex", gap: "10px" }}>
            <input
              type="text"
              placeholder="Type a message..."
              value={inputValue}
              onChange={handleInputChange}
              style={{ flex: 1 }}
            />
            <button
              type="submit"
              className="primary"
              disabled={!inputValue.trim()}
            >
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
