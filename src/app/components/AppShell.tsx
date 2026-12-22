"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { MotionConfig } from "motion/react";
import { TopBar } from "@/app/components/shell/TopBar";
import { PersonalAssistant } from "@/app/components/PersonalAssistant";
import { TransitionProvider } from "@/app/components/motion/TransitionContext";

interface AssistantContextValue {
  openAssistant: () => void;
}

const AssistantContext = createContext<AssistantContextValue>({
  openAssistant: () => {},
});

export function useAssistant() {
  return useContext(AssistantContext);
}

export function AppShell({ children }: { children: ReactNode }) {
  const [assistantOpen, setAssistantOpen] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
      <TransitionProvider>
        <AssistantContext.Provider value={{ openAssistant: () => setAssistantOpen(true) }}>
          <TopBar onOpenAssistant={() => setAssistantOpen(true)} />
          {children}
          <PersonalAssistant
            open={assistantOpen}
            onClose={() => setAssistantOpen(false)}
          />
        </AssistantContext.Provider>
      </TransitionProvider>
    </MotionConfig>
  );
}
