import React, { useState, useEffect } from "react";
import { useAuth } from "react-oidc-context";
import Editor from "@monaco-editor/react";

const WEBSOCKET_URL = "wss://8gaxyzf6df.execute-api.ap-south-1.amazonaws.com/production";

function App() {
  const auth = useAuth();
  const [socket, setSocket] = useState(null);
  const [code, setCode] = useState("// Start coding together...");
  const [language, setLanguage] = useState("javascript");
  const [output, setOutput] = useState("");
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState(null);

  // 1️⃣ Connect to WebSocket after login
  useEffect(() => {
    if (auth.isAuthenticated) {
      const ws = new WebSocket(WEBSOCKET_URL);
      setSocket(ws);
      window.socket = ws;

      ws.onopen = () => console.log("✅ Connected to WebSocket server");

      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        //console.log("📩 Received:", data);

        if (data.codeContent) setCode(data.codeContent);
        if (data.output) setOutput(data.output);

        setMessages((prev) => [...prev, data]);
      };

      ws.onerror = (err) => {
        console.error("❌ WebSocket error:", err);
        setError(err);
      };

      ws.onclose = () => console.log("❌ WebSocket disconnected");

      return () => ws.close();
    }
  }, [auth.isAuthenticated]);

  // 2️⃣ Send code updates
  let autoSaveTimer = null;

const handleEditorChange = (value) => {
  setCode(value);

  // Clear previous timer
  if (autoSaveTimer) {
    clearTimeout(autoSaveTimer);
  }

  // Auto-save after 1.5 seconds of no typing
  autoSaveTimer = setTimeout(() => {
    saveDraft(value);
  }, 1500);

  // Still send real-time updates over WebSocket
  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(
      JSON.stringify({
        action: "sendMessage",
        codeId: "shared-session-1",
        codeContent: value,
        language: language,
      })
    );
  }
};
const saveDraft = async (draftCode) => {
  console.log("🟡 Auto-save triggered with code:", draftCode);
  console.log("🔑 Access Token:", auth.user?.access_token);
  try {
    const response = await fetch(
      "https://nzbmcbb46m.execute-api.ap-south-1.amazonaws.com/prod/draft",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${auth.user?.id_token}`, // Cognito token
        },
        body: JSON.stringify({
          codeId: "shared-session-1",
          userId: auth.user?.profile?.email || "rahul",
          language: language,
          codeContent: draftCode,
        }),
      }
    );

    const data = await response.json();
    console.log("💾 Auto-saved draft:", data);

  } catch (error) {
    console.error("❌ Auto-save failed:", error);
  }
};
const saveHistory = async (finalCode) => {
  try {
    const response = await fetch(
      "https://nzbmcbb46m.execute-api.ap-south-1.amazonaws.com/prod/history",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${auth.user?.id_token}`,
        },
        body: JSON.stringify({
          codeId: "shared-session-1",
          userId: auth.user?.profile?.email || "rahul",
          language: language,              // ✅ SEND LANGUAGE
          codeContent: finalCode,
        }),
      }
    );

    const data = await response.json();
    console.log("📜 History saved:", data);
  } catch (err) {
    console.error("❌ Failed to save history:", err);
  }
};

  // 3️⃣ Run Code
  const runCode = () => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(
        JSON.stringify({
          action: "runCode",
          codeId: "shared-session-1",
          codeContent: code,
          language: language,
        })
      );
    }
    saveHistory(code);
  };
