import React from "react";

const OutputPanel = ({ output, error }) => {
    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h3 style={styles.title}>🖥 Terminal Output</h3>
            </div>

            <div style={styles.outputArea}>
                {error ? (
                    <div style={styles.errorOutput}>
                        <pre style={styles.outputText}>{error}</pre>
                    </div>
                ) : output ? (
                    <pre style={styles.outputText}>{output}</pre>
                ) : (
                    <div style={styles.placeholder}>
                        <p>No output yet. Click 'Run' to execute your code.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

const styles = {
    container: {
        background: "rgba(255, 255, 255, 0.05)",
        backdropFilter: "blur(10px)",
        border: "1px solid rgba(255, 255, 255, 0.1)",
        borderRadius: "12px",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
    },
    header: {
        padding: "1rem 1.5rem",
        background: "rgba(255, 255, 255, 0.03)",
        borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
    },
    title: {
        margin: 0,
        fontSize: "1.1rem",
        fontWeight: "600",
        color: "#fff",
    },
    outputArea: {
        padding: "1rem",
        minHeight: "120px",
        maxHeight: "200px",
        overflowY: "auto",
    },
    outputText: {
        background: "#000",
        color: "#22c55e",
        padding: "1rem",
        borderRadius: "8px",
        fontSize: "0.9rem",
        margin: 0,
        fontFamily: "monospace",
        whiteSpace: "pre-wrap",
        lineHeight: "1.5",
    },
    errorOutput: {
        background: "rgba(239, 68, 68, 0.1)",
        border: "1px solid rgba(239, 68, 68, 0.3)",
        borderRadius: "8px",
        padding: "1rem",
    },
    placeholder: {
        textAlign: "center",
        padding: "2rem 1rem",
        color: "#64748b",
    },
};

export default OutputPanel;
