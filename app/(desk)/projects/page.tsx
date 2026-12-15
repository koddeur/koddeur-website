import type { Metadata } from "next";
import { BlogPanel } from "@/components/blog-panel";

// /projects: the home page laptop, slid right to show the projects on its left (app/(desk)/layout.tsx).
export const metadata: Metadata = {
  title: "Projets · koddeur",
};

export const dynamic = "force-dynamic";

export default function ProjectsHome() {
  return <BlogPanel />;
}
