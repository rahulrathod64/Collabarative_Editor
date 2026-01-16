import React, { useState, useRef, useEffect } from "react";
import { groqService } from "../services/groqService";


const AIChatbot = () => {
    const [messages, setMessages] = useState([
        { role: "assistant", content: "👋 Hi! I'm your AI coding assistant. Ask me anything about programming!" }
    ]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [expanded, setExpanded] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim() || loading) return;

        const userMessage = input.trim();
        setInput("");

        setMessages(prev => [...prev, { role: "user", content: userMessage }]);
        setLoading(true);

        try {
            const conversationHistory = messages.map(msg => ({
                role: msg.role,
                content: msg.content,
            }));

            const response = await groqService.chatWithContext(userMessage, conversationHistory);
            setMessages(prev => [...prev, { role: "assistant", content: response }]);
        } catch (error) {
            setMessages(prev => [
                ...prev,
                {
                    role: "assistant",
                    content: `❌ Error: ${error.message}. Please check your Groq API key in .env file.`
                }
            ]);
        } finally {
            setLoading(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.header} onClick={() => setExpanded(!expanded)}>
                <h3 style={styles.title}>💬 AI Chat Assistant</h3>
                <span style={styles.toggle}>{expanded ? "▼" : "▶"}</span>
            </div>

            {expanded && (
                <>
                    <div style={styles.chatWindow}>
                        {messages.map((msg, idx) => (
                            <div
                                key={idx}
                                style={{
                                    ...styles.message,
                                    ...(msg.role === "user" ? styles.userMessage : styles.assistantMessage),
                                }}
                            >
                                <div style={styles.messageHeader}>
                                    <strong>{msg.role === "user" ? "You" : "AI"}</strong>
                                </div>
                                <div style={styles.messageContent}>{msg.content}</div>
                            </div>
                        ))}
                        {loading && (
                            <div style={styles.loadingMessage}>
                                <div style={styles.typingIndicator}>
                                    <span></span>
                                    <span></span>
                                    <span></span>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    <div style={styles.inputContainer}>
                        <textarea
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder="Ask me anything about coding..."
                            style={styles.input}
                            rows={2}
                            disabled={loading}
                        />
                        <button
                            onClick={handleSend}
                            disabled={loading || !input.trim()}
                            style={{
                                ...styles.sendButton,
                                opacity: loading || !input.trim() ? 0.5 : 1,
                                cursor: loading || !input.trim() ? "not-allowed" : "pointer",
                            }}
                        >
                            {loading ? "⏳" : "📤"}
                        </button>
                    </div>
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
        border: "1px solid rgba(255, 255, 255, 0.1)",
        backdropFilter: "blur(10px)",
        display: "flex",
        flexDirection: "column",
        height: "100%",
        minHeight: "400px",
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
    chatWindow: {
        flex: 1,
        overflowY: "auto",
        marginBottom: "1rem",
        padding: "0.5rem",
        minHeight: "250px",
        maxHeight: "400px",
    },
    message: {
        marginBottom: "1rem",
        padding: "0.75rem",
        borderRadius: "8px",
        animation: "fadeIn 0.3s",
    },
    userMessage: {
        background: "rgba(56, 189, 248, 0.1)",
        border: "1px solid rgba(56, 189, 248, 0.3)",
        marginLeft: "2rem",
    },
    assistantMessage: {
        background: "rgba(34, 197, 94, 0.1)",
        border: "1px solid rgba(34, 197, 94, 0.2)",
        marginRight: "2rem",
    },
    messageHeader: {
        fontSize: "0.85rem",
        color: "#94a3b8",
        marginBottom: "0.5rem",
    },
    messageContent: {
        color: "#e2e8f0",
        fontSize: "0.95rem",
        lineHeight: "1.5",
        whiteSpace: "pre-wrap",
        wordBreak: "break-word",
    },
    loadingMessage: {
        display: "flex",
        justifyContent: "flex-start",
        marginBottom: "1rem",
        marginRight: "2rem",
    },
    typingIndicator: {
        background: "rgba(34, 197, 94, 0.1)",
        border: "1px solid rgba(34, 197, 94, 0.2)",
        borderRadius: "8px",
        padding: "1rem",
        display: "flex",
        gap: "0.5rem",
    },
    inputContainer: {
        display: "flex",
        gap: "0.5rem",
        alignItems: "flex-end",
    },
    input: {
        flex: 1,
        background: "rgba(255, 255, 255, 0.05)",
        border: "1px solid rgba(255, 255, 255, 0.2)",
        borderRadius: "8px",
        padding: "0.75rem",
        color: "#fff",
        fontSize: "0.95rem",
        resize: "none",
        fontFamily: "inherit",
    },
    sendButton: {
        background: "rgba(56, 189, 248, 0.2)",
        border: "1px solid rgba(56, 189, 248, 0.4)",
        borderRadius: "8px",
        padding: "0.75rem 1.25rem",
        color: "#38bdf8",
        fontSize: "1.2rem",
        cursor: "pointer",
        transition: "all 0.2s",
    },
};

// Add animations
const styleSheet = document.createElement("style");
styleSheet.textContent = `
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }
  
  .typingIndicator span {
    width: 8px;
    height: 8px;
    background: #22c55e;
    border-radius: 50%;
    display: inline-block;
    animation: bounce 1.4s infinite ease-in-out both;
  }
  
  .typingIndicator span:nth-child(1) { animation-delay: -0.32s; }
  .typingIndicator span:nth-child(2) { animation-delay: -0.16s; }
  
  @keyframes bounce {
    0%, 80%, 100% { transform: scale(0); }
    40% { transform: scale(1); }
  }
`;
document.head.appendChild(styleSheet);

export default AIChatbot;