import React, { useState, useRef, useEffect } from "react";
import { base44 } from "../api/base44Client";
import { Button } from "../components/ui/button";
import { Send, User, Sparkles, Loader2, Trash2, Mic } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { motion } from "framer-motion";

function MessageBubble({ message, index }) {
  const isUser = message.role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: index * 0.03 }}
      className={`flex gap-3 px-2 ${isUser ? "justify-end" : "justify-start"}`}
    >
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center">
          <Sparkles className="w-4 h-4 text-blue-500" />
        </div>
      )}

      <div
        className={`max-w-[70%] px-4 py-3 rounded-2xl text-sm leading-relaxed
        ${
          isUser
            ? "bg-blue-600 text-white rounded-br-sm"
            : "bg-[#1f2937] text-gray-100 border border-gray-700 rounded-bl-sm"
        }`}
      >
        <ReactMarkdown>{message.content}</ReactMarkdown>
      </div>

      {isUser && (
        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white">
          <User className="w-4 h-4" />
        </div>
      )}
    </motion.div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex gap-2 px-4">
      <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center">
        <Sparkles className="w-4 h-4 text-blue-500" />
      </div>

      <div className="bg-[#1f2937] border border-gray-700 px-4 py-3 rounded-2xl flex gap-1">
        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-75" />
        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150" />
      </div>
    </div>
  );
}

export default function Home() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const sendMessage = async () => {
    const content = input.trim();
    if (!content || isLoading) return;

    const newMessages = [...messages, { role: "user", content }];
    setMessages(newMessages);
    setInput("");
    setIsLoading(true);

    const history = newMessages
      .slice(-10)
      .map((m) => `${m.role}: ${m.content}`)
      .join("\n");

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `
أنت مساعد ذكي.

- رد بشكل طبيعي ومختصر
- بدون تعريفات طويلة

المحادثة:
${history}
      `,
      add_context_from_internet: true,
    });

    setMessages((prev) => [
      ...prev,
      { role: "assistant", content: result },
    ]);

    setIsLoading(false);
  };

  return (
    <div className="flex h-screen bg-[#0f172a] text-white">

      {/* MAIN CHAT */}
      <div className="flex flex-col flex-1">

        {/* HEADER */}
        <div className="h-14 px-5 flex items-center justify-between border-b border-gray-800 bg-[#0f172a]">
          <h1 className="font-semibold">محادثة جديدة</h1>

          {messages.length > 0 && (
            <Button
              onClick={() => setMessages([])}
              variant="ghost"
              className="text-gray-300"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          )}
        </div>

        {/* CHAT AREA */}
        <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
          
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center text-gray-400">
              <div className="w-14 h-14 rounded-full bg-white flex items-center justify-center mb-3">
                <Sparkles className="text-blue-500" />
              </div>
              <h2 className="text-lg text-white">أهلًا بيك 👋</h2>
              <p className="text-sm mt-1">
                ابدأ محادثة جديدة واسأل أي حاجة
              </p>
            </div>
          )}

          {messages.map((msg, i) => (
            <MessageBubble key={i} message={msg} index={i} />
          ))}

          {isLoading && <TypingIndicator />}

          <div ref={messagesEndRef} />
        </div>

        {/* INPUT */}
        <div className="p-4 border-t border-gray-800 bg-[#0f172a]">
          <div className="flex items-center gap-2 bg-[#111827] px-3 py-2 rounded-2xl border border-gray-700">

            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="اكتب رسالتك..."
              className="flex-1 bg-transparent resize-none outline-none text-sm"
              rows={1}
            />

            <button className="p-2 text-gray-400">
              <Mic className="w-4 h-4" />
            </button>

            <button
              onClick={sendMessage}
              disabled={!input.trim() || isLoading}
              className="p-2 bg-blue-600 rounded-xl disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* RIGHT SIDEBAR */}
      <div className="w-72 border-l border-gray-800 bg-[#0b1220] p-4 hidden md:block">
        <div className="text-sm text-gray-400 mb-3">المحادثات</div>

        <div className="space-y-2">
          <div className="p-3 rounded-xl bg-[#111827] text-sm">
            محادثة جديدة
          </div>
        </div>

        <Button className="w-full mt-4 bg-blue-600">
          + محادثة جديدة
        </Button>
      </div>

    </div>
  );
}