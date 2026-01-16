const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_API_KEY = process.env.REACT_APP_GROQ_API_KEY;


export const groqService = {
    async chat(messages, systemPrompt = "You are a helpful coding assistant.") {
        if (!GROQ_API_KEY) {
            throw new Error("Groq API key not configured. Please add REACT_APP_GROQ_API_KEY to .env file");
        }

        try {
            const response = await fetch(GROQ_API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${GROQ_API_KEY}`,
                },
                body: JSON.stringify({
                    model: "llama-3.3-70b-versatile",
                    messages: [
                        { role: "system", content: systemPrompt },
                        ...messages,
                    ],
                    temperature: 0.7,
                    max_tokens: 2000,
                }),
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error?.message || "Groq API request failed");
            }

            const data = await response.json();
            return data.choices[0].message.content;
        } catch (error) {
            console.error("Groq API Error:", error);
            throw error;
        }
    },

    async analyzeCode(code, language, action) {
        const prompts = {
            explain: `Analyze this ${language} code and provide a clear, detailed explanation of what it does, including key logic and algorithms used:\n\n${code}`,
            bugs: `Review this ${language} code and identify any bugs, errors, or potential issues. Provide specific fixes:\n\n${code}`,
            optimize: `Analyze this ${language} code and suggest optimizations for better performance, readability, and best practices:\n\n${code}`,
            tests: `Generate comprehensive unit tests for this ${language} code. Include edge cases:\n\n${code}`,
            review: `Perform a thorough code review of this ${language} code. Check for best practices, security issues, and maintainability:\n\n${code}`,
            summary: `Provide a concise summary of what this ${language} code accomplishes:\n\n${code}`,
        };

        const prompt = prompts[action] || prompts.explain;
        return await this.chat([{ role: "user", content: prompt }]);
    },

    async chatWithContext(userMessage, conversationHistory = []) {
        const messages = [
            ...conversationHistory,
            { role: "user", content: userMessage },
        ];
        return await this.chat(messages, "You are an expert programming assistant. Help users with coding questions, debugging, and learning. Provide clear, concise, and practical advice.");
    },
};