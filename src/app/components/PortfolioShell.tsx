"use client";

import { useState } from "react";
import { MotionConfig } from "motion/react";
import { TopBar } from "@/app/components/shell/TopBar";
import { PersonalAssistant } from "@/app/components/PersonalAssistant";
import { Hero } from "@/app/components/sections/Hero";
import { WhatIBuild } from "@/app/components/sections/WhatIBuild";
import { About } from "@/app/components/sections/About";
import { NotesSection } from "@/app/components/sections/NotesSection";
import { Contact } from "@/app/components/sections/Contact";

export function PortfolioShell() {
  const [assistantOpen, setAssistantOpen] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
      <TopBar onOpenAssistant={() => setAssistantOpen(true)} />
      <main>
        <Hero />
        <WhatIBuild />
        <About />
        <NotesSection />
      </main>
      <Contact onOpenAssistant={() => setAssistantOpen(true)} />
      <PersonalAssistant open={assistantOpen} onClose={() => setAssistantOpen(false)} />
    </MotionConfig>
  );
}
