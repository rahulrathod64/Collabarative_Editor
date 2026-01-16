import React, { useState } from "react";
import { groqService } from "../services/groqService";


const AIAssistant = ({ code, language }) => {
    const [response, setResponse] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [expanded, setExpanded] = useState(true);

    const actions = [
        { id: "explain", label: "📖 Explain Code", icon: "📖" },
        { id: "bugs", label: "🐛 Find Bugs", icon: "🐛" },
        { id: "optimize", label: "⚡ Optimize", icon: "⚡" },
        { id: "tests", label: "🧪 Generate Tests", icon: "🧪" },
        { id: "review", label: "✅ Review Code", icon: "✅" },
        { id: "summary", label: "📝 Summary", icon: "📝" },
    ];

    const handleAction = async (action) => {
        if (!code || code.trim() === "// Start coding together...") {
            setError("Please write some code first!");
            return;
        }

        setLoading(true);
        setError(null);
        setResponse("");

        try {
            const result = await groqService.analyzeCode(code, language, action);
            setResponse(result);
        } catch (err) {
            setError(err.message || "Failed to analyze code. Please check your API key.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.header} onClick={() => setExpanded(!expanded)}>
                <h3 style={styles.title}>🤖 AI Code Assistant</h3>
                <span style={styles.toggle}>{expanded ? "▼" : "▶"}</span>
            </div>

            {expanded && (
                <>
                    <div style={styles.buttonGrid}>
                        {actions.map((action) => (
                            <button
                                key={action.id}
                                onClick={() => handleAction(action.id)}
                                disabled={loading}
                                style={{
                                    ...styles.actionButton,
                                    opacity: loading ? 0.6 : 1,
                                    cursor: loading ? "not-allowed" : "pointer",
                                }}
                            >
                                <span style={styles.icon}>{action.icon}</span>
                                <span style={styles.buttonText}>
                                    {action.label.replace(action.icon + " ", "")}
                                </span>
                            </button>
                        ))}
                    </div>

                    {loading && (
                        <div style={styles.loading}>
                            <div style={styles.spinner}></div>
                            <p>Analyzing your code...</p>
                        </div>
                    )}

                    {error && (
                        <div style={styles.error}>
                            <strong>⚠️ Error:</strong> {error}
                        </div>
                    )}

                    {response && (
                        <div style={styles.response}>
                            <div style={styles.responseHeader}>
                                <span>💡 AI Response</span>
                                <button
                                    onClick={() => setResponse("")}
                                    style={styles.clearButton}
                                >
                                    ✕
                                </button>
                            </div>
                            <pre style={styles.responseText}>{response}</pre>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

const styles = {
    container: {
        background: "rgba(255, 255, 255, 0.05)",
        borderRadius: "12px",
        padding: "1rem",
        marginBottom: "1rem",
        border: "1px solid rgba(255, 255, 255, 0.1)",
        backdropFilter: "blur(10px)",
    },
    header: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        cursor: "pointer",
        userSelect: "none",
        marginBottom: "1rem",
    },
    title: {
        margin: 0,
        fontSize: "1.2rem",
        fontWeight: "600",
        color: "#fff",
    },
    toggle: {
        fontSize: "1rem",
        color: "#94a3b8",
    },
    buttonGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
        gap: "0.75rem",
        marginBottom: "1rem",
    },
    actionButton: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "0.5rem",
        background: "rgba(56, 189, 248, 0.1)",
        border: "1px solid rgba(56, 189, 248, 0.3)",
        borderRadius: "8px",
        padding: "0.75rem",
        color: "#38bdf8",
        fontSize: "0.9rem",
        fontWeight: "500",
        transition: "all 0.2s",
        cursor: "pointer",
    },
    icon: {
        fontSize: "1.2rem",
    },
    buttonText: {
        fontSize: "0.85rem",
    },
    loading: {
        textAlign: "center",
        padding: "2rem",
        color: "#94a3b8",
    },
    spinner: {
        width: "40px",
        height: "40px",
        margin: "0 auto 1rem",
        border: "4px solid rgba(56, 189, 248, 0.2)",
        borderTop: "4px solid #38bdf8",
        borderRadius: "50%",
        animation: "spin 1s linear infinite",
    },
    error: {
        background: "rgba(239, 68, 68, 0.1)",
        border: "1px solid rgba(239, 68, 68, 0.3)",
        borderRadius: "8px",
        padding: "1rem",
        color: "#fca5a5",
        marginBottom: "1rem",
    },
    response: {
        background: "rgba(34, 197, 94, 0.05)",
        border: "1px solid rgba(34, 197, 94, 0.2)",
        borderRadius: "8px",
        overflow: "hidden",
    },
    responseHeader: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "0.75rem 1rem",
        background: "rgba(34, 197, 94, 0.1)",
        borderBottom: "1px solid rgba(34, 197, 94, 0.2)",
        color: "#22c55e",
        fontWeight: "600",
    },
    clearButton: {
        background: "transparent",
        border: "none",
        color: "#94a3b8",
        cursor: "pointer",
        fontSize: "1.2rem",
        padding: "0 0.5rem",
    },
    responseText: {
        padding: "1rem",
        margin: 0,
        color: "#e2e8f0",
        fontSize: "0.9rem",
        lineHeight: "1.6",
        whiteSpace: "pre-wrap",
        wordBreak: "break-word",
        maxHeight: "400px",
        overflowY: "auto",
    },
};

// Add keyframe animation
const styleSheet = document.createElement("style");
styleSheet.textContent = `
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
  
  ${Object.keys(styles.actionButton).length > 0 ? `
  button:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(56, 189, 248, 0.2);
  }
  ` : ''}
`;
document.head.appendChild(styleSheet);

export default AIAssistant;