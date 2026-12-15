import type { Metadata } from "next";
import { BlogPanel } from "@/components/blog-panel";

// /contact: the home page laptop, slid up to show the contact panel below it (app/(desk)/layout.tsx).
export const metadata: Metadata = {
  title: "Contact · koddeur",
};

export const dynamic = "force-dynamic";

export default function ContactHome() {
  return <BlogPanel />;
}
