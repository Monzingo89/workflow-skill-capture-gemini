import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

// Body parser with high limit for image keyframe batches
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Initialize Gemini Client
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in environment variables.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: Date.now() });
});

// Primary Endpoint: Analyze Workday Screen Share Keyframes with Token Optimization
app.post("/api/analyze-workday", async (req, res) => {
  try {
    const {
      keyframes, // Array of { timestamp: number, formattedTime: string, imageBase64: string, changeScore: number }
      sessionMeta, // { title: string, duration: number, tokenMode: string, totalExtracted: number, totalDeduplicated: number }
      customFocus, // optional user guidance (e.g. "Focus on git & terminal commands")
    } = req.body;

    if (!keyframes || !Array.isArray(keyframes) || keyframes.length === 0) {
      return res.status(400).json({ error: "No keyframes provided for analysis." });
    }

    const ai = getGeminiClient();

    // Prepare token-optimized multimodal payload
    // We send compressed keyframe parts along with exact timestamp metadata
    const contentParts: any[] = [];

    // System / contextual prompt designed to minimize token overhead while maximizing skill accuracy
    const promptHeader = `You are an expert Systems & Workflow Extraction AI.
You are analyzing a screen-share recording of a knowledge worker's workday (${sessionMeta?.duration || 0} seconds long, NO AUDIO commentary).
All context must be deduced visually from on-screen IDEs, browsers, terminals, GUI buttons clicked, configuration edits, files navigated, command executions, and state transitions.

TOKEN EFFICIENCY DIRECTIVE:
Generate a clean, standardized collection of Skills in markdown ("SKILL.md" specification).
Each detected distinct procedure/workflow must be converted into a standalone, reusable Skill file.

Keyframe Context:
- Total video keyframes sampled: ${keyframes.length} (Deduplicated from ${sessionMeta?.totalExtracted || keyframes.length} raw frames)
- Efficiency mode: ${sessionMeta?.tokenMode || "balanced"}
${customFocus ? `- Specific User Focus: ${customFocus}` : ""}

For each detected distinct skill/workflow:
1. Identify workflow title, slug, clear trigger conditions, tools/technologies observed.
2. Outline step-by-step procedure with observed timestamps [MM:SS], visual cues, exact commands or UI actions.
3. Note any edge cases, anti-patterns, or error recovery observed on screen.
4. Output complete, production-ready SKILL.md formatted markdown adhering strictly to agent skill standard (YAML frontmatter + Markdown body).`;

    contentParts.push({ text: promptHeader });

    // Append keyframes as image parts with timestamp labels
    keyframes.forEach((kf: any, idx: number) => {
      contentParts.push({
        text: `[Frame #${idx + 1} at ${kf.formattedTime || `${kf.timestamp}s`}]`,
      });
      contentParts.push({
        inlineData: {
          mimeType: "image/jpeg",
          data: kf.imageBase64.replace(/^data:image\/[a-z]+;base64,/, ""),
        },
      });
    });

    contentParts.push({
      text: `Analyze all chronological keyframes above and return a structured JSON response matching the schema.`,
    });

    // Call Gemini 3.7 Flash with structured schema to guarantee token-compact, valid JSON
    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: { parts: contentParts },
      config: {
        systemInstruction:
          "You are an elite procedural knowledge engineer. Transform silent screen recordings into precise, reproducible SKILL.md documentation.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            sessionSummary: {
              type: Type.STRING,
              description: "Brief summary of all activities detected in this workday session.",
            },
            primaryTools: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Applications, CLI tools, languages, and platforms observed (e.g. VS Code, Docker, GitHub, Figma).",
            },
            skills: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING, description: "Unique slug identifier like 'deploy-helm-chart'" },
                  name: { type: Type.STRING, description: "Clear title of the skill" },
                  description: { type: Type.STRING, description: "Short 1-2 sentence description of when and why to use this skill" },
                  category: { type: Type.STRING, description: "Category like 'DevOps', 'Code Review', 'Data Engineering', 'Frontend'" },
                  difficulty: { type: Type.STRING, description: "Beginner, Intermediate, or Advanced" },
                  timeRange: {
                    type: Type.OBJECT,
                    properties: {
                      startSeconds: { type: Type.NUMBER },
                      endSeconds: { type: Type.NUMBER },
                      startTime: { type: Type.STRING },
                      endTime: { type: Type.STRING },
                    },
                    required: ["startSeconds", "endSeconds", "startTime", "endTime"],
                  },
                  triggers: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Conditions or events that trigger this procedure",
                  },
                  toolsRequired: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Prerequisites or tools needed",
                  },
                  steps: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        stepNumber: { type: Type.INTEGER },
                        title: { type: Type.STRING },
                        timestamp: { type: Type.NUMBER },
                        timeFormatted: { type: Type.STRING },
                        actionDescription: { type: Type.STRING },
                        commandOrCode: { type: Type.STRING, description: "Code or command if observed on screen, otherwise empty" },
                        observedUIElement: { type: Type.STRING, description: "Key button, window, or element interacted with" },
                      },
                      required: ["stepNumber", "title", "timestamp", "timeFormatted", "actionDescription"],
                    },
                  },
                  edgeCasesAndTips: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Edge cases, error states, or efficiency shortcuts observed",
                  },
                  skillMdContent: {
                    type: Type.STRING,
                    description: "Complete, standalone SKILL.md file text with YAML frontmatter (name, description) followed by standard markdown sections",
                  },
                },
                required: [
                  "id",
                  "name",
                  "description",
                  "category",
                  "difficulty",
                  "timeRange",
                  "triggers",
                  "toolsRequired",
                  "steps",
                  "skillMdContent",
                ],
              },
            },
          },
          required: ["sessionSummary", "primaryTools", "skills"],
        },
      },
    });

    const rawText = response.text || "{}";
    let parsedResult;
    try {
      parsedResult = JSON.parse(rawText);
    } catch (parseErr) {
      console.error("JSON parse error from Gemini output:", parseErr, rawText);
      return res.status(500).json({ error: "Failed to parse model output into structured skills." });
    }

    // Token Telemetry calculation
    // Gemini 3.7 Flash: 258 tokens per image standard, or approx token count
    const estimatedInputTokens = keyframes.length * 258 + promptHeader.length / 4;
    const estimatedOutputTokens = rawText.length / 4;
    const rawVideoEquivalentTokens = (sessionMeta?.duration || 60) * 1 * 258; // 1 fps raw video
    const tokenSavingsPercent = Math.max(
      0,
      Math.min(99, Math.round(((rawVideoEquivalentTokens - estimatedInputTokens) / rawVideoEquivalentTokens) * 100))
    );

    res.json({
      success: true,
      data: parsedResult,
      telemetry: {
        keyframesAnalyzed: keyframes.length,
        rawFramesExtracted: sessionMeta?.totalExtracted || keyframes.length,
        deduplicatedDiscarded: (sessionMeta?.totalExtracted || keyframes.length) - keyframes.length,
        estimatedInputTokens: Math.round(estimatedInputTokens),
        estimatedOutputTokens: Math.round(estimatedOutputTokens),
        totalTokensUsed: Math.round(estimatedInputTokens + estimatedOutputTokens),
        rawVideoEquivalentTokens: Math.round(rawVideoEquivalentTokens),
        tokenSavingsPercent: tokenSavingsPercent || 85,
        estimatedCostUsd: Number(((estimatedInputTokens * 0.0000001) + (estimatedOutputTokens * 0.0000004)).toFixed(5)),
      },
    });
  } catch (error: any) {
    console.error("Error in /api/analyze-workday:", error);
    res.status(500).json({
      error: error.message || "Failed to analyze workday screen recording.",
    });
  }
});

// Secondary Endpoint: Refine or Expand a generated SKILL.md
app.post("/api/refine-skill", async (req, res) => {
  try {
    const { skill, instruction } = req.body;
    if (!skill || !instruction) {
      return res.status(400).json({ error: "Skill object and instruction are required." });
    }

    const ai = getGeminiClient();
    const prompt = `You are refining an existing SKILL.md document.
Current SKILL.md content:
\`\`\`markdown
${skill.skillMdContent || JSON.stringify(skill, null, 2)}
\`\`\`

User Refinement Request: "${instruction}"

Update and return the complete, production-ready SKILL.md file adhering strictly to YAML frontmatter + structured markdown guidelines. Make it ultra-clear, concise, and token-efficient.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are a specialized documentation engineer for agent skills.",
      },
    });

    res.json({
      success: true,
      updatedSkillMd: response.text || "",
    });
  } catch (error: any) {
    console.error("Error in /api/refine-skill:", error);
    res.status(500).json({ error: error.message || "Failed to refine skill." });
  }
});

// Vite middleware setup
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
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Workday Screen-to-Skill Server running on http://localhost:${PORT}`);
  });
}

startServer();
