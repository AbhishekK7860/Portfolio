import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AppShell } from "@/app/components/AppShell";
import "./globals.css";

const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Abhishek Kesarwani — Full-stack, AI & 3D web developer",
    template: "%s | Abhishek Kesarwani",
  },
  description:
    "Software & 3D web developer at Kinetic Drive Tech Solutions (built kineticdrive.in). Open to freelance websites, e-commerce stores, business software (ERP/CRM), Blender 3D and AI systems.",
  keywords: [
    "Abhishek Kesarwani",
    "Kinetic Drive Tech Solutions",
    "kineticdrive.in",
    "freelance full-stack developer",
    "AI engineer",
    "3D web developer",
    "Next.js",
    "Three.js",
    "Blender",
    "multi-agent systems",
  ],
  authors: [{ name: "Abhishek Kesarwani" }],
  creator: "Abhishek Kesarwani",
  openGraph: {
    title: "Abhishek Kesarwani — Full-stack, AI & 3D web developer",
    description:
      "Interactive multi-page portfolio featuring Blender 3D models, WebGL shaders, and full-stack AI systems. Open to freelance projects.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
