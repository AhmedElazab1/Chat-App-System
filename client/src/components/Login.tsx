import React, { useState } from "react";

interface LoginProps {
  onLogin: (username: string) => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [username, setUsername] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim().length >= 3) {
      onLogin(username.trim());
    }
  };

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
      }}
    >
      <div
        className="glass-panel animate-fade-in"
        style={{
          padding: "40px",
          width: "100%",
          maxWidth: "400px",
          textAlign: "center",
        }}
      >
        <h2 style={{ marginBottom: "10px", fontSize: "1.8rem" }}>
          Welcome to <span style={{ color: "var(--primary-color)" }}>ChatSync</span>
        </h2>
        <p style={{ color: "var(--text-secondary)", marginBottom: "30px" }}>
          Enter a username to join the chat
        </p>

        <form
          onSubmit={handleSubmit}
          style={{ display: "flex", flexDirection: "column", gap: "15px" }}
        >
          <input
            type="text"
            placeholder="Username (e.g. johndoe)"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            style={{ padding: "12px 20px", fontSize: "1rem" }}
            autoFocus
          />
          <button
            type="submit"
            className="primary"
            disabled={username.trim().length < 3}
            style={{
              padding: "12px 20px",
              fontSize: "1rem",
              opacity: username.trim().length < 3 ? 0.5 : 1,
              cursor: username.trim().length < 3 ? "not-allowed" : "pointer",
            }}
          >
            Join Chat
          </button>
        </form>
      </div>
    </div>
  );
};
