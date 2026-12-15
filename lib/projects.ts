import fs from "node:fs/promises";
import path from "node:path";
import { PROJECT_LIMITS } from "@/lib/project-limits";

export type ProjectTranslation = {
  name: string;
  description: string;
  content: string;
};

export type ProjectStatus = "online" | "closed";

export const PROJECT_STATUSES: ProjectStatus[] = ["online", "closed"];

function parseStatus(value: string | undefined): ProjectStatus {
  return value === "closed" ? "closed" : "online";
}

export type Project = {
  slug: string;
  name: string;
  date: string;
  image: string;
  // Gallery, in display order; the first one is the cover (also written to `image` for older readers).
  images: string[];
  hideImage: boolean;
  hideStatus: boolean;
  // Keep the URL but hide its button.
  hideLink: boolean;
  hideGithub: boolean;
  // Hidden projects stay in the admin but are left out of every public listing.
  hidden: boolean;
  // Short summary (one line, plain text) and long presentation (Markdown, the file body).
  description: string;
  content: string;
  githubUrl: string;
  link: string;
  status: ProjectStatus;
  en?: ProjectTranslation;
};

export const projectsDirectory = path.join(process.cwd(), "content", "projects");

function unquote(value: string) {
  return value.trim().replace(/^['\"]|['\"]$/g, "");
}

// `images` is stored as a one-line JSON array; anything unreadable falls back to the single `image`.
function parseImages(value: string | undefined, image: string): string[] {
  if (value) {
    try {
      const list = JSON.parse(value);
      if (Array.isArray(list)) return list.filter((item): item is string => typeof item === "string" && item.trim() !== "");
    } catch {}
  }
  return image ? [image] : [];
}

export function parseProject(source: string, slug: string): Project | null {
  const match = source.match(/^---\s*\n([\s\S]*?)\n---\s*\n?([\s\S]*)$/);
  if (!match) return null;
  const fields = Object.fromEntries(
    match[1].split("\n").flatMap((line) => {
      const index = line.indexOf(":");
      return index > -1 ? [[line.slice(0, index).trim(), line.slice(index + 1).trim()]] : [];
    }),
  );

  if (!fields.name || !fields.date || !fields.description) return null;
  const image = unquote(fields.image || "");
  const images = parseImages(fields.images, image);
  return {
    slug,
    name: unquote(fields.name),
    date: unquote(fields.date),
    image: images[0] ?? "",
    images,
    hideImage: unquote(fields.hideImage || "") === "true",
    hideStatus: unquote(fields.hideStatus || "") === "true",
    hideLink: unquote(fields.hideLink || "") === "true",
    hideGithub: unquote(fields.hideGithub || "") === "true",
    hidden: unquote(fields.hidden || "") === "true",
    description: unquote(fields.description),
    content: match[2].trim(),
    githubUrl: unquote(fields.githubUrl || ""),
    link: unquote(fields.link || ""),
    status: parseStatus(fields.status ? unquote(fields.status) : undefined),
  };
}

function parseProjectTranslation(source: string): ProjectTranslation | null {
  const match = source.match(/^---\s*\n([\s\S]*?)\n---\s*\n?([\s\S]*)$/);
  if (!match) return null;
  const fields = Object.fromEntries(
    match[1].split("\n").flatMap((line) => {
      const index = line.indexOf(":");
      return index > -1 ? [[line.slice(0, index).trim(), line.slice(index + 1).trim()]] : [];
    }),
  );
  if (!fields.name || !fields.description) return null;
  return { name: unquote(fields.name), description: unquote(fields.description), content: match[2].trim() };
}

async function readTranslation(slug: string): Promise<ProjectTranslation | undefined> {
  try {
    const source = await fs.readFile(path.join(projectsDirectory, `${slug}.en.md`), "utf8");
    return parseProjectTranslation(source) ?? undefined;
  } catch {
    return undefined;
  }
}

export async function getProjects(): Promise<Project[]> {
  try {
    const files = await fs.readdir(projectsDirectory);
    const projects = await Promise.all(
      files.filter((file) => file.endsWith(".md") && !file.endsWith(".en.md")).map(async (file) => {
        const slug = file.replace(/\.md$/, "");
        const source = await fs.readFile(path.join(projectsDirectory, file), "utf8");
        const project = parseProject(source, slug);
        if (!project) return project;
        project.en = await readTranslation(slug);
        return project;
      }),
    );
    return projects.filter((project): project is Project => project !== null).sort((a, b) =>
      b.date.localeCompare(a.date),
    );
  } catch {
    return [];
  }
}

// Public side (site, suggestions): hidden projects left out.
export async function getListedProjects(): Promise<Project[]> {
  return (await getProjects()).filter((project) => !project.hidden);
}

export async function getProject(slug: string) {
  const project = parseProject(await fs.readFile(path.join(projectsDirectory, `${slug}.md`), "utf8"), slug);
  if (project) project.en = await readTranslation(slug);
  return project;
}

// Shared by the create and update routes: validated fields, then the two Markdown files.

export type ProjectInput = {
  name: string; description: string; content: string; images: string[]; hideImage: boolean; hideStatus: boolean; hideLink: boolean; hideGithub: boolean; hidden: boolean;
  githubUrl: string; link: string; status: ProjectStatus; nameEn: string; descriptionEn: string; contentEn: string;
};

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
// Site-relative uploads or https URLs only.
const isImageUrl = (value: string) => /^(\/(?!\/)|https:\/\/)/.test(value) && !/\s/.test(value);

export function readProjectInput(payload: Record<string, unknown>): ProjectInput | string {
  const images = (Array.isArray(payload.images) ? payload.images : []).map(text).filter(Boolean);
  const input: ProjectInput = {
    name: text(payload.name), description: text(payload.description), content: text(payload.content), images,
    hideImage: payload.hideImage === true, hideStatus: payload.hideStatus === true,
    hideLink: payload.hideLink === true, hideGithub: payload.hideGithub === true, hidden: payload.hidden === true,
    githubUrl: text(payload.githubUrl), link: text(payload.link), status: parseStatus(text(payload.status)),
    nameEn: text(payload.nameEn), descriptionEn: text(payload.descriptionEn), contentEn: text(payload.contentEn),
  };
  const L = PROJECT_LIMITS;
  if (!input.name || !input.description) return "Nom et résumé sont requis.";
  if (input.name.length > L.name || input.nameEn.length > L.name || input.description.length > L.description || input.descriptionEn.length > L.description
    || input.content.length > L.content || input.contentEn.length > L.content || input.githubUrl.length > L.githubUrl || input.link.length > L.link) {
    return "Un des champs dépasse la limite autorisée.";
  }
  if (images.length > L.images) return `${L.images} photos maximum.`;
  if (images.some((url) => url.length > L.image || !isImageUrl(url))) return "Une des photos n'a pas une adresse valide.";
  return input;
}

const yamlString = (value: string) => JSON.stringify(value);
// Frontmatter values stay on one line: collapse line breaks in plain-text fields.
const oneLine = (value: string) => value.replace(/\s*\n\s*/g, " ");

export function serializeProject(input: ProjectInput, date: string) {
  const lines = [
    `name: ${yamlString(oneLine(input.name))}`,
    `date: ${yamlString(date)}`,
    `image: ${yamlString(input.images[0] ?? "")}`,
    `images: ${JSON.stringify(input.images)}`,
    ...(input.hideImage ? ["hideImage: true"] : []),
    ...(input.hideStatus ? ["hideStatus: true"] : []),
    ...(input.hideLink ? ["hideLink: true"] : []),
    ...(input.hideGithub ? ["hideGithub: true"] : []),
    ...(input.hidden ? ["hidden: true"] : []),
    `description: ${yamlString(oneLine(input.description))}`,
    `githubUrl: ${yamlString(input.githubUrl)}`,
    `link: ${yamlString(input.link)}`,
    `status: ${yamlString(input.status)}`,
  ];
  const fr = `---\n${lines.join("\n")}\n---\n${input.content ? `\n${input.content}\n` : ""}`;
  // An empty English presentation falls back to the French one at display time (not copied, so FR edits carry over).
  const contentEn = input.contentEn;
  const en = `---\nname: ${yamlString(oneLine(input.nameEn || input.name))}\ndescription: ${yamlString(oneLine(input.descriptionEn || input.description))}\n---\n${contentEn ? `\n${contentEn}\n` : ""}`;
  return { fr, en };
}
