import Link from "next/link";
import type { ReactNode } from "react";
import { highlightTitle } from "@/components/highlighted-title";
import { NotesResizer } from "@/components/notes-resizer";
import { LanguageToggle } from "@/components/language-toggle";
import { ThemeToggle } from "@/components/theme-toggle";
import { Bi } from "@/components/i18n";
import type { Article } from "@/lib/articles";
import { formatDate } from "@/lib/format";

// The blog as the macOS Notes app: tags are folders, articles are notes, the open article is the note
// on the right. /blog and /articles/[slug] render the same window; every folder and note is a real link
// (?tag / ?sort keep the context). On phones one column shows at a time, like Notes on iPhone:
// folders (?view=folders) → notes (/blog) → note (/articles/[slug]).

export type SortOrder = "asc" | "desc" | "views";

export function parseSort(sort?: string): SortOrder {
  return sort === "asc" || sort === "views" ? sort : "desc";
}

export function blogHref(next: { tag?: string; sort?: SortOrder; view?: "folders" }) {
  const params = new URLSearchParams();
  if (next.view) params.set("view", next.view);
  if (next.tag) params.set("tag", next.tag);
  if (next.sort && next.sort !== "desc") params.set("sort", next.sort);
  const qs = params.toString();
  return qs ? `/blog?${qs}` : "/blog";
}

function noteHref(slug: string, tag?: string, sort?: SortOrder) {
  const qs = blogHref({ tag, sort }).split("?")[1];
  return qs ? `/articles/${slug}?${qs}` : `/articles/${slug}`;
}

function FolderIcon() {
  return (
    <svg className="notes-folder-icon" viewBox="0 0 20 16" width="18" height="15" aria-hidden="true">
      <path d="M2 3.2C2 2.5 2.5 2 3.2 2h4.1l1.6 1.8h7.9c.7 0 1.2.5 1.2 1.2v8c0 .7-.5 1.2-1.2 1.2H3.2C2.5 14.2 2 13.7 2 13z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M2 6h16" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

function sortArticles(articles: Article[], sort: SortOrder) {
  return [...articles].sort((a, b) => {
    if (sort === "views") return b.views - a.views;
    return sort === "asc" ? a.createdAt.localeCompare(b.createdAt) : b.createdAt.localeCompare(a.createdAt);
  });
}

export function NotesApp({ articles, tag, sort, activeSlug, view, close, children }: { articles: Article[]; tag?: string; sort: SortOrder; activeSlug?: string; view?: string; close?: ReactNode; children: ReactNode }) {
  const tagCounts = new Map<string, number>();
  for (const article of articles) for (const keyword of article.keywords) tagCounts.set(keyword, (tagCounts.get(keyword) ?? 0) + 1);
  const folders = [...tagCounts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const notes = sortArticles(tag ? articles.filter((article) => article.keywords.includes(tag)) : articles, sort);

  // Group the notes by year like Notes does; sorted by views there is a single group.
  const groups: { label: ReactNode; items: Article[] }[] = [];
  for (const note of notes) {
    const key = sort === "views" ? "views" : note.createdAt.slice(0, 4);
    const last = groups.at(-1);
    if (last && last.items[0] && (sort === "views" || last.items[0].createdAt.slice(0, 4) === key)) last.items.push(note);
    else groups.push({ label: sort === "views" ? <Bi fr="Les plus vues" en="Most viewed" /> : key, items: [note] });
  }

  const pane = activeSlug ? "note" : view === "folders" ? "folders" : "list";
  const sorts: { id: SortOrder; label: ReactNode }[] = [
    { id: "desc", label: <Bi fr="Récents" en="Newest" /> },
    { id: "asc", label: <Bi fr="Anciens" en="Oldest" /> },
    { id: "views", label: <Bi fr="Vues" en="Views" /> },
  ];

  return (
    <div className={`notes-app notes-pane-${pane}`}>
      <NotesResizer />
      <aside className="notes-sidebar" aria-label="Dossiers">
        {/* On the home page the red light is a real close button (`close`), as on the other panels. */}
        <div className="notes-lights">{close ?? <i aria-hidden="true" />}<i aria-hidden="true" /><i aria-hidden="true" /></div>
        <p className="notes-section">koddeur</p>
        <nav className="notes-folders">
          <Link href={blogHref({ sort })} className={!tag ? "active" : undefined} aria-current={!tag ? "page" : undefined}>
            <FolderIcon /><span><Bi fr="Tous les articles" en="All articles" /></span><b>{articles.length}</b>
          </Link>
          {folders.map(([keyword, count]) => (
            <Link key={keyword} href={blogHref({ tag: keyword, sort })} className={tag === keyword ? "active" : undefined} aria-current={tag === keyword ? "page" : undefined}>
              <FolderIcon /><span>{keyword}</span><b>{count}</b>
            </Link>
          ))}
        </nav>
      </aside>

      <section className="notes-list" aria-label="Notes">
        <div className="notes-toolbar">
          <Link href={blogHref({ tag, sort, view: "folders" })} className="notes-back">‹ <Bi fr="Dossiers" en="Folders" /></Link>
          <span className="notes-count"><Bi fr={`${notes.length} ${notes.length > 1 ? "notes" : "note"}`} en={`${notes.length} ${notes.length > 1 ? "notes" : "note"}`} /></span>
          <nav className="notes-sort" aria-label="Tri">
            {sorts.map((option) => (
              <Link key={option.id} href={blogHref({ tag, sort: option.id })} className={sort === option.id ? "active" : undefined}>{option.label}</Link>
            ))}
          </nav>
        </div>
        {/* Phones only: the folder sidebar is hidden there, so the list names its folder like Notes on iPhone. */}
        <h2 className="notes-list-title">{tag ?? <Bi fr="Tous les articles" en="All articles" />}</h2>
        <div className="notes-scroll">
          {groups.map((group, index) => (
            <div key={index} className="notes-group">
              <p className="notes-group-label">{group.label}</p>
              {group.items.map((note) => (
                <Link key={note.slug} href={noteHref(note.slug, tag, sort)} className={note.slug === activeSlug ? "notes-item active" : "notes-item"} aria-current={note.slug === activeSlug ? "page" : undefined}>
                  <span className="notes-item-title"><Bi fr={highlightTitle(note.title)} en={highlightTitle(note.en?.title ?? note.title)} /></span>
                  <span className="notes-item-row">
                    <time>{formatDate(note.createdAt)}</time>
                    <span className="notes-item-desc"><Bi fr={note.description} en={note.en?.description ?? note.description} /></span>
                  </span>
                </Link>
              ))}
            </div>
          ))}
          {!notes.length ? <p className="notes-empty"><Bi fr="Aucune note dans ce dossier." en="No note in this folder." /></p> : null}
        </div>
      </section>

      <section className="notes-doc">
        <div className="notes-toolbar">
          <Link href={blogHref({ tag, sort })} className="notes-back">‹ {tag ? `#${tag}` : <Bi fr="Notes" en="Notes" />}</Link>
          <LanguageToggle className="notes-round notes-lang" />
          <ThemeToggle className="notes-round notes-theme" />
        </div>
        <div className="notes-scroll notes-doc-body">{children}</div>
      </section>
    </div>
  );
}
