import { formatYear } from "@/lib/format";
import { Bi } from "@/components/i18n";
import { MarkdownContent } from "@/components/markdown-content";
import { ProjectGallery } from "@/components/project-gallery";
import type { Project } from "@/lib/projects";

// One project opened from its folder: photo gallery on top, then title, meta and links, then the
// Markdown presentation (the summary when there is none).
export function ProjectDetail({ project }: { project: Project }) {
  const link = project.hideLink ? "" : project.link;
  const githubUrl = project.hideGithub ? "" : project.githubUrl;
  const contentFr = project.content || project.description;
  const contentEn = project.en?.content || project.en?.description || contentFr;
  return (
    <article className="project-detail">
      {!project.hideImage ? <ProjectGallery images={project.images} alt={project.name} /> : null}
      <header className="project-detail-head">
        <div className="article-meta">
          <time dateTime={project.date}>{formatYear(project.date)}</time>
          {!project.hideStatus ? (
            <span className={`status-badge status-${project.status}`}>
              {project.status === "closed" ? <Bi fr="Hors-ligne" en="Offline" /> : <Bi fr="En ligne" en="Online" />}
            </span>
          ) : null}
        </div>
        <h2><Bi fr={project.name} en={project.en?.name ?? project.name} /></h2>
        {link || githubUrl ? (
          <div className="project-links">
            {link ? (
              <a href={link} target="_blank" rel="noreferrer" className="read-link" aria-label={`${project.name} — link`}>
                <Bi fr="visiter" en="visit" /> <span className="arrow">↗</span>
              </a>
            ) : null}
            {githubUrl ? (
              <a href={githubUrl} target="_blank" rel="noreferrer" className="read-link" aria-label={`GitHub — ${project.name}`}>
                github <span className="arrow">↗</span>
              </a>
            ) : null}
          </div>
        ) : null}
      </header>
      <div className="project-detail-body">
        <div data-i18n="fr"><MarkdownContent content={contentFr} /></div>
        <div data-i18n="en"><MarkdownContent content={contentEn} /></div>
      </div>
    </article>
  );
}
