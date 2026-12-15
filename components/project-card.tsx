import { formatYear } from "@/lib/format";
import { Bi } from "@/components/i18n";
import type { Project } from "@/lib/projects";
import { ProjectThumb } from "@/components/project-thumb";

export function ProjectCard({ project }: { project: Project }) {
  const link = project.hideLink ? "" : project.link;
  const githubUrl = project.hideGithub ? "" : project.githubUrl;
  const showImage = project.image && !project.hideImage;
  return (
    <article className={`project-card${showImage ? "" : " no-image"}`}>
      <div className="project-card-main">
        <div className="article-meta">
          <time dateTime={project.date}>{formatYear(project.date)}</time>
          {!project.hideStatus ? (
            <span className={`status-badge status-${project.status}`}>
              {project.status === "closed" ? <Bi fr="Hors-ligne" en="Offline" /> : <Bi fr="En ligne" en="Online" />}
            </span>
          ) : null}
        </div>
        <h2><Bi fr={project.name} en={project.en?.name ?? project.name} /></h2>
        <p><Bi fr={project.description} en={project.en?.description ?? project.description} /></p>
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
      </div>
      {showImage ? <ProjectThumb image={project.image} alt={project.name} /> : null}
    </article>
  );
}
