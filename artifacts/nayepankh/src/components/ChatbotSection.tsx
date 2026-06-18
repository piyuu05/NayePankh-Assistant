import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Bot, User, Sparkles, MessageCircle, RefreshCw, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Message {
  id: number;
  role: "user" | "assistant";
  content: string;
  streaming?: boolean;
}

const SUGGESTED_PROMPTS = [
  "How can I volunteer with NayePankh?",
  "What programs do you run for youth?",
  "How can I donate and get 80G benefits?",
  "Tell me about upcoming events",
  "Can I volunteer remotely?",
  "What certificate do volunteers get?",
];

const BASE_URL = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

async function createConversation(title: string): Promise<number> {
  const res = await fetch(`${BASE_URL}/api/gemini/conversations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });
  if (!res.ok) throw new Error("Failed to create conversation");
  const data = await res.json();
  return data.id as number;
}

function TypingDots() {
  return (
    <div className="flex gap-1 items-center h-5 px-1">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-2 h-2 rounded-full bg-primary/50 animate-bounce"
          style={{ animationDelay: `${i * 150}ms` }}
        />
      ))}
    </div>
  );
}

function MessageBubble({ msg }: { msg: Message }) {
  const isUser = msg.role === "user";
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.25 }}
      className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}
    >
      <div
        className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center shadow-sm ${
          isUser ? "bg-accent text-white" : "bg-primary text-white"
        }`}
      >
        {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
      </div>
      <div
        className={`max-w-[78%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
          isUser
            ? "bg-primary text-white rounded-tr-sm"
            : "bg-white text-foreground border border-border/60 rounded-tl-sm shadow-sm"
        }`}
      >
        {msg.streaming && msg.content === "" ? <TypingDots /> : msg.content}
        {msg.streaming && msg.content !== "" && (
          <span className="inline-block w-0.5 h-3.5 bg-primary/70 ml-0.5 animate-pulse align-middle" />
        )}
      </div>
    </motion.div>
  );
}

