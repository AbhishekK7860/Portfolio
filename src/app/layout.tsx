import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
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
    "Full-stack, AI and 3D web developer in Prayagraj, India — open to freelance websites, e-commerce stores, business software (ERP/CRM) and AI systems.",
  keywords: [
    "Abhishek Kesarwani",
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
      "Open to freelance websites, e-commerce stores, business software (ERP/CRM), multi-agent AI systems and interactive 3D web builds.",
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
        {children}
      </body>
    </html>
  );
}
