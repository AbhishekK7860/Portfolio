import type { Metadata } from "next";
import { LabShowcase } from "@/app/components/sections/LabShowcase";

export const metadata: Metadata = {
  title: "3D Lab",
  description:
    "Interactive Blender 5.3 GLB specimens, ThreeUI orbital sphere shader, and scroll/cursor frame sequences.",
};

export default function LabPage() {
  return <LabShowcase />;
}
