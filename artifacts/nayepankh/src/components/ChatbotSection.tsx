import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Send, Bot, User, Sparkles, RefreshCw, AlertCircle, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Message {
  id: number;
  role: "user" | "assistant";
  content: string;
  animating?: boolean;
}

let _msgIdCounter = 1;
function nextMsgId() { return _msgIdCounter++; }

const SUGGESTED_PROMPTS = [
  "What is Artificial Intelligence?",
  "How can I volunteer with NayePankh?",
  "What certificate do volunteers get?",
  "How do NGOs help students?",
  "What programs does NayePankh run?",
  "Explain machine learning simply",
  "How can I donate?",
  "Capital of India?",
];

function TypingDots() {
  return (
    <span className="inline-flex gap-1 items-center h-4">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-primary/60 animate-bounce"
          style={{ animationDelay: `${i * 160}ms`, animationDuration: "0.9s" }}
        />
      ))}
    </span>
  );
}

/** Render markdown safely for chat bubbles */
function MarkdownContent({ content }: { content: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        p: ({ children }) => <p className="mb-1.5 last:mb-0">{children}</p>,
        strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
        em: ({ children }) => <em className="italic">{children}</em>,
        ul: ({ children }) => (
          <ul className="list-disc list-inside space-y-0.5 mb-1.5 pl-1">{children}</ul>
        ),
        ol: ({ children }) => (
          <ol className="list-decimal list-inside space-y-0.5 mb-1.5 pl-1">{children}</ol>
        ),
        li: ({ children }) => <li className="leading-snug">{children}</li>,
        h1: ({ children }) => (
          <h1 className="text-base font-bold mb-1 mt-1">{children}</h1>
        ),
        h2: ({ children }) => (
          <h2 className="text-sm font-bold mb-1 mt-1">{children}</h2>
        ),
        h3: ({ children }) => (
          <h3 className="text-sm font-semibold mb-0.5 mt-1">{children}</h3>
        ),
        code: ({ children }) => (
          <code className="bg-black/10 rounded px-1 py-0.5 text-xs font-mono">
            {children}
          </code>
        ),
        blockquote: ({ children }) => (
          <blockquote className="border-l-2 border-primary/40 pl-3 italic opacity-80 mb-1.5">
            {children}
          </blockquote>
        ),
        a: ({ href, children }) => (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:opacity-80"
          >
            {children}
          </a>
        ),
      }}
    >
      {content}
    </ReactMarkdown>
  );
}

