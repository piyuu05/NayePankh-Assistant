import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Bot, User, Sparkles, MessageCircle, RefreshCw, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Message {
  id: number;
  role: "user" | "assistant";
  content: string;
  animating?: boolean;
}

const SUGGESTED_PROMPTS = [
  "How can I volunteer with NayePankh?",
  "What programs do you run for youth?",
  "How can I donate and get 80G benefits?",
  "Tell me about upcoming events",
  "Can I volunteer remotely?",
  "What certificate do volunteers get?",
];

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
  const isEmpty = msg.content === "";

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
        {isEmpty ? (
          <TypingDots />
        ) : (
          <>
            {msg.content}
            {msg.animating && (
              <span className="inline-block w-0.5 h-3.5 bg-primary/70 ml-0.5 animate-pulse align-middle" />
            )}
          </>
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
        "Namaste! 🙏 I'm the NayePankh AI Assistant, powered by Google Gemini. Ask me anything about volunteering, donations, programs, events, and more!",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState<number | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const animationRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Cleanup animation on unmount
  useEffect(() => {
    return () => {
      if (animationRef.current) clearTimeout(animationRef.current);
    };
  }, []);

  const animateText = useCallback((msgId: number, fullText: string) => {
    const words = fullText.split(" ");
    let wordIndex = 0;

    const addWord = () => {
      if (wordIndex >= words.length) {
        // Animation complete — remove cursor
        setMessages((prev) =>
          prev.map((m) => (m.id === msgId ? { ...m, animating: false } : m))
        );
        setIsLoading(false);
        inputRef.current?.focus();
        return;
      }

      const chunk = words.slice(0, wordIndex + 1).join(" ");
      setMessages((prev) =>
        prev.map((m) => (m.id === msgId ? { ...m, content: chunk } : m))
      );
      wordIndex++;

      // Vary speed: faster for short words, slightly slower for longer ones
      const delay = words[wordIndex - 1].length > 6 ? 55 : 35;
      animationRef.current = setTimeout(addWord, delay);
    };

    addWord();
  }, []);

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || isLoading) return;

      setShowSuggestions(false);
      setError(null);
      setInput("");

      // Add user message
      setMessages((prev) => [
        ...prev,
        { id: Date.now(), role: "user", content: trimmed },
      ]);

      // Add placeholder for assistant (shows typing dots)
      const assistantMsgId = Date.now() + 1;
      setMessages((prev) => [
        ...prev,
        { id: assistantMsgId, role: "assistant", content: "", animating: true },
      ]);
      setIsLoading(true);

      try {
        // Create conversation on first message
        let convId = conversationId;
        if (!convId) {
          const convRes = await fetch("/api/gemini/conversations", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title: trimmed.slice(0, 60) }),
          });
          if (!convRes.ok) throw new Error("Failed to create conversation");
          const convData = await convRes.json();
          convId = convData.id as number;
          setConversationId(convId);
        }

        // Send message and get full response
        const msgRes = await fetch(
          `/api/gemini/conversations/${convId}/messages`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ content: trimmed }),
          }
        );

        const data = await msgRes.json();

        if (!msgRes.ok || data.error) {
          throw new Error(data.error ?? `Server error ${msgRes.status}`);
        }

        const responseText: string = data.content ?? "";

        // Start word-by-word animation (isLoading stays true until done)
        animateText(assistantMsgId, responseText);
      } catch (err: unknown) {
        setIsLoading(false);
        // Remove the empty placeholder
        setMessages((prev) => prev.filter((m) => m.id !== assistantMsgId));

        const msg =
          err instanceof Error ? err.message : "Something went wrong. Please try again.";
        setError(msg);
        inputRef.current?.focus();
      }
    },
    [isLoading, conversationId, animateText]
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const handleReset = () => {
    if (animationRef.current) clearTimeout(animationRef.current);
    setMessages([
      {
        id: Date.now(),
        role: "assistant",
        content:
          "Namaste! 🙏 I'm the NayePankh AI Assistant, powered by Google Gemini. Ask me anything about volunteering, donations, programs, events, and more!",
      },
    ]);
    setConversationId(null);
    setShowSuggestions(true);
    setError(null);
    setIsLoading(false);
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
                  <span
                    className={`w-2 h-2 rounded-full flex-shrink-0 ${
                      isLoading ? "bg-amber-300 animate-pulse" : "bg-green-300"
                    }`}
                  />
                  {isLoading ? "Thinking…" : "Online — powered by Gemini"}
                </div>
              </div>
              <button
                onClick={handleReset}
                title="Start new conversation"
                className="p-2 rounded-lg hover:bg-white/10 transition-colors"
              >
                <RefreshCw className="w-4 h-4 text-white/70" />
              </button>
              <MessageCircle className="w-5 h-5 text-white/40" />
            </div>

            {/* Messages */}
            <div className="h-96 md:h-[460px] overflow-y-auto p-5 space-y-4 bg-gray-50/50">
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
                    <span className="flex-1">{error}</span>
                    <button
                      className="text-red-400 hover:text-red-600 flex-shrink-0"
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
                  <p className="text-xs text-muted-foreground mb-2 font-medium">
                    Suggested questions:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {SUGGESTED_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        onClick={() => sendMessage(prompt)}
                        disabled={isLoading}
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
                disabled={isLoading}
                placeholder="Ask me anything about NayePankh…"
                data-testid="input-chat-message"
                className="flex-1 px-4 py-2.5 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring transition-shadow disabled:opacity-50 min-w-0"
              />
              <Button
                onClick={() => sendMessage(input)}
                disabled={!input.trim() || isLoading}
                data-testid="button-send-message"
                className="rounded-xl px-4 flex-shrink-0"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <p className="text-center text-xs text-muted-foreground mt-4">
            AI responses are generated by Google Gemini. For urgent queries, contact us at{" "}
            <a href="mailto:info@nayepankh.org" className="text-primary hover:underline">
              info@nayepankh.org
            </a>
          </p>
        </motion.div>
      </div>
    </section>
  );
}