// Donload file format
const downloadCode = () => {
  let extension = "txt";

  switch (language) {
    case "javascript":
      extension = "js";
      break;
    case "python":
      extension = "py";
      break;
    case "cpp":
      extension = "cpp";
      break;
    case "java":
      extension = "java";
      break;
    case "c":
      extension = "c";
      break;
    default:
      extension = "txt";
  }

  const fileName = `code.${extension}`;
  const blob = new Blob([code], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();

  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

  /* ==========================
     UI STATES
  ========================== */

  if (auth.isLoading) {
    return (
      <div style={styles.center}>
        <div style={styles.card}>
          <h1 style={styles.title}>Collaborative Code Editor</h1>
          <p style={styles.subtitle}>Loading application… 🚀</p>
        </div>
      </div>
    );
  }

  if (auth.error) {
    return (
      <div style={styles.center}>
        <div style={styles.card}>
          <h2>Error</h2>
          <p>{auth.error.message}</p>
        </div>
      </div>
    );
  }

  // 🔐 NOT LOGGED IN → SHOW LANDING PAGE
  if (!auth.isAuthenticated) {
    return (
      <div style={styles.center}>
        <div style={styles.card}>
          <h1 style={styles.title}>Real-time Collaborative Code Editor</h1>
          <p style={styles.subtitle}>
            Collaborate, write, and run code in real time using AWS.
          </p>

          <div style={styles.features}>
            <div style={styles.feature}>⚡ Real-time Collaboration</div>
            <div style={styles.feature}>🔐 Secure Cognito Login</div>
            <div style={styles.feature}>💻 Multi-language Support</div>
            <div style={styles.feature}>☁️ Cloud Execution</div>
          </div>

          <button style={styles.button} onClick={() => auth.signinRedirect()}>
            🔐 Login with Cognito
          </button>
        </div>
      </div>
    );
  }
console.log("ACCESS TOKEN:", auth.user?.id_token);
   // ✅ LOGGED IN → SHOW EDITOR + PROFILE
  return (
    <div
      style={{
        padding: "2rem",
        background: "#0f172a",
        minHeight: "100vh",
        color: "white",
        fontFamily: "Inter, sans-serif",
      }}
    >
      <div style={styles.header}>
        <h2>👋 Welcome, {auth.user?.profile?.email}</h2>
        <button style={styles.logout} onClick={() => auth.signoutRedirect()}>
          Logout
        </button>
      </div>
      
      {/* 👤 USER PROFILE */}
      <div style={styles.profileCard}>
        <h3>👤 User Profile</h3>
        <p><strong>Email:</strong> {auth.user?.profile?.email}</p>
        <p><strong>User ID:</strong> {auth.user?.profile?.sub}</p>

        {auth.user?.profile?.phone_number && (
          <p><strong>Phone:</strong> {auth.user.profile.phone_number}</p>
        )}

        <p>
          <strong>Email Verified:</strong>{" "}
          {auth.user?.profile?.email_verified ? "✅ Yes" : "❌ No"}
        </p>
      </div>
      <h3>💻 Real-time Collaborative Code Editor</h3>

      {/* Language Selector */}
      <label>
        Language:{" "}
        <select value={language} onChange={(e) => setLanguage(e.target.value)}>
          <option value="javascript">JavaScript</option>
          <option value="python">Python</option>
          <option value="cpp">C++</option>
          <option value="java">Java</option>
          <option value="c">C</option>
        </select>
      </label>

      <br /><br />

      {/* Monaco Editor */}
      <Editor
        height="400px"
        language={language}
        value={code}
        theme="vs-dark"
        onChange={handleEditorChange}
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          wordWrap: "on",
          automaticLayout: true,
        }}
      />

      <br />
      <button onClick={runCode}>▶ Run Code</button>
        <button onClick={downloadCode} style={{ marginLeft: "10px" }}>
              ⬇ Download Code
      </button>


      <h4>🖥 Terminal Output</h4>
      <pre style={styles.terminal}>
        {output || "No output yet..."}
      </pre>

      {error && (
        <pre style={{ color: "red", background: "#fff0f0", padding: "1rem" }}>
          {JSON.stringify(error, null, 2)}
        </pre>
      )}
    </div>
  );
}

/* ==========================
   STYLES
========================== */
const styles = {
  center: {
    height: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "linear-gradient(135deg, #0f172a, #1e293b)",
    color: "#fff",
    fontFamily: "Inter, sans-serif",
  },
  card: {
    background: "rgba(255,255,255,0.05)",
    padding: "3rem",
    borderRadius: "16px",
    textAlign: "center",
    boxShadow: "0 20px 40px rgba(0,0,0,0.4)",
    maxWidth: "700px",
    width: "100%",
  },
  title: {
    fontSize: "2.5rem",
    fontWeight: "700",
    marginBottom: "1rem",
    background: "linear-gradient(90deg, #38bdf8, #22c55e)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },
  subtitle: {
    color: "#cbd5f5",
    marginBottom: "2rem",
  },
  features: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "1rem",
    marginBottom: "2rem",
  },
  feature: {
    background: "rgba(255,255,255,0.08)",
    padding: "1rem",
    borderRadius: "12px",
    border: "1px solid rgba(255,255,255,0.12)",
  },
  button: {
    background: "#38bdf8",
    color: "#000",
    padding: "0.8rem 1.5rem",
    border: "none",
    borderRadius: "8px",
    fontSize: "1rem",
    cursor: "pointer",
    fontWeight: "600",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "1rem",
  },
  logout: {
    background: "#ef4444",
    color: "#fff",
    padding: "0.5rem 1rem",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
  },
  runButton: {
    background: "#22c55e",
    color: "#000",
    padding: "0.6rem 1.2rem",
    border: "none",
    borderRadius: "6px",
    fontWeight: "600",
    cursor: "pointer",
  },
  profileCard: {
  background: "rgba(255,255,255,0.06)",
  padding: "1.5rem",
  borderRadius: "12px",
  marginBottom: "1.5rem",
  border: "1px solid rgba(255,255,255,0.12)",
  maxWidth: "500px",
}
,
  terminal: {
    background: "black",
    color: "lime",
    padding: "1rem",
    minHeight: "120px",
    borderRadius: "8px",
  },
};

export default App;
