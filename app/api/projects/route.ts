import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { slugify } from "@/lib/articles";
import { projectsDirectory, readProjectInput, serializeProject } from "@/lib/projects";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const input = readProjectInput(payload);
    if (typeof input === "string") return NextResponse.json({ error: input }, { status: 400 });
    const dateInput = typeof payload.date === "string" ? payload.date.trim() : "";
    const dateValue = dateInput ? new Date(dateInput) : new Date();
    if (Number.isNaN(dateValue.getTime())) return NextResponse.json({ error: "La date n'est pas valide." }, { status: 400 });
    await fs.mkdir(projectsDirectory, { recursive: true });
    const baseSlug = slugify(input.name);
    let slug = baseSlug;
    let suffix = 2;
    while (true) {
      try { await fs.access(path.join(projectsDirectory, `${slug}.md`)); slug = `${baseSlug}-${suffix++}`; } catch { break; }
    }
    const { fr, en } = serializeProject(input, dateValue.toISOString());
    await fs.writeFile(path.join(projectsDirectory, `${slug}.md`), fr, "utf8");
    await fs.writeFile(path.join(projectsDirectory, `${slug}.en.md`), en, "utf8");
    return NextResponse.json({ slug }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Impossible de créer le projet." }, { status: 500 });
  }
}
