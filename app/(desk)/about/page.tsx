import type { Metadata } from "next";
import { BlogPanel } from "@/components/blog-panel";

// /about: the home page laptop, slid left to show the about panel on its right (app/(desk)/layout.tsx).
export const metadata: Metadata = {
  title: "À propos · koddeur",
};

export const dynamic = "force-dynamic";

export default function AboutHome() {
  return <BlogPanel />;
}
