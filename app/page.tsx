"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles, Trash2 } from "lucide-react";
import { AquariumPrompt } from "@/components/ui/aquarium-prompt";
import { DarkAmbientBg } from "@/components/ui/dark-ambient-bg";
import { PromptComposer, type PromptSubmitMeta } from "@/components/ui/prompt-composer";

type ChatMessage = {
  id: number;
  role: "user" | "assistant";
  text: string;
  mode?: string;
  speed?: string;
  fileCount?: number;
};

export default function Home() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inChat = messages.length > 0;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isThinking]);

  const handleSubmit = (text: string, meta?: PromptSubmitMeta) => {
    const userMsg: ChatMessage = {
      id: Date.now(),
      role: "user",
      text,
      mode: meta?.mode,
      speed: meta?.speed,
      fileCount: meta?.files.length,
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsThinking(true);

    const modeLabel = meta?.mode ?? "mobile";
    const speedLabel = meta?.speed ?? "Turbo";
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: "assistant",
          text: `Got it — preparing a ${modeLabel} build in ${speedLabel} mode for: "${text}"`,
        },
      ]);
      setIsThinking(false);
    }, 650);
  };

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#050608]">
      <AnimatePresence mode="wait">
        {!inChat ? (
          <motion.div
            key="aquarium-stage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.03 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="h-full w-full"
          >
            <AquariumPrompt
              fullScreen
              fish={34}
              composerLayoutId="gillu-prompt-box"
              title="What's on your mind?"
              placeholder="Describe what you want to build..."
              onSubmit={handleSubmit}
            />
          </motion.div>
        ) : (
          <motion.section
            key="chat-stage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex h-full w-full flex-col items-center bg-[#050608]"
          >
            <DarkAmbientBg />

            <div className="relative z-10 flex h-full w-full max-w-[740px] flex-col px-4 py-5 sm:px-6 sm:py-7">
              <motion.header
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 360, damping: 28 }}
                className="mb-4 flex items-center justify-between"
              >
                <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-3.5 py-1.5 text-xs font-medium text-zinc-200 backdrop-blur-md">
                  <Sparkles className="h-3.5 w-3.5 text-sky-400" />
                  <span>Gillu AI</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsThinking(false);
                    setMessages([]);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-3.5 py-1.5 text-xs font-medium text-zinc-300 backdrop-blur-md transition hover:bg-white/10 hover:text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Clear</span>
                </button>
              </motion.header>

              <div className="flex-1 space-y-3 overflow-y-auto pr-1">
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 14, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm backdrop-blur-xl ${
                        msg.role === "user"
                          ? "border border-sky-400/20 bg-sky-500/15 text-zinc-100"
                          : "border border-white/10 bg-white/[0.06] text-zinc-200"
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{msg.text}</p>
                      {msg.role === "user" && (msg.mode || msg.speed || msg.fileCount) && (
                        <div className="mt-1.5 flex flex-wrap gap-1.5 text-[11px] text-zinc-400">
                          {msg.mode && (
                            <span className="rounded bg-white/10 px-1.5 py-0.5">{msg.mode}</span>
                          )}
                          {msg.speed && (
                            <span className="rounded bg-white/10 px-1.5 py-0.5">{msg.speed}</span>
                          )}
                          {msg.fileCount ? (
                            <span className="rounded bg-white/10 px-1.5 py-0.5">
                              {msg.fileCount} file(s)
                            </span>
                          ) : null}
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
                {isThinking && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex justify-start"
                  >
                    <div className="rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-2.5 text-sm text-zinc-400 backdrop-blur-xl">
                      Thinking...
                    </div>
                  </motion.div>
                )}
                <div ref={bottomRef} />
              </div>

              <div className="mt-4 flex w-full justify-center">
                <PromptComposer
                  layoutId="gillu-prompt-box"
                  hintTone="light"
                  placeholder="Continue the conversation..."
                  onSubmit={handleSubmit}
                />
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </main>
  );
}
