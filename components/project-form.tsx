"use client";

import { ChangeEvent, FormEvent, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { PROJECT_LIMITS as limits } from "@/lib/project-limits";
import type { Project, ProjectStatus } from "@/lib/projects";

const statusLabels: Record<ProjectStatus, string> = {
  online: "En ligne",
  closed: "Hors-ligne",
};

function today() {
  return new Date().toISOString().slice(0, 10);
}

export function ProjectForm({ projects }: { projects: Project[] }) {
  const router = useRouter();
  const latestProject = projects[0] ?? null;
  const [editingSlug, setEditingSlug] = useState<string | null>(latestProject?.slug ?? null);
  const [name, setName] = useState(latestProject?.name ?? "");
  const [date, setDate] = useState(latestProject ? latestProject.date.slice(0, 10) : today);
  const [images, setImages] = useState<string[]>(latestProject?.images ?? []);
  const [imageUrl, setImageUrl] = useState("");
  const [hideImage, setHideImage] = useState(latestProject?.hideImage ?? false);
  const [hideStatus, setHideStatus] = useState(latestProject?.hideStatus ?? false);
  const [hideLink, setHideLink] = useState(latestProject?.hideLink ?? false);
  const [hideGithub, setHideGithub] = useState(latestProject?.hideGithub ?? false);
  const [hidden, setHidden] = useState(latestProject?.hidden ?? false);
  const [description, setDescription] = useState(latestProject?.description ?? "");
  const [content, setContent] = useState(latestProject?.content ?? "");
  const [nameEn, setNameEn] = useState(latestProject?.en?.name ?? "");
  const [descriptionEn, setDescriptionEn] = useState(latestProject?.en?.description ?? "");
  const [contentEn, setContentEn] = useState(latestProject?.en?.content ?? "");
  const [githubUrl, setGithubUrl] = useState(latestProject?.githubUrl ?? "");
  const [link, setLink] = useState(latestProject?.link ?? "");
  const [projectStatus, setProjectStatus] = useState<ProjectStatus>(latestProject?.status ?? "online");
  const [formStatus, setFormStatus] = useState<{ type: "error" | "success"; message: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const editingProject = projects.find((project) => project.slug === editingSlug);

  function startEditing(project: Project) {
    setEditingSlug(project.slug);
    setName(project.name);
    setDate(project.date.slice(0, 10));
    setImages(project.images);
    setImageUrl("");
    setHideImage(project.hideImage);
    setHideStatus(project.hideStatus);
    setHideLink(project.hideLink);
    setHideGithub(project.hideGithub);
    setHidden(project.hidden);
    setDescription(project.description);
    setContent(project.content);
    setNameEn(project.en?.name ?? "");
    setDescriptionEn(project.en?.description ?? "");
    setContentEn(project.en?.content ?? "");
    setGithubUrl(project.githubUrl);
    setLink(project.link);
    setProjectStatus(project.status);
    setFormStatus(null);
  }

  function resetEditor() {
    setEditingSlug(null);
    setName(""); setDate(today()); setImages([]); setImageUrl(""); setHideImage(false); setHideStatus(false); setHideLink(false); setHideGithub(false); setHidden(false); setDescription(""); setContent(""); setNameEn(""); setDescriptionEn(""); setContentEn(""); setGithubUrl(""); setLink(""); setProjectStatus("online"); setFormStatus(null);
  }

  // Several files at once, uploaded one after the other and appended in the chosen order.
  async function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!files.length) return;
    setUploading(true); setFormStatus(null);
    try {
      for (const file of files) {
        const formData = new FormData();
        formData.append("file", file);
        const response = await fetch("/api/uploads", { method: "POST", body: formData });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error);
        setImages((current) => [...current, result.url]);
      }
    } catch (error) {
      setFormStatus({ type: "error", message: error instanceof Error ? error.message : "Impossible d'envoyer l'image." });
    } finally { setUploading(false); }
  }

  function addImageUrl() {
    const url = imageUrl.trim();
    if (!url) return;
    setImages((current) => [...current, url]);
    setImageUrl("");
  }

  function moveImage(index: number, offset: number) {
    setImages((current) => {
      const next = [...current];
      const target = index + offset;
      if (target < 0 || target >= next.length) return current;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setFormStatus(null); setLoading(true);
    if (Number.isNaN(new Date(date).getTime())) {
      setFormStatus({ type: "error", message: "La date n'est pas valide." }); setLoading(false); return;
    }
    try {
      const response = await fetch(editingSlug ? `/api/projects/${editingSlug}` : "/api/projects", { method: editingSlug ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, date, images, hideImage, hideStatus, hideLink, hideGithub, hidden, description, content, githubUrl, link, status: projectStatus, nameEn, descriptionEn, contentEn }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      const wasNew = !editingSlug;
      if (wasNew) setEditingSlug(result.slug);
      setFormStatus({ type: "success", message: wasNew ? "Projet publié." : "Projet mis à jour." });
      router.refresh();
    } catch (error) { setFormStatus({ type: "error", message: error instanceof Error ? error.message : "Une erreur est survenue." }); }
    finally { setLoading(false); }
  }

  async function handleDelete() {
    if (!editingProject) return;
    if (!window.confirm(`Supprimer définitivement « ${editingProject.name} » ? Cette action est irréversible.`)) return;
    setDeleting(true); setFormStatus(null);
    try {
      const response = await fetch(`/api/projects/${editingProject.slug}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      resetEditor();
      setFormStatus({ type: "success", message: "Projet supprimé." });
      router.refresh();
    } catch (error) { setFormStatus({ type: "error", message: error instanceof Error ? error.message : "Impossible de supprimer le projet." }); }
    finally { setDeleting(false); }
  }

  return <div className="admin-editor">
    <aside className="article-index" aria-label="Projets disponibles">
      <button type="button" className={!editingSlug ? "article-index-new active" : "article-index-new"} onClick={resetEditor}>+ Nouveau projet</button>
      <div className="article-index-heading"><span>projets détectés</span><strong>{String(projects.length).padStart(2, "0")}</strong></div>
      <p>Ajoutez directement un <code>.md</code> dans <code>content/projects</code> : il apparaîtra ici après rechargement.</p>
      <div className="article-index-list">
        {projects.map((project) => <button type="button" key={project.slug} className={editingSlug === project.slug ? "article-choice active" : "article-choice"} onClick={() => startEditing(project)}>
          <span>{project.name}</span><small>{project.hidden ? "masqué · " : ""}{project.date.slice(0, 10).replaceAll("-", "/")}</small>
        </button>)}
      </div>
    </aside>
    <form className="article-form" onSubmit={submit}>
      <div className="editor-heading">
        <span className="eyebrow">{editingProject ? `édition / ${editingProject.slug}.md` : "nouveau projet"}</span>
        <div className="editor-actions">
          {editingProject?.githubUrl ? <a href={editingProject.githubUrl} target="_blank" rel="noreferrer" className="editor-action primary">Voir sur GitHub ↗</a> : null}
        </div>
      </div>
      <div className="field field-toggle field-check"><input id="visible" type="checkbox" checked={!hidden} onChange={(event) => setHidden(!event.target.checked)} /><label htmlFor="visible">Projet visible sur le site</label></div>
      <div className="field"><label htmlFor="name">Nom <span>{name.length}/{limits.name}</span></label><input id="name" value={name} maxLength={limits.name} onChange={(event) => setName(event.target.value)} placeholder="Nom du projet" required /></div>
      <div className="field"><label htmlFor="description">Résumé <span>{description.length}/{limits.description}</span></label><textarea id="description" value={description} maxLength={limits.description} onChange={(event) => setDescription(event.target.value)} placeholder="Une phrase qui résume le projet (aperçus, référencement)." rows={2} required /></div>
      <div className="field"><label htmlFor="content">Présentation <span>markdown · facultatif</span></label><textarea id="content" className="markdown-input" value={content} maxLength={limits.content} onChange={(event) => setContent(event.target.value)} placeholder={"## Le projet\n\nTitres, **gras**, listes, [liens](https://…), `code`…\nVide : le résumé est affiché à la place."} rows={10} /></div>
      <div className="field">
        <label htmlFor="imageUrl">Photos <span>{uploading ? "envoi..." : `${images.length}/${limits.images} · la première sert de couverture`}</span></label>
        {images.length ? (
          <ul className="gallery-editor">
            {images.map((url, index) => (
              <li key={`${url}-${index}`}>
                <img src={url} alt="" />
                {index === 0 ? <small>couverture</small> : null}
                <div className="gallery-editor-actions">
                  <button type="button" onClick={() => moveImage(index, -1)} disabled={index === 0} aria-label="Déplacer avant">←</button>
                  <button type="button" onClick={() => moveImage(index, 1)} disabled={index === images.length - 1} aria-label="Déplacer après">→</button>
                  <button type="button" onClick={() => setImages((current) => current.filter((_, i) => i !== index))} aria-label="Retirer la photo">✕</button>
                </div>
              </li>
            ))}
          </ul>
        ) : null}
        <div className="image-field">
          <input id="imageUrl" type="text" value={imageUrl} maxLength={limits.image} onChange={(event) => setImageUrl(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addImageUrl(); } }} placeholder="https://…/image.png" />
          <button type="button" className="reset-button" onClick={addImageUrl} disabled={!imageUrl.trim() || images.length >= limits.images}>+ ajouter l&rsquo;URL</button>
          <button type="button" className="reset-button" onClick={() => fileInputRef.current?.click()} disabled={uploading || images.length >= limits.images}>{uploading ? "envoi..." : "↑ importer des photos"}</button>
          <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={handleImageUpload} style={{ display: "none" }} />
        </div>
      </div>
      <div className="field field-toggle field-check"><input id="showImage" type="checkbox" checked={!hideImage} onChange={(event) => setHideImage(!event.target.checked)} /><label htmlFor="showImage">Afficher les photos</label></div>
      <div className="field"><label htmlFor="link">Lien du projet <span>facultatif</span></label><input id="link" type="url" value={link} maxLength={limits.link} onChange={(event) => setLink(event.target.value)} placeholder="https://mon-projet.com" /></div>
      <div className="field field-toggle field-check"><input id="showLink" type="checkbox" checked={!hideLink} onChange={(event) => setHideLink(!event.target.checked)} /><label htmlFor="showLink">Afficher le lien du site</label></div>
      <div className="field"><label htmlFor="githubUrl">Lien GitHub <span>facultatif</span></label><input id="githubUrl" type="url" value={githubUrl} maxLength={limits.githubUrl} onChange={(event) => setGithubUrl(event.target.value)} placeholder="https://github.com/…" /></div>
      <div className="field field-toggle field-check"><input id="showGithub" type="checkbox" checked={!hideGithub} onChange={(event) => setHideGithub(!event.target.checked)} /><label htmlFor="showGithub">Afficher le lien GitHub</label></div>
      <div className="field"><label htmlFor="status">Statut</label>
        <select id="status" value={projectStatus} onChange={(event) => setProjectStatus(event.target.value as ProjectStatus)}>
          {(Object.keys(statusLabels) as ProjectStatus[]).map((value) => <option key={value} value={value}>{statusLabels[value]}</option>)}
        </select>
      </div>
      <div className="field field-toggle field-check"><input id="showStatus" type="checkbox" checked={!hideStatus} onChange={(event) => setHideStatus(!event.target.checked)} /><label htmlFor="showStatus">Afficher l&rsquo;état (En ligne / Hors-ligne)</label></div>
      <div className="field"><label htmlFor="date">Date</label><input id="date" type="date" value={date} onChange={(event) => setDate(event.target.value)} required /></div>

      <p className="preview-note">Traduction anglaise — laissez vide pour reprendre le texte français tel quel.</p>
      <div className="field"><label htmlFor="nameEn">Nom (EN) <span>{nameEn.length}/{limits.name}</span></label><input id="nameEn" value={nameEn} maxLength={limits.name} onChange={(event) => setNameEn(event.target.value)} placeholder={name || "Project name"} /></div>
      <div className="field"><label htmlFor="descriptionEn">Résumé (EN) <span>{descriptionEn.length}/{limits.description}</span></label><textarea id="descriptionEn" value={descriptionEn} maxLength={limits.description} onChange={(event) => setDescriptionEn(event.target.value)} placeholder={description || "English summary"} rows={2} /></div>
      <div className="field"><label htmlFor="contentEn">Présentation (EN) <span>markdown · facultatif</span></label><textarea id="contentEn" className="markdown-input" value={contentEn} maxLength={limits.content} onChange={(event) => setContentEn(event.target.value)} placeholder="Empty: the French presentation is shown." rows={8} /></div>
      {formStatus && <p className={`form-status ${formStatus.type}`} role="status">{formStatus.message}</p>}
      <div className="article-form-actions">
        <button type="submit" disabled={loading}>{loading ? "enregistrement..." : editingProject ? "Enregistrer les modifications →" : "Publier le projet →"}</button>
        {editingProject ? <button type="button" className="delete-button" onClick={handleDelete} disabled={deleting}>{deleting ? "suppression..." : "Supprimer le projet"}</button> : null}
      </div>
    </form>
  </div>;
}
