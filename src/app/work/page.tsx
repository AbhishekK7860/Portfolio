import type { Metadata } from "next";
import { WhatIBuild } from "@/app/components/sections/WhatIBuild";
import { KineticSpotlight } from "@/app/components/sections/KineticSpotlight";
import { SiteFooter } from "@/app/components/sections/SiteFooter";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Types of websites, e-commerce stores, ERPs, CRMs and AI systems built by Abhishek Kesarwani, plus his flagship build kineticdrive.in.",
};

export default function WorkPage() {
  return (
    <>
      <main className="bg-night pt-24 text-on-night">
        <div className="mx-auto max-w-6xl px-6 pb-8">
          <KineticSpotlight />
        </div>
        <WhatIBuild headingAs="h1" />
      </main>
      <SiteFooter />
    </>
  );
}
