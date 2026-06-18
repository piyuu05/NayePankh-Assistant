import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Bot, User, Sparkles, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Message {
  id: number;
  role: "user" | "bot";
  text: string;
}

const quickReplies = [
  "How can I volunteer?",
  "How to donate?",
  "What programs do you run?",
  "Tell me about NayePankh",
];

function getBotResponse(input: string): string {
  const q = input.toLowerCase();

  if (q.includes("volunteer") || q.includes("join") || q.includes("sign up")) {
    return "Volunteering with NayePankh is simple! Fill out the Volunteer Registration Form on this page. We welcome people from all backgrounds — teachers, tech professionals, students, and more. Our volunteers commit 4–8 hours per week and can choose weekday or weekend slots. You'll receive a welcome kit and training before you begin!";
  }
  if (q.includes("donat") || q.includes("money") || q.includes("fund") || q.includes("contribut")) {
    return "Thank you for your generosity! You can donate via:\n\n• UPI: nayepankh@upi\n• Bank Transfer: HDFC Bank, A/C: 1234567890, IFSC: HDFC0001234\n• Online: Visit our Donate section below\n\nAll donations above ₹500 are eligible for 80G tax exemption. Your ₹500 funds one month of education for a child!";
  }
  if (q.includes("program") || q.includes("activit") || q.includes("education") || q.includes("course") || q.includes("what do you do")) {
    return "NayePankh runs several impactful programs:\n\n1. Shiksha Yatra – Free tutoring for Class 6–12 students\n2. Digital Disha – Computer literacy for underprivileged youth\n3. Aakar Mentorship – 1-on-1 mentoring with industry professionals\n4. Swabhimaan Scholarship – Merit-based financial support\n5. Community Camps – Monthly health, hygiene & life skills camps\n\nAll programs are free for beneficiaries.";
  }
  if (q.includes("nayepankh") || q.includes("about") || q.includes("who are you") || q.includes("tell me")) {
    return "NayePankh Foundation (meaning 'New Wings') was founded in 2015 with a simple belief — every child deserves the chance to soar. We work with underprivileged youth across 8 cities in India, running education, mentorship, and community programs. So far, we've empowered 5,000+ youth, partnered with 50+ corporates, and disbursed over ₹2 crore in scholarships and support.";
  }
  if (q.includes("event") || q.includes("camp") || q.includes("workshop") || q.includes("upcoming")) {
    return "Our upcoming events include:\n\n• Annual Education Camp – July 15, Delhi\n• Youth Leadership Workshop – Aug 3, Mumbai\n• Tree Plantation Drive – Aug 20, Bangalore\n• Skill Development Bootcamp – Sep 5, Pune\n\nScroll to the Events section to register for any of these!";
  }
  if (q.includes("contact") || q.includes("reach") || q.includes("email") || q.includes("phone") || q.includes("address")) {
    return "You can reach us at:\n\n• Email: info@nayepankh.org\n• Phone: +91-98765-43210\n• Address: 42, Lajpat Nagar, New Delhi – 110024\n\nOur team responds within 24 hours on working days. You can also use the Contact form at the bottom of this page!";
  }
  if (q.includes("tax") || q.includes("80g") || q.includes("exemption") || q.includes("receipt")) {
    return "Yes! All donations to NayePankh Foundation are eligible for 80G tax exemption under the Income Tax Act. You will receive a donation receipt via email within 48 hours. For amounts above ₹10,000, we also provide Form 10BE annually. Please share your PAN number while donating for tax purposes.";
  }
  if (q.includes("certificate") || q.includes("certif") || q.includes("document")) {
    return "All volunteers who complete at least 3 months of active service receive:\n\n• An official Volunteer Certificate from NayePankh Foundation\n• Letter of Recommendation (on request, after 6 months)\n• A digital badge for your LinkedIn profile\n• Priority registration for future programs\n\nCertificates are also available for short-term event volunteers (min. 8 hours).";
  }
  if (q.includes("remote") || q.includes("online") || q.includes("work from home") || q.includes("virtual")) {
    return "Absolutely! We have many remote volunteering opportunities:\n\n• Online tutoring via Zoom/Google Meet\n• Content creation and social media management\n• Fundraising and donor outreach\n• Curriculum development and research\n• Translation and accessibility support\n\nRemote volunteers are equally valued and receive the same recognition as on-ground volunteers!";
  }
  if (q.includes("hi") || q.includes("hello") || q.includes("hey") || q.includes("hola") || q.includes("namaste")) {
    return "Namaste! Welcome to NayePankh AI Assistant. I'm here to help you learn about our volunteering opportunities, donation process, education programs, and more. How can I assist you today?";
  }
  if (q.includes("thank") || q.includes("thanks") || q.includes("shukriya")) {
    return "Thank you for your kind words! It's people like you who make our mission possible. Is there anything else I can help you with? Together, we can give wings to more dreams.";
  }

  return "Thank you for your question! Our AI assistant is learning more each day. For detailed information on that topic, please reach out to us at info@nayepankh.org or call +91-98765-43210. You can also try asking about: volunteering, donations, our programs, upcoming events, or tax benefits.";
}

