import type { Metadata } from "next";
import { About } from "@/app/components/sections/About";
import { KineticSpotlight } from "@/app/components/sections/KineticSpotlight";
import { NotesSection } from "@/app/components/sections/NotesSection";
import { SiteFooter } from "@/app/components/sections/SiteFooter";

export const metadata: Metadata = {
  title: "About",
  description:
    "About Abhishek Kesarwani — current work at Kinetic Drive Tech Solutions, capabilities, open-source AI builds and Medium writing.",
};

export default function AboutPage() {
  return (
    <>
      <main className="bg-paper pt-20 text-ink">
        <About headingAs="h1" />
        <div className="mx-auto max-w-6xl px-6 pb-16">
          <KineticSpotlight />
        </div>
        <NotesSection />
      </main>
      <SiteFooter />
    </>
  );
}
