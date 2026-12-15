import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { parseProject, projectsDirectory, readProjectInput, serializeProject } from "@/lib/projects";

export const runtime = "nodejs";

function isValidSlug(slug: string) {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}

export async function PUT(request: Request, context: RouteContext<"/api/projects/[slug]">) {
  const { slug } = await context.params;
  if (!isValidSlug(slug)) return NextResponse.json({ error: "Projet introuvable." }, { status: 404 });

  try {
    const filePath = path.join(projectsDirectory, `${slug}.md`);
    const existing = parseProject(await fs.readFile(filePath, "utf8"), slug);
    if (!existing) return NextResponse.json({ error: "Le fichier Markdown est incomplet." }, { status: 400 });

    const payload = await request.json();
    const input = readProjectInput(payload);
    if (typeof input === "string") return NextResponse.json({ error: input }, { status: 400 });
    const dateInput = typeof payload.date === "string" ? payload.date.trim() : "";
    const date = dateInput ? new Date(dateInput) : new Date(existing.date);
    if (Number.isNaN(date.getTime())) return NextResponse.json({ error: "La date n'est pas valide." }, { status: 400 });

    const { fr, en } = serializeProject(input, date.toISOString());
    await fs.writeFile(filePath, fr, "utf8");
    await fs.writeFile(path.join(projectsDirectory, `${slug}.en.md`), en, "utf8");

    return NextResponse.json({ slug });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return NextResponse.json({ error: "Projet introuvable." }, { status: 404 });
    return NextResponse.json({ error: "Impossible de mettre à jour le projet." }, { status: 500 });
  }
}

export async function DELETE(request: Request, context: RouteContext<"/api/projects/[slug]">) {
  const { slug } = await context.params;
  if (!isValidSlug(slug)) return NextResponse.json({ error: "Projet introuvable." }, { status: 404 });

  try {
    await fs.unlink(path.join(projectsDirectory, `${slug}.md`));
    await fs.unlink(path.join(projectsDirectory, `${slug}.en.md`)).catch(() => {});
    return NextResponse.json({ slug });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return NextResponse.json({ error: "Projet introuvable." }, { status: 404 });
    return NextResponse.json({ error: "Impossible de supprimer le projet." }, { status: 500 });
  }
}
