
require("dotenv").config();

const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json({ limit: "1mb" }));

// Serve frontend files
app.use(express.static(path.join(__dirname, "frontend")));

// Check API key
const API_KEY = process.env.GEMINI_API_KEY;

if (!API_KEY) {
    console.error("ERROR: GEMINI_API_KEY is missing from .env");
    process.exit(1);
}

// Gemini model
const MODEL = "gemini-2.5-flash";

// Chat API
app.post("/api/chat", async (req, res) => {
    try {
        const { message, history = [] } = req.body;

        if (!message || typeof message !== "string" || !message.trim()) {
            return res.status(400).json({
                reply: "Please enter a message."
            });
        }

        // Keep only valid conversation history
        const safeHistory = Array.isArray(history)
            ? history
                .filter(item =>
                    ["user", "model"].includes(item.role) &&
                    Array.isArray(item.parts) &&
                    typeof item.parts[0]?.text === "string"
                )
                .slice(-12)
                .map(item => ({
                    role: item.role,
                    parts: [{ text: item.parts[0].text }]
                }))
            : [];

        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    systemInstruction: {
                        parts: [{
                            text: "You are SOLDIER AI, a disciplined, intelligent and helpful military-themed AI assistant. Answer clearly, accurately and respectfully. Never pretend to have real military authority."
                        }]
                    },
                    contents: [
                        ...safeHistory,
                        {
                            role: "user",
                            parts: [{ text: message.trim() }]
                        }
                    ],
                    generationConfig: {
                        temperature: 0.7,
                        maxOutputTokens: 2048
                    }
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            console.error("Gemini API error:", data.error?.message || response.status);
            return res.status(response.status).json({
                reply: "Gemini could not process your request. Please try again."
            });
        }

        const reply = data.candidates?.[0]?.content?.parts
            ?.map(part => part.text || "")
            .join("")
            .trim();

        if (!reply) {
            return res.status(502).json({
                reply: "No response received from Gemini. Please try again."
            });
        }

        res.json({ reply });

    } catch (error) {
        console.error("Server error:", error.message);

        res.status(500).json({
            reply: "Something went wrong. Please try again."
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`SOLDIER AI running at http://localhost:${PORT}`);
});
