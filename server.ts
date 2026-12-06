import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";
import { TESTED_SYSTEM_INSTRUCTIONS } from "./server/systemInstructions.ts";

interface ChatMessagePayload {
  role: "user" | "model";
  text: string;
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = "gemini-4-hydrogen";

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured on the server.");
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function generateWithRetry(
  messages: ChatMessagePayload[],
  maxRetries = 2
): Promise<string> {
  const ai = getGeminiClient();
  const contents = messages.map((msg) => ({
    role: msg.role,
    parts: [{ text: msg.text }],
  }));

  let lastError: unknown = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents,
        config: {
          systemInstruction: TESTED_SYSTEM_INSTRUCTIONS,
        },
      });

      const text = response.text?.trim();
      if (!text) {
        throw new Error("The AI returned an empty response.");
      }
      return text;
    } catch (error) {
      lastError = error;
      const errMessage = error instanceof Error ? error.message : String(error);
      const isRetryable =
        errMessage.includes("503") ||
        errMessage.includes("500") ||
        errMessage.includes("429") ||
        errMessage.includes("UNAVAILABLE");

      if (!isRetryable || attempt === maxRetries) {
        throw error;
      }

      const delayMs = 600 * Math.pow(2, attempt);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("Failed to get a response from Gemini.");
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.post("/api/fitting/chat", async (req, res) => {
    try {
      const body = req.body as { messages?: unknown };
      if (!Array.isArray(body?.messages) || body.messages.length === 0) {
        res.status(400).json({ error: "A non-empty messages array is required." });
        return;
      }

      const validatedMessages: ChatMessagePayload[] = [];
      for (const item of body.messages) {
        if (
          typeof item !== "object" ||
          item === null ||
          (item as { role?: unknown }).role !== "user" &&
            (item as { role?: unknown }).role !== "model" ||
          typeof (item as { text?: unknown }).text !== "string" ||
          !(item as { text: string }).text.trim()
        ) {
          res.status(400).json({ error: "Each message must include a valid role and non-empty text." });
          return;
        }
        validatedMessages.push({
          role: (item as { role: "user" | "model" }).role,
          text: (item as { text: string }).text.trim(),
        });
      }

      const reply = await generateWithRetry(validatedMessages);
      res.json({ reply });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "An unexpected error occurred.";
      console.error("Gemini API error:", message);

      if (message.includes("API_KEY_INVALID") || message.includes("PERMISSION_DENIED") || message.includes("not configured")) {
        res.status(403).json({
          error:
            "Gemini API access is not authorized. Please verify your API key in Settings > Secrets.",
        });
        return;
      }

      if (message.includes("RESOURCE_EXHAUSTED") || message.includes("429")) {
        res.status(429).json({
          error: "Too many requests right now. Please wait a moment and try again.",
        });
        return;
      }

      res.status(500).json({
        error: "Unable to build your fitting recommendation right now. Please try again.",
      });
    }
  });

  const isProd = process.env.NODE_ENV === "production";

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      const indexFile = path.join(distPath, "index.html");
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send("Build output not found.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Driver Fit Assistant server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
