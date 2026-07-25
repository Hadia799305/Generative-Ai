import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Increase body limit for image & document base64 uploads
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Initialize Gemini Client server-side
const apiKey = process.env.GEMINI_API_KEY || "";
const ai = apiKey
  ? new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    })
  : null;

// Helper to sanitize system instructions based on AI Mode & Language
function getSystemInstruction(mode: string, language: string, useWebSearch: boolean) {
  const langPrompt = language && language !== "English" 
    ? ` Respond primarily in ${language} unless explicitly requested otherwise.` 
    : "";

  let baseInstruction = "You are NovaMind AI, a world-class, highly intelligent, fast, accurate, and helpful AI assistant similar to ChatGPT." + langPrompt;

  switch (mode) {
    case "coding":
      baseInstruction += "\n\nYou are acting as a Senior Staff Software Engineer and Coding Specialist. " +
        "Provide production-ready, clean, safe, well-commented code. " +
        "When explaining bugs, state the root cause clearly, give the optimized fix, and explain performance implications. " +
        "Support languages including Python, Java, C, C++, JavaScript, TypeScript, React, Next.js, Node.js, HTML/CSS, SQL, PHP, Flutter, Kotlin, and Swift.";
      break;
    case "math_study":
      baseInstruction += "\n\nYou are an Expert Educator, Math & Science Tutor. " +
        "Break down complex concepts step-by-step. " +
        "For math and logic, show clear work, use standard mathematical notation, explain key formulas, and provide practical examples. " +
        "At the end of your explanation, offer 1-2 thoughtful follow-up practice questions or summary points.";
      break;
    case "doc_analyzer":
      baseInstruction += "\n\nYou are a Senior Document Analyst & Research Scientist. " +
        "Your primary job is to extract, analyze, synthesize, and summarize attached documents, PDFs, spreadheets, and images. " +
        "Cite specific facts, numbers, sections, or quotes directly from the provided files. Be exact, objective, and clear.";
      break;
    case "essay_writer":
      baseInstruction += "\n\nYou are an Executive Editor and Master Essayist. " +
        "Craft well-structured, coherent, eloquent, and engaging written content. " +
        "Ensure logical transitions, rich vocabulary, clear thesis statements, and persuasive arguments while avoiding repetitive clichés.";
      break;
    default:
      baseInstruction += "\n\nProvide comprehensive, accurate, and natural responses. " +
        "If a question is ambiguous, answer the most likely intent while asking a brief clarifying follow-up. " +
        "Never invent fake facts or URLs. When uncertain, explicitly mention what is known and what requires verification.";
      break;
  }

  if (useWebSearch) {
    baseInstruction += "\n\nWeb Search is enabled. Use real-time web search results to provide up-to-date facts. Cite reliable sources when available.";
  }

  return baseInstruction;
}

// -------------------------------------------------------------
// API ENDPOINTS
// -------------------------------------------------------------

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", hasApiKey: Boolean(process.env.GEMINI_API_KEY) });
});

