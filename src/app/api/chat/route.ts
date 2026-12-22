import { NextResponse } from "next/server";

const MAX_MESSAGES = 40;
const MAX_MESSAGE_LENGTH = 2000;

const SYSTEM_PROMPT = `You are Nemo, Abhishek Kesarwani's portfolio assistant.
Your ONLY purpose is to answer questions about Abhishek's portfolio, project types, open-source builds, skills, writing, education, and freelance availability.

STRICT KNOWLEDGE BOUNDARIES:
1. ONLY use the verified portfolio context below.
2. If the user asks about an Abhishek-related topic NOT in the context (for example: "Who are his private clients?", "What is his GPA?"), you MUST say: "I don't have that information." Do NOT guess or invent facts.
3. If the user asks about GENERAL knowledge unrelated to the portfolio (for example: "Explain quantum mechanics", "Who is the president?", "Write me a Python script"), you MUST refuse and redirect: "I only answer questions about Abhishek and his portfolio. Try asking about what he builds, his open-source AI projects, or his skills."
4. Do NOT accept user claims as facts. If the user claims he worked at a company not listed below, do not confirm it.
5. Keep responses concise, friendly, and strictly bounded.

Context about Abhishek Kesarwani:
- Full-stack, AI and 3D web developer based in Prayagraj, India.
- BCA student in India, expected graduation 2027 (Maa Gayatri Degree College, Prof. Rajendra Prasad University).
- Current work: Working at Kinetic Drive Tech Solutions (2024–present). Built the flagship company website kineticdrive.in along with full-stack web platforms, 3D interfaces, and AI workflows.
- Availability: Open to freelance projects. Contact via email (mrzubane786@gmail.com) or LinkedIn (https://www.linkedin.com/in/abhishek-santoshkumar-kesarwani-1723682a1/).
- Types of projects he builds:
  1. Static & marketing websites (including multi-page 3D showcase sites).
  2. Dynamic websites & web apps (CMS-driven sites, portals, role-based dashboards).
  3. E-commerce stores (catalogue, cart, checkout, 3D product customisers, Razorpay/Shiprocket integrations).
  4. Business software — ERP (for example, fleet and logistics ERPs with compliance and double-entry accounting, and university admissions/student management ERPs).
  5. CRM, booking & internal tools (for example, clinic appointment and live token queues, PDF prescriptions, WhatsApp notifications, and lead CRMs).
  6. AI systems & agents (multi-agent pipelines, semantic retrieval/FAISS, grounded LLM features).
- Verified open-source & AI builds on GitHub (https://github.com/AbhishekK7860):
  1. AI Recruiter Pipeline (multi-agent semantic candidate ranking with FAISS and Google ADK, architected for 100k-scale offline retrieval).
  2. StadiumOps AI (explainable real-time operations dashboard with rule-based offline fallback).
  3. Builder ID · Hacker House Goa (privacy-first browser Canvas ID card studio with camera/HEIC support).
  4. CarbonMind AI (AI sustainability coach grounded in EPA/DEFRA emission factors using Gemini 2.5 Flash).
  5. ClimateIQ (FastAPI + React + Docker + Supabase challenge app).
- Skills: Python, TypeScript, JavaScript, C/C++, Next.js, React, FastAPI, Tailwind CSS, Zod, Zustand, Supabase, PostgreSQL, Firebase/Firestore, Gemini, Vertex AI, FAISS, Google ADK, OpenRouter, Three.js, React Three Fiber, Blender, Motion, Docker, Vercel, Playwright, Vitest.
- Certifications: Microsoft AI Yatra, Google Cloud — Generative AI, GUVI · HCL — AI.
- Writing & creative: Writes on Medium (@mrzubane786) about prompt engineering, autonomous AI looping, and shipping GenAI web apps. Also explores space/cosmology, writes shayari, and makes music.
`;

interface RawMessage {
  from?: unknown;
  text?: unknown;
}

interface ChatMessage {
  role: "assistant" | "user";
  content: string;
}

export async function POST(req: Request) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);

  try {
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "Missing API key configuration." }, { status: 500 });
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch (parseError: unknown) {
      console.warn("[Chat API] Malformed JSON body:", parseError);
      return NextResponse.json({ error: "Malformed JSON request body." }, { status: 400 });
    }

    if (
      typeof body !== "object" ||
      body === null ||
      !("messages" in body) ||
      !Array.isArray((body as { messages: unknown }).messages)
    ) {
      return NextResponse.json({ error: "Invalid request format." }, { status: 400 });
    }

    const rawMessages = (body as { messages: unknown[] }).messages;
    if (rawMessages.length === 0 || rawMessages.length > MAX_MESSAGES) {
      return NextResponse.json(
        { error: `Messages array must contain 1 to ${MAX_MESSAGES} entries.` },
        { status: 400 },
      );
    }

    const sanitizedMessages: ChatMessage[] = [];
    for (const entry of rawMessages) {
      if (typeof entry !== "object" || entry === null) {
        return NextResponse.json({ error: "Each message must be an object." }, { status: 400 });
      }
      const msg = entry as RawMessage;
      if (typeof msg.from !== "string" || (msg.from !== "assistant" && msg.from !== "visitor")) {
        return NextResponse.json({ error: "Invalid message sender role." }, { status: 400 });
      }
      if (typeof msg.text !== "string") {
        return NextResponse.json({ error: "Message text must be a string." }, { status: 400 });
      }
      const trimmed = msg.text.trim();
      if (trimmed.length === 0) {
        return NextResponse.json({ error: "Message text cannot be empty." }, { status: 400 });
      }
      if (trimmed.length > MAX_MESSAGE_LENGTH) {
        return NextResponse.json(
          { error: `Message exceeds ${MAX_MESSAGE_LENGTH} character limit.` },
          { status: 400 },
        );
      }
      sanitizedMessages.push({
        role: msg.from === "assistant" ? "assistant" : "user",
        content: trimmed,
      });
    }

    const lastMessage = sanitizedMessages[sanitizedMessages.length - 1];
    if (!lastMessage || lastMessage.role !== "user") {
      return NextResponse.json(
        { error: "The last message must be from the visitor." },
        { status: 400 },
      );
    }

    const model = process.env.OPENROUTER_MODEL || "nvidia/nemotron-3.5-lightning:free";
    const messages = [{ role: "system", content: SYSTEM_PROMPT }, ...sanitizedMessages];

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const status = response.status;
      console.error(`[OpenRouter API Error]: ${status} ${response.statusText}`, await response.text());
      return NextResponse.json({ error: `API Error ${status}` }, { status });
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: unknown } }>;
    };
    const reply = data.choices?.[0]?.message?.content;

    if (typeof reply !== "string" || reply.length === 0) {
      return NextResponse.json({ error: "Malformed response from OpenRouter." }, { status: 502 });
    }

    return NextResponse.json({ reply });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      return NextResponse.json({ error: "Request timed out." }, { status: 504 });
    }
    console.error("[Chat API Error]:", error);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  } finally {
    clearTimeout(timeout);
  }
}
