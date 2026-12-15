"use client";

import { useState } from "react";
import { Bi } from "@/components/i18n";
import { ProjectCard } from "@/components/project-card";
import type { Project } from "@/lib/projects";

// Projects in the home page laptop's left panel, like a Finder window: one folder per project,
// opening a folder shows that project's details in the same window.
function FolderIcon() {
  return (
    <svg className="project-folder-icon" viewBox="0 0 64 52" aria-hidden="true">
      <path d="M2 8a4 4 0 0 1 4-4h16l5 5h31a4 4 0 0 1 4 4v3H2z" fill="#3f9bd8" />
      <rect x="2" y="13" width="60" height="37" rx="4" fill="#5ab0ea" />
    </svg>
  );
}

export function ProjectsContent({ projects }: { projects: Project[] }) {
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const open = projects.find((project) => project.slug === openSlug);

  if (open) {
    return (
      <section className="feed projects-detail" aria-label={open.name}>
        <div className="projects-bar">
          <button type="button" className="projects-back" onClick={() => setOpenSlug(null)}>‹ <Bi fr="Projets" en="Projects" /></button>
        </div>
        <ProjectCard project={open} />
      </section>
    );
  }

  return (
    <section className="feed" aria-label="Projets">
      {projects.length ? (
        <ul className="project-folders">
          {projects.map((project) => (
            <li key={project.slug}>
              <button type="button" className="project-folder" onClick={() => setOpenSlug(project.slug)}>
                <FolderIcon />
                <span className="project-folder-name"><Bi fr={project.name} en={project.en?.name ?? project.name} /></span>
                <small className="project-folder-status">{project.status === "closed" ? <Bi fr="Hors-ligne" en="Offline" /> : <Bi fr="En ligne" en="Online" />}</small>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="empty">
          <span>∅</span>
          <p><Bi fr="Aucun projet publié pour le moment." en="No projects published yet." /></p>
        </div>
      )}
    </section>
  );
}
