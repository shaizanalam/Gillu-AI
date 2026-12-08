"use client";

import {
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { motion } from "framer-motion";
import {
  ArrowUp,
  BarChart3,
  ChevronDown,
  Gamepad2,
  Globe,
  Paperclip,
  Smartphone,
  Zap,
} from "lucide-react";

export const MODES = [
  { id: "mobile", label: "Mobile app", icon: Smartphone },
  { id: "web", label: "Web app", icon: Globe },
  { id: "dashboard", label: "Dashboard", icon: BarChart3 },
  { id: "game", label: "Game", icon: Gamepad2 },
] as const;

export const SPEEDS = ["Turbo", "Balanced", "Deep"] as const;

export type PromptSubmitMeta = {
  mode: string;
  speed: string;
  files: File[];
};

export type PromptComposerProps = {
  placeholder?: string;
  onSubmit?: (text: string, meta: PromptSubmitMeta) => void;
  value?: string;
  onValueChange?: (val: string) => void;
  onTyping?: () => void;
  ariaLabelledBy?: string;
  layoutId?: string;
  hintTone?: "light" | "dark";
  inputRef?: RefObject<HTMLTextAreaElement | null>;
  formRef?: RefObject<HTMLFormElement | null>;
  sendRef?: RefObject<HTMLButtonElement | null>;
  children?: ReactNode;
};

export function PromptComposer({
  placeholder = "Describe what you want to build...",
  onSubmit,
  value,
  onValueChange,
  onTyping,
  ariaLabelledBy,
  layoutId,
  hintTone = "dark",
  inputRef: externalInputRef,
  formRef: externalFormRef,
  sendRef: externalSendRef,
  children,
}: PromptComposerProps) {
  const [internalText, setInternalText] = useState("");
  const text = value !== undefined ? value : internalText;
  const setText = (next: string) => {
    if (value === undefined) setInternalText(next);
    onValueChange?.(next);
  };

  const [mode, setMode] = useState<string>("mobile");
  const [speedIdx, setSpeedIdx] = useState(0);
  const [files, setFiles] = useState<File[]>([]);
  const fallbackInputRef = useRef<HTMLTextAreaElement>(null);
  const fallbackFormRef = useRef<HTMLFormElement>(null);
  const fallbackSendRef = useRef<HTMLButtonElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const textareaRef = externalInputRef ?? fallbackInputRef;
  const formRef = externalFormRef ?? fallbackFormRef;
  const sendRef = externalSendRef ?? fallbackSendRef;
  const speed = SPEEDS[speedIdx];

  const handleSend = (e?: FormEvent) => {
    e?.preventDefault();
    const v = text.trim();
    if (!v) return;
    onSubmit?.(v, { mode, speed, files });
    setText("");
    setFiles([]);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <motion.div
      layoutId={layoutId}
      transition={{ type: "spring", stiffness: 320, damping: 32 }}
      className="flex w-full max-w-[680px] flex-col items-center"
    >
      <form
        ref={formRef}
        onSubmit={handleSend}
        className="pointer-events-auto relative flex w-full flex-col rounded-[22px] border border-white/15 bg-[#111622]/85 p-3.5 shadow-[0_24px_48px_-16px_rgba(0,0,0,.75),inset_0_1px_0_rgba(255,255,255,.12)] backdrop-blur-xl"
      >
        <textarea
          ref={textareaRef}
          rows={2}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          onClick={onTyping}
          placeholder={placeholder}
          aria-labelledby={ariaLabelledBy}
          className="min-h-[58px] max-h-[140px] w-full resize-none bg-transparent px-1.5 pt-0.5 text-[15px] leading-relaxed text-zinc-100 outline-none placeholder:text-zinc-400/75"
        />
        {files.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-1.5 px-1">
            {files.map((file, idx) => (
              <span
                key={`${file.name}-${idx}`}
                className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/10 px-2 py-0.5 text-[11.5px] text-zinc-200"
              >
                {file.name}
                <button
                  type="button"
                  onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                  className="ml-0.5 text-zinc-400 hover:text-white"
                  aria-label={`Remove ${file.name}`}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {MODES.map((m) => {
              const Icon = m.icon;
              const active = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[12px] font-medium transition-colors ${
                    active
                      ? "border-white/25 bg-white/15 text-white shadow-sm"
                      : "border-white/10 bg-white/[0.04] text-zinc-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 ${active ? "text-sky-300" : "text-zinc-400"}`} />
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSpeedIdx((i) => (i + 1) % SPEEDS.length)}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[12px] font-medium text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
              title="Switch speed mode"
            >
              <Zap className="h-3.5 w-3.5 text-sky-400" />
              <span>{speed}</span>
              <ChevronDown className="h-3 w-3 text-zinc-400" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => {
                const picked = Array.from(e.target.files ?? []);
                if (picked.length) setFiles((prev) => [...prev, ...picked]);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Attach file"
              className="grid h-8 w-8 place-items-center rounded-lg text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
            >
              <Paperclip className="h-4 w-4" />
            </button>
            <motion.button
              ref={sendRef}
              type="submit"
              disabled={!text.trim()}
              aria-label="Send"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.92 }}
              animate={{
                backgroundColor: text.trim() ? "#c8dce8" : "rgba(200,220,232,.45)",
              }}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-[#0b1926] shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#111622]"
            >
              <ArrowUp className="h-4 w-4 stroke-[2.25]" />
            </motion.button>
          </div>
        </div>
        {children}
      </form>
      <p
        className={`m-0 mt-3 flex items-center gap-1.5 text-[12px] ${
          hintTone === "light" ? "text-zinc-400" : "text-[#0b4757]/80"
        }`}
      >
        <kbd
          className={`rounded border px-1.5 py-0.5 font-sans text-[11px] font-medium ${
            hintTone === "light"
              ? "border-white/15 bg-white/10 text-zinc-200"
              : "border-[#0b4757]/25 bg-white/45 text-[#06303b]"
          }`}
        >
          Enter
        </kbd>
        <span>to build /</span>
        <kbd
          className={`rounded border px-1.5 py-0.5 font-sans text-[11px] font-medium ${
            hintTone === "light"
              ? "border-white/15 bg-white/10 text-zinc-200"
              : "border-[#0b4757]/25 bg-white/45 text-[#06303b]"
          }`}
        >
          Shift
        </kbd>
        <span>+</span>
        <kbd
          className={`rounded border px-1.5 py-0.5 font-sans text-[11px] font-medium ${
            hintTone === "light"
              ? "border-white/15 bg-white/10 text-zinc-200"
              : "border-[#0b4757]/25 bg-white/45 text-[#06303b]"
          }`}
        >
          Enter
        </kbd>
        <span>for a new line</span>
      </p>
    </motion.div>
  );
}