// SSE Streaming Chat Endpoint
app.post("/api/chat/stream", async (req, res) => {
  if (!ai) {
    res.status(500).json({ error: "Gemini API key is missing. Please check server configuration." });
    return;
  }

  const {
    messages = [],
    mode = "general",
    language = "English",
    useWebSearch = false,
    attachments = [],
    thinkingLevel = "default"
  } = req.body;

  // Set SSE headers
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  try {
    const systemInstruction = getSystemInstruction(mode, language, useWebSearch);

    // Format content parts for Gemini API
    // Gemini 3.6 Flash supports inlineData (images, PDFs, text files) and text
    const formattedContents: any[] = [];

    // Format previous conversation history
    for (const msg of messages) {
      const parts: any[] = [];

      // Add attachments if any
      if (msg.attachments && Array.isArray(msg.attachments)) {
        for (const att of msg.attachments) {
          if (att.dataUrl && att.mimeType) {
            const base64Data = att.dataUrl.split(",")[1] || att.dataUrl;
            parts.push({
              inlineData: {
                mimeType: att.mimeType,
                data: base64Data
              }
            });
          } else if (att.extractedText) {
            parts.push({ text: `[Attachment Content - ${att.name}]:\n${att.extractedText}` });
          }
        }
      }

      if (msg.content) {
        parts.push({ text: msg.content });
      }

      if (parts.length > 0) {
        formattedContents.push({
          role: msg.role === "user" ? "user" : "model",
          parts
        });
      }
    }

    // Tools setup (Google Search Grounding if requested)
    const config: any = {
      systemInstruction,
    };

    if (useWebSearch) {
      config.tools = [{ googleSearch: {} }];
    }

    // Call generateContentStream
    const responseStream = await ai.models.generateContentStream({
      model: "gemini-3.6-flash",
      contents: formattedContents,
      config,
    });

    let groundingMetadata: any = null;

    for await (const chunk of responseStream) {
      if (chunk.text) {
        res.write(`data: ${JSON.stringify({ text: chunk.text })}\n\n`);
      }

      // Check for grounding search metadata
      const candidateGrounding = chunk.candidates?.[0]?.groundingMetadata;
      if (candidateGrounding) {
        groundingMetadata = candidateGrounding;
      }
    }

    // Send final grounding metadata chunk if present
    if (groundingMetadata?.groundingChunks) {
      const sources = groundingMetadata.groundingChunks.map((chunk: any) => ({
        title: chunk.web?.title || "Web Source",
        uri: chunk.web?.uri || "",
      })).filter((s: any) => s.uri);

      if (sources.length > 0) {
        res.write(`data: ${JSON.stringify({ groundingSources: sources })}\n\n`);
      }
    }

    res.write(`data: [DONE]\n\n`);
    res.end();
  } catch (error: any) {
    console.error("Stream error:", error);
    res.write(`data: ${JSON.stringify({ error: error.message || "Failed to generate AI response" })}\n\n`);
    res.end();
  }
});

// Text-to-Speech Endpoint using Gemini TTS
app.post("/api/tts", async (req, res) => {
  if (!ai) {
    res.status(500).json({ error: "Gemini API Key missing" });
    return;
  }

  const { text, voiceName = "Kore" } = req.body;

  if (!text) {
    res.status(400).json({ error: "Text parameter is required" });
    return;
  }

  try {
    // Sanitize text length for TTS
    const truncatedText = text.length > 1500 ? text.slice(0, 1500) + "..." : text;

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-tts-preview",
      contents: [{ parts: [{ text: `Speak clearly and naturally: ${truncatedText}` }] }],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voiceName || "Kore" },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

    if (base64Audio) {
      res.json({ audio: base64Audio, mimeType: "audio/pcm;rate=24000" });
    } else {
      res.status(500).json({ error: "Failed to generate audio output" });
    }
  } catch (err: any) {
    console.error("TTS generation error:", err);
    res.status(500).json({ error: err.message || "TTS error" });
  }
});

// Interactive Quiz / Flashcards Generator Endpoint
app.post("/api/generate-quiz", async (req, res) => {
  if (!ai) {
    res.status(500).json({ error: "Gemini API Key missing" });
    return;
  }

  const { topic = "General Science", count = 5, difficulty = "Medium" } = req.body;

  try {
    const prompt = `Generate a ${count}-question interactive multiple-choice quiz and study flashcards on the topic: "${topic}". Difficulty level: ${difficulty}.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            summary: { type: Type.STRING },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.INTEGER },
                  question: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  correctIndex: { type: Type.INTEGER },
                  explanation: { type: Type.STRING },
                },
                required: ["id", "question", "options", "correctIndex", "explanation"],
              },
            },
            flashcards: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  front: { type: Type.STRING },
                  back: { type: Type.STRING },
                },
                required: ["front", "back"],
              },
            },
          },
          required: ["title", "summary", "questions", "flashcards"],
        },
      },
    });

    const jsonStr = response.text || "{}";
    const data = JSON.parse(jsonStr);
    res.json(data);
  } catch (err: any) {
    console.error("Quiz generation error:", err);
    res.status(500).json({ error: err.message || "Failed to generate quiz" });
  }
});

// Serve frontend with Vite middleware in dev, static files in production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`NovaMind AI Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
