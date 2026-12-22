"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { CircleNotch, PaperPlaneTilt, X } from "@phosphor-icons/react";

type Message = { from: "assistant" | "visitor" | "error"; text: string };

const MAX_QUESTION_LENGTH = 2000;

const welcome: Message = {
  from: "assistant",
  text: "Hi — I'm Nemo, Abhishek's portfolio assistant. Ask about the kinds of systems he builds, his open-source AI projects, skills, writing, or freelance availability.",
};

interface PersonalAssistantProps {
  open: boolean;
  onClose: () => void;
}

export function PersonalAssistant({ open, onClose }: PersonalAssistantProps) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([welcome]);
  const [isLoading, setIsLoading] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const timeoutRef = useRef<number | null>(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
      inputRef.current?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "auto" });
  }, [messages, isLoading]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      abortRef.current?.abort();
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = input.trim();
    if (!question || question.length > MAX_QUESTION_LENGTH || isLoading) return;

    const newMessages: Message[] = [...messages, { from: "visitor", text: question }];
    setMessages(newMessages);
    setInput("");
    setIsLoading(true);

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    timeoutRef.current = window.setTimeout(() => controller.abort(), 18_000);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMessages.filter((m) => m.from !== "error").slice(-20),
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`API responded with HTTP ${response.status}`);
      }

      const data = (await response.json()) as { reply?: unknown; error?: unknown };
      if (typeof data.error === "string" || typeof data.reply !== "string") {
        throw new Error(typeof data.error === "string" ? data.error : "Malformed reply");
      }

      const replyText = data.reply;
      setMessages((current) => [...current, { from: "assistant", text: replyText }]);
    } catch (error: unknown) {
      if (!isMountedRef.current) return;
      if (error instanceof Error && error.name === "AbortError") {
        console.warn("[PersonalAssistant] Chat request timed out.");
      } else {
        console.error("[PersonalAssistant] Chat request failed:", error);
      }
      setMessages((current) => [
        ...current,
        {
          from: "error",
          text: "I'm having trouble connecting to my network right now. Please try again later.",
        },
      ]);
    } finally {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
      setIsLoading(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label="Nemo portfolio assistant"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          onClose();
        }
      }}
      className="m-0 ml-auto h-dvh max-h-dvh w-[min(26rem,100vw)] border-l border-line-night bg-night p-0 text-on-night"
    >
      <div className="flex h-full flex-col">
        <header className="flex items-center justify-between border-b border-line-night px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span aria-hidden="true" className="h-2 w-2 bg-accent" />
            <div>
              <p className="text-sm font-medium text-on-night">Nemo</p>
              <p className="text-xs text-on-night-muted">
                Portfolio assistant — answers only about Abhishek
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close assistant"
            className="inline-flex h-8 w-8 items-center justify-center text-on-night-muted transition-colors duration-200 hover:text-on-night"
          >
            <X size={18} />
          </button>
        </header>

        <div
          className="flex-1 space-y-4 overflow-y-auto px-5 py-5"
          aria-live="polite"
        >
          {messages.map((message, index) => (
            <p
              key={`${message.from}-${index}`}
              className={
                message.from === "visitor"
                  ? "ml-auto max-w-[85%] border border-line-night-strong bg-night-2 px-3.5 py-2.5 text-sm leading-relaxed text-on-night"
                  : message.from === "error"
                    ? "max-w-[92%] text-sm leading-relaxed text-accent"
                    : "max-w-[92%] text-sm leading-relaxed text-on-night-muted"
              }
            >
              {message.text}
            </p>
          ))}
          {isLoading && (
            <div className="flex items-center gap-2 text-sm text-on-night-muted">
              <CircleNotch size={14} className="animate-spin" />
              <span>Thinking...</span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={submit} className="flex items-center gap-2 border-t border-line-night p-3">
          <label className="sr-only" htmlFor="assistant-question">
            Ask about Abhishek
          </label>
          <input
            ref={inputRef}
            id="assistant-question"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            maxLength={MAX_QUESTION_LENGTH}
            placeholder="Ask Nemo..."
            disabled={isLoading}
            className="min-w-0 flex-1 border border-line-night bg-night-2 px-3 py-2 text-sm text-on-night placeholder:text-on-night-muted disabled:opacity-50 rounded-[2px]"
          />
          <button
            type="submit"
            disabled={isLoading}
            aria-label="Send question"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center bg-accent text-accent-ink transition-opacity duration-200 hover:opacity-90 disabled:opacity-50 rounded-[2px]"
          >
            <PaperPlaneTilt size={16} weight="fill" />
          </button>
        </form>
      </div>
    </dialog>
  );
}
