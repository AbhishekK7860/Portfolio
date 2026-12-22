/**
 * CAPABILITIES — grounded in tech verified across Abhishek's repositories
 * and local builds, plus Blender for 3D PBR assets.
 */

export interface CapabilityGroup {
  id: string;
  label: string;
  items: string[];
}

export const capabilityGroups: CapabilityGroup[] = [
  {
    id: "ai-agents",
    label: "AI & agents",
    items: [
      "Multi-agent systems",
      "Google ADK & Gemini",
      "FAISS & RAG",
      "Prompt engineering",
      "Vertex AI",
    ],
  },
  {
    id: "fullstack-web",
    label: "Full-stack web",
    items: [
      "Next.js & React",
      "TypeScript & Python",
      "FastAPI & REST APIs",
      "Tailwind CSS",
      "Zod & Zustand",
    ],
  },
  {
    id: "three-d-motion",
    label: "3D & motion",
    items: [
      "Blender PBR assets",
      "Three.js & R3F",
      "Motion (React)",
      "Scroll frame sequences",
      "Canvas API",
    ],
  },
  {
    id: "data-infra",
    label: "Data & infra",
    items: [
      "Supabase & PostgreSQL",
      "Firebase / Firestore",
      "Docker & Vercel",
      "Playwright & Vitest",
      "OpenRouter",
    ],
  },
];

/** Verified certifications (from the GitHub profile). */
export const certifications: string[] = [
  "Microsoft AI Yatra",
  "Google Cloud — Generative AI",
  "GUVI · HCL — AI",
];