export function ChatbotSection() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 0,
      role: "bot",
      text: "Namaste! I'm the NayePankh AI Assistant. I can help you with volunteering, donations, our education programs, events, and more. How can I assist you today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showQuickReplies, setShowQuickReplies] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const sendMessage = (text: string) => {
    if (!text.trim()) return;
    setShowQuickReplies(false);

    const userMsg: Message = { id: Date.now(), role: "user", text: text.trim() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    setTimeout(() => {
      const botReply: Message = {
        id: Date.now() + 1,
        role: "bot",
        text: getBotResponse(text),
      };
      setIsTyping(false);
      setMessages((prev) => [...prev, botReply]);
    }, 1000 + Math.random() * 800);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <section id="chatbot" className="py-24 bg-gradient-to-b from-white to-emerald-50/40">
      <div className="container mx-auto px-4 md:px-6">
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
            Get instant answers about volunteering, donations, programs, and more.
          </p>
          <div className="inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-sm font-medium">
            <Sparkles className="w-4 h-4" />
            Powered by Gemini AI — Advanced Version Coming Soon
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="max-w-3xl mx-auto"
        >
          <div className="rounded-3xl border border-border/60 bg-white shadow-xl overflow-hidden">
            {/* Chat Header */}
            <div className="flex items-center gap-3 px-6 py-4 bg-primary text-white">
              <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <div className="font-semibold">NayePankh Assistant</div>
                <div className="text-xs text-white/70 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-green-300 inline-block" />
                  Online — typically replies instantly
                </div>
              </div>
              <div className="ml-auto">
                <MessageCircle className="w-5 h-5 text-white/50" />
              </div>
            </div>

            {/* Messages */}
            <div className="h-96 overflow-y-auto p-6 space-y-4 bg-gray-50/50">
              <AnimatePresence initial={false}>
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.3 }}
                    className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center ${
                        msg.role === "bot"
                          ? "bg-primary text-white"
                          : "bg-accent text-white"
                      }`}
                    >
                      {msg.role === "bot" ? (
                        <Bot className="w-4 h-4" />
                      ) : (
                        <User className="w-4 h-4" />
                      )}
                    </div>
                    <div
                      className={`max-w-[75%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-line ${
                        msg.role === "user"
                          ? "bg-primary text-white rounded-tr-sm"
                          : "bg-white text-foreground border border-border/60 rounded-tl-sm shadow-sm"
                      }`}
                      data-testid={`message-${msg.role}-${msg.id}`}
                    >
                      {msg.text}
                    </div>
                  </motion.div>
                ))}

                {isTyping && (
                  <motion.div
                    key="typing"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex gap-3"
                  >
                    <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center flex-shrink-0">
                      <Bot className="w-4 h-4" />
                    </div>
                    <div className="bg-white border border-border/60 rounded-2xl rounded-tl-sm px-5 py-3 shadow-sm">
                      <div className="flex gap-1 items-center h-4">
                        <span className="w-2 h-2 rounded-full bg-primary/40 animate-bounce [animation-delay:0ms]" />
                        <span className="w-2 h-2 rounded-full bg-primary/40 animate-bounce [animation-delay:150ms]" />
                        <span className="w-2 h-2 rounded-full bg-primary/40 animate-bounce [animation-delay:300ms]" />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Replies */}
            <AnimatePresence>
              {showQuickReplies && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="px-6 py-3 border-t border-border/50 bg-white"
                >
                  <p className="text-xs text-muted-foreground mb-2 font-medium">Suggested questions:</p>
                  <div className="flex flex-wrap gap-2">
                    {quickReplies.map((reply) => (
                      <button
                        key={reply}
                        onClick={() => sendMessage(reply)}
                        data-testid={`quick-reply-${reply.replace(/\s+/g, "-").toLowerCase()}`}
                        className="text-xs px-3 py-1.5 rounded-full border border-primary/30 text-primary bg-primary/5 hover:bg-primary hover:text-white transition-colors font-medium"
                      >
                        {reply}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Input */}
            <div className="px-4 py-4 border-t border-border/50 bg-white flex gap-3">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask me anything about NayePankh..."
                data-testid="input-chat-message"
                className="flex-1 px-4 py-2.5 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring transition-shadow"
              />
              <Button
                onClick={() => sendMessage(input)}
                disabled={!input.trim() || isTyping}
                data-testid="button-send-message"
                className="rounded-xl px-4"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
