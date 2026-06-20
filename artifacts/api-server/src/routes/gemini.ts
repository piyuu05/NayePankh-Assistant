import { Router, type IRouter } from "express";
import { eq, asc } from "drizzle-orm";
import { db, conversationsTable, messagesTable } from "@workspace/db";
import { CreateGeminiConversationBody, SendGeminiMessageBody } from "@workspace/api-zod";
import { ai, GEMINI_MODEL, SYSTEM_PROMPT } from "../lib/gemini";

const router: IRouter = Router();

router.post("/gemini/conversations", async (req, res): Promise<void> => {
  const parsed = CreateGeminiConversationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [conversation] = await db
    .insert(conversationsTable)
    .values({ title: parsed.data.title })
    .returning();

  req.log.info({ conversationId: conversation.id }, "Created conversation");
  res.status(201).json(conversation);
});

router.get("/gemini/conversations", async (req, res): Promise<void> => {
  const conversations = await db
    .select()
    .from(conversationsTable)
    .orderBy(asc(conversationsTable.createdAt));
  res.json(conversations);
});

router.get("/gemini/conversations/:id/messages", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid conversation id" });
    return;
  }
  const msgs = await db
    .select()
    .from(messagesTable)
    .where(eq(messagesTable.conversationId, id))
    .orderBy(asc(messagesTable.createdAt));
  res.json(msgs);
});

// Returns full JSON response (proxy-safe), frontend animates typing effect
router.post("/gemini/conversations/:id/messages", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const conversationId = parseInt(raw, 10);
  if (isNaN(conversationId)) {
    res.status(400).json({ error: "Invalid conversation id" });
    return;
  }

  const parsed = SendGeminiMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [conv] = await db
    .select()
    .from(conversationsTable)
    .where(eq(conversationsTable.id, conversationId));
  if (!conv) {
    res.status(404).json({ error: "Conversation not found" });
    return;
  }

  // Save user message
  await db.insert(messagesTable).values({
    conversationId,
    role: "user",
    content: parsed.data.content,
  });

  // Load full conversation history for context
  const history = await db
    .select()
    .from(messagesTable)
    .where(eq(messagesTable.conversationId, conversationId))
    .orderBy(asc(messagesTable.createdAt));

  // Map to Gemini format (assistant -> model)
  const contents = history.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  try {
    const result = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        maxOutputTokens: 8192,
      },
    });

    const responseText = result.text ?? "";

    // Save assistant message
    await db.insert(messagesTable).values({
      conversationId,
      role: "assistant",
      content: responseText,
    });

    req.log.info({ conversationId, length: responseText.length }, "Gemini response complete");
    res.json({ content: responseText });
  } catch (err: unknown) {
    req.log.error({ err }, "Gemini error");

    let userMessage = "AI response failed. Please try again.";
    if (err instanceof Error) {
      const msg = err.message;
      if (msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED") || msg.includes("quota")) {
        userMessage = "Gemini API quota exceeded. Please check your plan at https://aistudio.google.com and try again.";
      } else if (msg.includes("503") || msg.includes("UNAVAILABLE")) {
        userMessage = "Gemini is temporarily unavailable due to high demand. Please try again in a moment.";
      } else if (msg.includes("404") || msg.includes("NOT_FOUND")) {
        userMessage = "AI model not available. Please contact support.";
      } else if (msg.includes("401") || msg.includes("403") || msg.includes("API_KEY")) {
        userMessage = "Invalid Gemini API key. Please check your GEMINI_API_KEY secret.";
      }
    }
    res.status(500).json({ error: userMessage });
  }
});

export default router;