function MessageBubble({ msg }: { msg: Message }) {
  const isUser = msg.role === "user";
  const isEmpty = msg.content === "" && msg.animating;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.2 }}
      className={`flex gap-2.5 sm:gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}
    >
      {/* Avatar */}
      <div
        className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex-shrink-0 flex items-center justify-center shadow-sm mt-0.5 ${
          isUser ? "bg-amber-500 text-white" : "bg-primary text-white"
        }`}
      >
        {isUser ? (
          <User className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        ) : (
          <Bot className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        )}
      </div>

      {/* Bubble */}
      <div
        className={`max-w-[82%] sm:max-w-[78%] px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-2xl text-sm leading-relaxed ${
          isUser
            ? "bg-primary text-white rounded-tr-sm"
            : "bg-white text-foreground border border-border/50 rounded-tl-sm shadow-sm"
        }`}
      >
        {isEmpty ? (
          <TypingDots />
        ) : isUser ? (
          <span className="whitespace-pre-wrap break-words">{msg.content}</span>
        ) : (
          <div className="prose-like break-words">
            <MarkdownContent content={msg.content} />
            {msg.animating && msg.content && (
              <span className="inline-block w-0.5 h-3.5 bg-primary/60 ml-0.5 align-middle animate-pulse" />
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}

export function ChatbotSection() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: nextMsgId(),
      role: "assistant",
      content:
        "Namaste! 🙏 I'm the **NayePankh AI Assistant**, powered by Google Gemini.\n\nAsk me anything about:\n- Volunteering & internships\n- NayePankh programs & events\n- Education, careers, AI & technology\n- Donations & tax benefits\n\nHow can I help you today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState<number | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showScrollBtn, setShowScrollBtn] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const animationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inFlightRef = useRef(false); // prevent double-sends
  const convIdRef = useRef<number | null>(null); // stable ref for conv id

  // Keep convIdRef in sync with state
  useEffect(() => {
    convIdRef.current = conversationId;
  }, [conversationId]);

  const scrollToBottom = useCallback((smooth = true) => {
    messagesEndRef.current?.scrollIntoView({
      behavior: smooth ? "smooth" : "instant",
    });
  }, []);

  // Scroll when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Show scroll-to-bottom button when user scrolls up
  useEffect(() => {
    const el = scrollAreaRef.current;
    if (!el) return;
    const onScroll = () => {
      const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
      setShowScrollBtn(!atBottom);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (animationTimerRef.current) clearTimeout(animationTimerRef.current);
    };
  }, []);

  const animateText = useCallback((msgId: number, fullText: string) => {
    const words = fullText.split(/(\s+)/); // keep whitespace tokens
    let wordIndex = 0;

    const addWord = () => {
      if (wordIndex >= words.length) {
        setMessages((prev) =>
          prev.map((m) => (m.id === msgId ? { ...m, animating: false } : m))
        );
        inFlightRef.current = false;
        setIsLoading(false);
        inputRef.current?.focus();
        return;
      }

      const chunk = words.slice(0, wordIndex + 1).join("");
      setMessages((prev) =>
        prev.map((m) => (m.id === msgId ? { ...m, content: chunk } : m))
      );
      wordIndex++;

      // Speed: punctuation words slightly slower; short words faster
      const word = words[wordIndex - 1];
      const delay = /[.!?]$/.test(word.trim()) ? 70 : word.trim().length > 8 ? 45 : 28;
      animationTimerRef.current = setTimeout(addWord, delay);
    };

    addWord();
  }, []);

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || inFlightRef.current) return;

      // Mark in-flight synchronously to prevent double-send
      inFlightRef.current = true;
      setIsLoading(true);
      setShowSuggestions(false);
      setError(null);
      setInput("");

      const userMsgId = nextMsgId();
      const assistantMsgId = nextMsgId();

      setMessages((prev) => [
        ...prev,
        { id: userMsgId, role: "user", content: trimmed },
        { id: assistantMsgId, role: "assistant", content: "", animating: true },
      ]);

      try {
        // Create conversation on first message
        let convId = convIdRef.current;
        if (!convId) {
          const convRes = await fetch("/api/gemini/conversations", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title: trimmed.slice(0, 60) }),
          });
          if (!convRes.ok) throw new Error("Failed to start conversation");
          const convData = await convRes.json() as { id: number };
          convId = convData.id;
          convIdRef.current = convId;
          setConversationId(convId);
        }

        // Send message and get full response as JSON
        const msgRes = await fetch(
          `/api/gemini/conversations/${convId}/messages`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ content: trimmed }),
          }
        );

        const data = await msgRes.json() as { content?: string; error?: string };

        if (!msgRes.ok || data.error) {
          throw new Error(data.error ?? `Server error ${msgRes.status}`);
        }

        const responseText = data.content ?? "";

        // Animate word-by-word (inFlightRef stays true until animation ends)
        animateText(assistantMsgId, responseText);
      } catch (err: unknown) {
        inFlightRef.current = false;
        setIsLoading(false);
        // Replace empty placeholder with error state instead of blank bubble
        setMessages((prev) =>
          prev.filter((m) => m.id !== assistantMsgId)
        );
        const msg =
          err instanceof Error ? err.message : "Something went wrong. Please try again.";
        setError(msg);
        inputRef.current?.focus();
      }
    },
    [animateText]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const handleReset = () => {
    if (animationTimerRef.current) clearTimeout(animationTimerRef.current);
    inFlightRef.current = false;
    setMessages([
      {
        id: nextMsgId(),
        role: "assistant",
        content:
          "Namaste! 🙏 I'm the **NayePankh AI Assistant**, powered by Google Gemini.\n\nAsk me anything about:\n- Volunteering & internships\n- NayePankh programs & events\n- Education, careers, AI & technology\n- Donations & tax benefits\n\nHow can I help you today?",
      },
    ]);
    setConversationId(null);
    convIdRef.current = null;
    setShowSuggestions(true);
    setError(null);
    setIsLoading(false);
    setInput("");
  };

  return (
    <section id="chatbot" className="py-16 sm:py-24 bg-gradient-to-b from-white to-emerald-50/40">
      <div className="container mx-auto px-4 md:px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="text-center mb-10 sm:mb-12"
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-4">
            Ask Anything
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-3">
            NayePankh AI Assistant
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
            Get instant, intelligent answers about volunteering, NGOs, education, technology, and more.
          </p>
          <div className="inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-sm font-medium">
            <Sparkles className="w-4 h-4" />
            Powered by Google Gemini AI
          </div>
        </motion.div>

        {/* Chat window */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="max-w-3xl mx-auto"
        >
          <div className="rounded-2xl sm:rounded-3xl border border-border/60 bg-white shadow-xl overflow-hidden flex flex-col">
            {/* Header bar */}
            <div className="flex items-center gap-2.5 sm:gap-3 px-4 sm:px-5 py-3.5 sm:py-4 bg-primary text-white flex-shrink-0">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0">
                <Bot className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm sm:text-base truncate">NayePankh Assistant</div>
                <div className="text-xs text-white/70 flex items-center gap-1.5">
                  <span
                    className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                      isLoading ? "bg-amber-300 animate-pulse" : "bg-green-300"
                    }`}
                  />
                  {isLoading ? "Thinking…" : "Online · Powered by Gemini"}
                </div>
              </div>
              <button
                onClick={handleReset}
                title="Clear chat"
                className="p-2 rounded-lg hover:bg-white/10 transition-colors flex items-center gap-1.5 text-xs text-white/80 hover:text-white"
              >
                <RefreshCw className="w-4 h-4" />
                <span className="hidden sm:inline">Clear</span>
              </button>
            </div>

            {/* Messages area */}
            <div className="relative flex flex-col">
              <div
                ref={scrollAreaRef}
                className="h-80 sm:h-96 md:h-[440px] overflow-y-auto px-4 sm:px-5 py-4 space-y-3 sm:space-y-4 bg-gray-50/60"
              >
                <AnimatePresence initial={false}>
                  {messages.map((msg) => (
                    <MessageBubble key={msg.id} msg={msg} />
                  ))}
                </AnimatePresence>

                {/* Error banner */}
                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm"
                    >
                      <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                      <span className="flex-1">{error}</span>
                      <button
                        onClick={() => setError(null)}
                        className="text-red-400 hover:text-red-600 flex-shrink-0 text-base leading-none"
                        aria-label="Dismiss error"
                      >
                        ✕
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div ref={messagesEndRef} />
              </div>

              {/* Scroll-to-bottom button */}
              <AnimatePresence>
                {showScrollBtn && (
                  <motion.button
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    onClick={() => scrollToBottom()}
                    className="absolute bottom-3 right-4 w-8 h-8 rounded-full bg-white border border-border shadow-md flex items-center justify-center text-muted-foreground hover:text-primary transition-colors"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </motion.button>
                )}
              </AnimatePresence>
            </div>

            {/* Input bar */}
            <div className="px-3 sm:px-4 pt-3 pb-3 border-t border-border/50 bg-white flex gap-2 flex-shrink-0">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isLoading}
                placeholder="Ask me anything…"
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring transition-shadow disabled:opacity-50 min-w-0"
              />
              <Button
                onClick={() => sendMessage(input)}
                disabled={!input.trim() || isLoading}
                size="sm"
                className="rounded-xl px-3.5 py-2.5 h-auto flex-shrink-0"
              >
                <Send className="w-4 h-4" />
                <span className="sr-only">Send</span>
              </Button>
            </div>

            {/* Suggested prompts — below input */}
            <AnimatePresence>
              {showSuggestions && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="border-t border-border/40 bg-white px-3 sm:px-4 pt-2.5 pb-3 flex-shrink-0"
                >
                  <p className="text-[11px] text-muted-foreground mb-2 font-medium uppercase tracking-wide">
                    Try asking:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {SUGGESTED_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        onClick={() => sendMessage(prompt)}
                        disabled={isLoading}
                        className="text-[11px] sm:text-xs px-2.5 py-1 rounded-full border border-primary/25 text-primary bg-primary/5 hover:bg-primary hover:text-white transition-colors font-medium disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <p className="text-center text-xs text-muted-foreground mt-3 px-4">
            AI responses are generated by Google Gemini · For urgent queries contact{" "}
            <a
              href="mailto:info@nayepankh.org"
              className="text-primary hover:underline"
            >
              info@nayepankh.org
            </a>
          </p>
        </motion.div>
      </div>
    </section>
  );
}
