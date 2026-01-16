import React, { useState, useEffect } from "react";
import { useAuth } from "react-oidc-context";
import Editor from "@monaco-editor/react";
import AIAssistant from "./components/AIAssistant";
import AIChatbot from "./components/AIChatbot";

const WEBSOCKET_URL = "wss://8gaxyzf6df.execute-api.ap-south-1.amazonaws.com/production";

function App() {
  const auth = useAuth();
  const [socket, setSocket] = useState(null);
  const [code, setCode] = useState("// Start coding together...");
  const [language, setLanguage] = useState("javascript");
  const [output, setOutput] = useState("");
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState(null);

  // Connect to WebSocket after login
  useEffect(() => {
    if (auth.isAuthenticated) {
      const ws = new WebSocket(WEBSOCKET_URL);
      setSocket(ws);
      window.socket = ws;

      ws.onopen = () => console.log("✅ Connected to WebSocket server");

      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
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

  // Send code updates
  let autoSaveTimer = null;

  const handleEditorChange = (value) => {
    setCode(value);

    if (autoSaveTimer) clearTimeout(autoSaveTimer);

    autoSaveTimer = setTimeout(() => {
      saveDraft(value);
    }, 1500);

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
    try {
      const response = await fetch(
        "https://nzbmcbb46m.execute-api.ap-south-1.amazonaws.com/prod/draft",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${auth.user?.id_token}`,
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
            language: language,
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

  const downloadCode = () => {
    const extensions = {
      javascript: "js",
      python: "py",
      cpp: "cpp",
      java: "java",
      c: "c",
    };

    const extension = extensions[language] || "txt";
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

  /* UI STATES */
  if (auth.isLoading) {
    return (
      <div style={styles.center}>
        <div style={styles.loadingSpinner}></div>
        <p style={styles.loadingText}>Loading application... 🚀</p>
      </div>
    );
  }

  if (auth.error) {
    return (
      <div style={styles.center}>
        <div style={styles.errorCard}>
          <h2 style={styles.errorTitle}>❌ Authentication Error</h2>
          <p style={styles.errorText}>{auth.error.message}</p>
        </div>
      </div>
    );
  }

  // NOT LOGGED IN - LANDING PAGE
  if (!auth.isAuthenticated) {
    return (
      <div style={styles.landingPage}>
        <div style={styles.landingCard}>
          <h1 style={styles.landingTitle}>
            Real-time Collaborative Code Editor
          </h1>
          <p style={styles.landingSubtitle}>
            Collaborate, write, and run code in real time with AI assistance
          </p>

          <div style={styles.features}>
            <div style={styles.feature}>
              <span style={styles.featureIcon}>⚡</span>
              <span>Real-time Collaboration</span>
            </div>
            <div style={styles.feature}>
              <span style={styles.featureIcon}>🔐</span>
              <span>Secure Login</span>
            </div>
            <div style={styles.feature}>
              <span style={styles.featureIcon}>🤖</span>
              <span>AI-Powered Assistant</span>
            </div>
            <div style={styles.feature}>
              <span style={styles.featureIcon}>💻</span>
              <span>Multi-language Support</span>
            </div>
          </div>

          <button style={styles.loginButton} onClick={() => auth.signinRedirect()}>
            🔓 Login with Cognito
          </button>
        </div>
      </div>
    );
  }

  // LOGGED IN - MAIN EDITOR
  return (
    <div style={styles.mainContainer}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <h2 style={styles.welcomeText}>👋 {auth.user?.profile?.email}</h2>
        </div>
        <button style={styles.logoutButton} onClick={() => auth.signoutRedirect()}>
          Logout
        </button>
      </div>

      {/* Main Content Grid */}
      <div style={styles.contentGrid}>
        {/* Left Panel - Code Editor */}
        <div style={styles.leftPanel}>
          <div style={styles.editorCard}>
            <div style={styles.editorHeader}>
              <h3 style={styles.sectionTitle}>💻 Code Editor</h3>
              <div style={styles.controls}>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  style={styles.languageSelect}
                >
                  <option value="javascript">JavaScript</option>
                  <option value="python">Python</option>
                  <option value="cpp">C++</option>
                  <option value="java">Java</option>
                  <option value="c">C</option>
                </select>
                <button onClick={runCode} style={styles.runButton}>
                  ▶ Run
                </button>
                <button onClick={downloadCode} style={styles.downloadButton}>
                  ⬇ Download
                </button>
              </div>
            </div>

            <div style={styles.editorWrapper}>
              <Editor
                height="calc(100vh - 280px)"
                language={language}
                value={code}
                theme="vs-dark"
                onChange={handleEditorChange}
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  wordWrap: "on",
                  automaticLayout: true,
                  scrollBeyondLastLine: false,
                  lineNumbers: "on",
                  renderLineHighlight: "all",
                }}
              />
            </div>
          </div>
        </div>

        {/* Right Panel - AI Assistant, Output, Chat */}
        <div style={styles.rightPanel}>
          {/* AI Assistant */}
          <AIAssistant code={code} language={language} />

          {/* Output Panel */}
          <div style={styles.outputCard}>
            <h3 style={styles.sectionTitle}>🖥 Terminal Output</h3>
            <pre style={styles.terminal}>
              {output || "No output yet. Click 'Run' to execute your code."}
            </pre>
          </div>

          {/* AI Chatbot */}
          <AIChatbot />
        </div>
      </div>
    </div>
  );
}

/* STYLES */
const styles = {
  // Loading & Error States
  center: {
    height: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    background: "linear-gradient(135deg, #0f172a, #1e293b)",
    color: "#fff",
  },
  loadingSpinner: {
    width: "60px",
    height: "60px",
    border: "6px solid rgba(56, 189, 248, 0.2)",
    borderTop: "6px solid #38bdf8",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
    marginBottom: "1rem",
  },
  loadingText: {
    fontSize: "1.2rem",
    color: "#94a3b8",
  },
  errorCard: {
    background: "rgba(239, 68, 68, 0.1)",
    border: "2px solid rgba(239, 68, 68, 0.3)",
    borderRadius: "16px",
    padding: "2rem",
    maxWidth: "500px",
  },
  errorTitle: {
    color: "#fca5a5",
    marginBottom: "1rem",
  },
  errorText: {
    color: "#fecaca",
  },

  // Landing Page
  landingPage: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "linear-gradient(135deg, #0f172a, #1e293b)",
    padding: "2rem",
  },
  landingCard: {
    background: "rgba(255, 255, 255, 0.05)",
    backdropFilter: "blur(10px)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "20px",
    padding: "3rem",
    maxWidth: "700px",
    textAlign: "center",
    boxShadow: "0 20px 60px rgba(0, 0, 0, 0.4)",
  },
  landingTitle: {
    fontSize: "2.5rem",
    fontWeight: "700",
    marginBottom: "1rem",
    background: "linear-gradient(90deg, #38bdf8, #22c55e)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },
  landingSubtitle: {
    fontSize: "1.1rem",
    color: "#94a3b8",
    marginBottom: "2.5rem",
  },
  features: {
    display: "grid",
    gridTemplateColumns: "repeat(2, 1fr)",
    gap: "1rem",
    marginBottom: "2.5rem",
  },
  feature: {
    background: "rgba(255, 255, 255, 0.03)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "12px",
    padding: "1.25rem",
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    color: "#e2e8f0",
    fontSize: "0.95rem",
  },
  featureIcon: {
    fontSize: "1.5rem",
  },
  loginButton: {
    background: "linear-gradient(135deg, #38bdf8, #22c55e)",
    color: "#000",
    padding: "1rem 2.5rem",
    border: "none",
    borderRadius: "12px",
    fontSize: "1.1rem",
    fontWeight: "600",
    cursor: "pointer",
    transition: "transform 0.2s",
  },

  // Main Application
  mainContainer: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #0f172a, #1e293b)",
    color: "#fff",
    padding: "1.5rem",
    fontFamily: "Inter, -apple-system, sans-serif",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "1.5rem",
    padding: "1rem 1.5rem",
    background: "rgba(255, 255, 255, 0.05)",
    backdropFilter: "blur(10px)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "12px",
  },
  headerLeft: {
    display: "flex",
    alignItems: "center",
    gap: "1rem",
  },
  welcomeText: {
    margin: 0,
    fontSize: "1.3rem",
    fontWeight: "600",
  },
  logoutButton: {
    background: "rgba(239, 68, 68, 0.2)",
    border: "1px solid rgba(239, 68, 68, 0.4)",
    color: "#fca5a5",
    padding: "0.6rem 1.5rem",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "500",
    transition: "all 0.2s",
  },

  // Content Grid
  contentGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 450px",
    gap: "1.5rem",
    height: "calc(100vh - 140px)",
  },

  // Left Panel
  leftPanel: {
    display: "flex",
    flexDirection: "column",
  },
  editorCard: {
    background: "rgba(255, 255, 255, 0.05)",
    backdropFilter: "blur(10px)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "12px",
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
    height: "100%",
  },
  editorHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "1rem 1.5rem",
    background: "rgba(255, 255, 255, 0.03)",
    borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
  },
  sectionTitle: {
    margin: 0,
    fontSize: "1.1rem",
    fontWeight: "600",
  },
  controls: {
    display: "flex",
    gap: "0.75rem",
    alignItems: "center",
  },
  languageSelect: {
    background: "rgba(255, 255, 255, 0.1)",
    border: "1px solid rgba(255, 255, 255, 0.2)",
    color: "#fff",
    padding: "0.5rem 1rem",
    borderRadius: "6px",
    fontSize: "0.9rem",
    cursor: "pointer",
  },
  runButton: {
    background: "rgba(34, 197, 94, 0.2)",
    border: "1px solid rgba(34, 197, 94, 0.4)",
    color: "#22c55e",
    padding: "0.5rem 1rem",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "500",
    fontSize: "0.9rem",
  },
  downloadButton: {
    background: "rgba(56, 189, 248, 0.2)",
    border: "1px solid rgba(56, 189, 248, 0.4)",
    color: "#38bdf8",
    padding: "0.5rem 1rem",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "500",
    fontSize: "0.9rem",
  },
  editorWrapper: {
    flex: 1,
    overflow: "hidden",
  },

  // Right Panel
  rightPanel: {
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
    overflowY: "auto",
  },
  outputCard: {
    background: "rgba(255, 255, 255, 0.05)",
    backdropFilter: "blur(10px)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "12px",
    padding: "1rem",
  },
  terminal: {
    background: "#000",
    color: "#22c55e",
    padding: "1rem",
    borderRadius: "8px",
    fontSize: "0.9rem",
    minHeight: "120px",
    maxHeight: "200px",
    overflowY: "auto",
    margin: "0.5rem 0 0 0",
    fontFamily: "monospace",
  },
};

// Add keyframe animations
const styleSheet = document.createElement("style");
styleSheet.textContent = `
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
  
  button:hover {
    transform: translateY(-2px);
    opacity: 0.9;
  }
  
  ::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }
  
  ::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.05);
    border-radius: 4px;
  }
  
  ::-webkit-scrollbar-thumb {
    background: rgba(56, 189, 248, 0.3);
    border-radius: 4px;
  }
  
  ::-webkit-scrollbar-thumb:hover {
    background: rgba(56, 189, 248, 0.5);
  }
`;
document.head.appendChild(styleSheet);

export default App;