export function ChatbotSection() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 0,
      role: "assistant",
      content:
        "Namaste! 🙏 I'm the NayePankh AI Assistant, powered by Google Gemini. I can answer your questions about volunteering, donations, our education programs, events, and more. How can I help you today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [conversationId, setConversationId] = useState<number | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || isStreaming) return;

      setShowSuggestions(false);
      setError(null);
      setInput("");

      const userMsg: Message = { id: Date.now(), role: "user", content: trimmed };
      setMessages((prev) => [...prev, userMsg]);

      const streamingId = Date.now() + 1;
      setMessages((prev) => [
        ...prev,
        { id: streamingId, role: "assistant", content: "", streaming: true },
      ]);
      setIsStreaming(true);

      try {
        // Create conversation on first message
        let convId = conversationId;
        if (!convId) {
          convId = await createConversation(trimmed.slice(0, 60));
          setConversationId(convId);
        }

        abortRef.current = new AbortController();
        const res = await fetch(
          `${BASE_URL}/api/gemini/conversations/${convId}/messages`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ content: trimmed }),
            signal: abortRef.current.signal,
          }
        );

        if (!res.ok) {
          throw new Error(`Server error: ${res.status}`);
        }

        const reader = res.body?.getReader();
        const decoder = new TextDecoder();
        if (!reader) throw new Error("No response stream");

        let buffer = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";

          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            const json = line.slice(6).trim();
            if (!json) continue;
            try {
              const parsed = JSON.parse(json);
              if (parsed.error) {
                throw new Error(parsed.error);
              }
              if (parsed.done) {
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === streamingId ? { ...m, streaming: false } : m
                  )
                );
              } else if (parsed.content) {
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === streamingId
                      ? { ...m, content: m.content + parsed.content }
                      : m
                  )
                );
              }
            } catch {
              // skip malformed chunk
            }
          }
        }
      } catch (err: unknown) {
        if (err instanceof Error && err.name === "AbortError") return;
        const msg =
          err instanceof Error ? err.message : "Something went wrong. Please try again.";
        setError(msg);
        setMessages((prev) => prev.filter((m) => m.id !== streamingId));
      } finally {
        setIsStreaming(false);
        abortRef.current = null;
        inputRef.current?.focus();
      }
    },
    [isStreaming, conversationId]
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const handleReset = () => {
    abortRef.current?.abort();
    setMessages([
      {
        id: Date.now(),
        role: "assistant",
        content:
          "Namaste! 🙏 I'm the NayePankh AI Assistant, powered by Google Gemini. I can answer your questions about volunteering, donations, our education programs, events, and more. How can I help you today?",
      },
    ]);
    setConversationId(null);
    setShowSuggestions(true);
    setError(null);
    setIsStreaming(false);
    setInput("");
  };

  return (
    <section id="chatbot" className="py-24 bg-gradient-to-b from-white to-emerald-50/40">
      <div className="container mx-auto px-4 md:px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7 }}
          className="text-center mb-12"
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-4">
            Ask Anything
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            NayePankh AI Assistant
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Get instant, intelligent answers about volunteering, donations, programs, and more — powered by Google Gemini.
          </p>
          <div className="inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-sm font-medium">
            <Sparkles className="w-4 h-4" />
            Powered by Google Gemini AI
          </div>
        </motion.div>

        {/* Chat window */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="max-w-3xl mx-auto"
        >
          <div className="rounded-3xl border border-border/60 bg-white shadow-xl overflow-hidden flex flex-col">
            {/* Header bar */}
            <div className="flex items-center gap-3 px-5 py-4 bg-primary text-white flex-shrink-0">
              <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                <Bot className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold truncate">NayePankh Assistant</div>
                <div className="text-xs text-white/70 flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full flex-shrink-0 ${isStreaming ? "bg-amber-300 animate-pulse" : "bg-green-300"}`} />
                  {isStreaming ? "Thinking…" : "Online — powered by Gemini"}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleReset}
                  title="Start new conversation"
                  className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                >
                  <RefreshCw className="w-4 h-4 text-white/70" />
                </button>
                <MessageCircle className="w-5 h-5 text-white/40" />
              </div>
            </div>

            {/* Messages */}
            <div className="h-96 md:h-[460px] overflow-y-auto p-5 space-y-4 bg-gray-50/50 flex flex-col">
              <AnimatePresence initial={false}>
                {messages.map((msg) => (
                  <MessageBubble key={msg.id} msg={msg} />
                ))}
              </AnimatePresence>

              {/* Error banner */}
              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm"
                  >
                    <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <span>{error}</span>
                    <button
                      className="ml-auto text-red-400 hover:text-red-600"
                      onClick={() => setError(null)}
                    >
                      ✕
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              <div ref={messagesEndRef} />
            </div>

            {/* Suggested prompts */}
            <AnimatePresence>
              {showSuggestions && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="border-t border-border/50 bg-white px-5 py-3 flex-shrink-0"
                >
                  <p className="text-xs text-muted-foreground mb-2 font-medium">Suggested questions:</p>
                  <div className="flex flex-wrap gap-2">
                    {SUGGESTED_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        onClick={() => sendMessage(prompt)}
                        disabled={isStreaming}
                        className="text-xs px-3 py-1.5 rounded-full border border-primary/30 text-primary bg-primary/5 hover:bg-primary hover:text-white transition-colors font-medium disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Input bar */}
            <div className="px-4 py-4 border-t border-border/50 bg-white flex gap-3 flex-shrink-0">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isStreaming}
                placeholder="Ask me anything about NayePankh…"
                data-testid="input-chat-message"
                className="flex-1 px-4 py-2.5 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring transition-shadow disabled:opacity-50 min-w-0"
              />
              <Button
                onClick={() => sendMessage(input)}
                disabled={!input.trim() || isStreaming}
                data-testid="button-send-message"
                className="rounded-xl px-4 flex-shrink-0"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <p className="text-center text-xs text-muted-foreground mt-4">
            AI responses are generated by Google Gemini. For urgent queries, contact us directly at{" "}
            <a href="mailto:info@nayepankh.org" className="text-primary hover:underline">
              info@nayepankh.org
            </a>
          </p>
        </motion.div>
      </div>
    </section>
  );
}
