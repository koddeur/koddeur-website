"use client";

import { useState } from "react";
import { Bi } from "@/components/i18n";
import { MacWindow } from "@/components/mac-window";
import { ProjectDetail } from "@/components/project-detail";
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
  const title = <><Bi fr="Projets" en="Projects" /><span className="mac-title-count">{projects.length} <Bi fr="projets" en="projects" /></span></>;

  if (open) {
    const back = (
      <button type="button" className="mac-back" onClick={() => setOpenSlug(null)} aria-label="Retour aux projets" title="Retour">
        <svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2 2 10l8 8" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
    );
    return (
      <MacWindow title={title} tools={back}>
        <section className="feed projects-detail" aria-label={open.name}>
          <ProjectDetail project={open} />
        </section>
      </MacWindow>
    );
  }

  return (
    <MacWindow title={title}>
    <section className="feed" aria-label="Projets">
      {projects.length ? (
        <ul className="project-folders">
          {projects.map((project) => (
            <li key={project.slug}>
              <button type="button" className="project-folder" onClick={() => setOpenSlug(project.slug)}>
                <FolderIcon />
                <span className="project-folder-name"><Bi fr={project.name} en={project.en?.name ?? project.name} /></span>
                {!project.hideStatus ? <small className="project-folder-status">{project.status === "closed" ? <Bi fr="Hors-ligne" en="Offline" /> : <Bi fr="En ligne" en="Online" />}</small> : null}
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
    </MacWindow>
  );
}
