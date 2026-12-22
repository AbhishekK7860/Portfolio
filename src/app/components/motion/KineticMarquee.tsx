"use client";

const ITEMS = [
  "Full-stack systems",
  "Blender 3D",
  "Multi-agent AI",
  "Next.js",
  "WebGL shaders",
  "E-commerce",
  "Business ERPs",
  "CRMs & booking",
] as const;

interface KineticMarqueeProps {
  tone?: "paper" | "night";
}

export function KineticMarquee({ tone = "paper" }: KineticMarqueeProps) {
  const isNight = tone === "night";

  return (
    <div
      aria-hidden="true"
      className={`overflow-hidden border-y py-5 select-none ${
        isNight ? "border-line-night bg-night text-on-night" : "border-line bg-paper text-ink"
      }`}
    >
      <div className="marquee-track items-center gap-12">
        {[...ITEMS, ...ITEMS].map((item, idx) => (
          <span
            key={`${item}-${idx}`}
            className="inline-flex shrink-0 items-center gap-12 text-2xl font-medium tracking-tight md:text-4xl"
          >
            <span>{item}</span>
            <span className="h-2 w-2 bg-accent" />
          </span>
        ))}
      </div>
    </div>
  );
}
