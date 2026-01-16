import React from "react";
import Editor from "@monaco-editor/react";

const CodeEditor = ({ code, language, onChange, height = "calc(100vh - 280px)" }) => {
    const handleEditorDidMount = (editor, monaco) => {
        // Configure editor settings
        editor.updateOptions({
            minimap: { enabled: false },
            fontSize: 14,
            wordWrap: "on",
            automaticLayout: true,
            scrollBeyondLastLine: false,
            lineNumbers: "on",
            renderLineHighlight: "all",
            cursorBlinking: "smooth",
            smoothScrolling: true,
            formatOnPaste: true,
            formatOnType: true,
        });

        // Add custom keybindings
        editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
            console.log("Save triggered");
            // You can add save functionality here
        });
    };

    return (
        <Editor
            height={height}
            language={language}
            value={code}
            theme="vs-dark"
            onChange={onChange}
            onMount={handleEditorDidMount}
            options={{
                minimap: { enabled: false },
                fontSize: 14,
                wordWrap: "on",
                automaticLayout: true,
                scrollBeyondLastLine: false,
                lineNumbers: "on",
                renderLineHighlight: "all",
                padding: { top: 10, bottom: 10 },
                suggestOnTriggerCharacters: true,
                quickSuggestions: true,
                tabSize: 2,
                insertSpaces: true,
            }}
        />
    );
};

export default CodeEditor;
