import type { Metadata } from "next";
import { ContactView } from "@/app/components/sections/ContactView";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Open to freelance websites, e-commerce stores, business software and AI systems. Based in Prayagraj, India.",
};

export default function ContactPage() {
  return <ContactView />;
}
