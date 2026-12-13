import type { Metadata } from "next";
import { BlogPanel } from "@/components/blog-panel";

// /blog: the home page laptop, slid down under the blog panel (app/(desk)/layout.tsx).
export const metadata: Metadata = {
  title: "Blog · koddeur",
};

export const dynamic = "force-dynamic";

export default async function BlogHome({ searchParams }: { searchParams: Promise<{ tag?: string; sort?: string; view?: string }> }) {
  const { tag, sort, view } = await searchParams;
  return <BlogPanel tag={tag} sort={sort} view={view} />;
}
