export interface ServiceType {
  id: string;
  index: string;
  title: string;
  filterGroup: "platforms" | "ai";
  summary: string;
  examples: string[];
  stack: string[];
}

export const serviceFilters = [
  { id: "all", label: "All" },
  { id: "platforms", label: "Production platforms" },
  { id: "ai", label: "AI systems" },
] as const;

export type ServiceFilterId = (typeof serviceFilters)[number]["id"];

export const services: ServiceType[] = [
  {
    id: "static-websites",
    index: "01",
    title: "Static & marketing websites",
    filterGroup: "platforms",
    summary: "Fast brochure, landing and portfolio sites built for crisp presentation.",
    examples: ["Multi-page 3D showcase site for a clinic"],
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Three.js", "React Three Fiber"],
  },
  {
    id: "dynamic-web-apps",
    index: "02",
    title: "Dynamic websites & web apps",
    filterGroup: "platforms",
    summary: "CMS-driven sites, portals and operational dashboards with clear permissions.",
    examples: ["Custom editorial portal and role-based management dashboard"],
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Supabase", "PostgreSQL"],
  },
  {
    id: "ecommerce-stores",
    index: "03",
    title: "E-commerce stores",
    filterGroup: "platforms",
    summary: "Catalogue, cart, checkout, payments and shipping integrations end to end.",
    examples: [
      "Fashion storefront with a 3D product customiser, online payments and courier integration",
    ],
    stack: ["Next.js", "React", "TypeScript", "Supabase", "Razorpay", "Shiprocket"],
  },
  {
    id: "business-erp",
    index: "04",
    title: "Business software — ERP",
    filterGroup: "platforms",
    summary: "End-to-end operational software replacing fragile spreadsheets and manual handoffs.",
    examples: [
      "Fleet and logistics ERP with compliance and double-entry accounting",
      "University admissions and student management ERP",
    ],
    stack: ["Next.js", "TypeScript", "PostgreSQL", "Supabase", "Firebase", "Vercel"],
  },
  {
    id: "crm-booking-tools",
    index: "05",
    title: "CRM, booking & internal tools",
    filterGroup: "platforms",
    summary: "Lead tracking, scheduling, live queues and practical staff workflows.",
    examples: [
      "Clinic appointments with a live token queue, PDF prescriptions and WhatsApp notifications",
      "Internal lead and enquiry CRM",
    ],
    stack: ["Next.js", "TypeScript", "PostgreSQL", "Supabase", "Firebase", "Tailwind CSS"],
  },
  {
    id: "ai-systems-agents",
    index: "06",
    title: "AI systems & agents",
    filterGroup: "ai",
    summary: "Multi-agent pipelines, semantic retrieval and grounded LLM features inside products.",
    examples: [
      "Offline multi-agent candidate ranking with FAISS and deterministic scoring",
      "Grounded sustainability coach powered by Gemini and published emission factors",
    ],
    stack: ["Python", "FastAPI", "Gemini", "FAISS", "Google ADK", "Docker"],
  },
];
