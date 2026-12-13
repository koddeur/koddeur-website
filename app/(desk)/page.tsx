import type { Metadata } from "next";
import { BlogPanel } from "@/components/blog-panel";

// Home page: the laptop (app/(desk)/layout.tsx); ▴ reveals the blog panel rendered here.
export const metadata: Metadata = {
  title: "koddeur",
};

// Projects and articles are read at request time, like /projects and /blog.
export const dynamic = "force-dynamic";

export default function Home() {
  return <BlogPanel />;
}
