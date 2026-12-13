import type { ReactNode } from "react";
import { Bi } from "@/components/i18n";
import { MacCloseButton } from "@/components/keyboard-rig";
import { NotesApp, parseSort } from "@/components/notes-app";
import { getListedArticles } from "@/lib/articles";

// Blog panel above the home page laptop: the Notes window, whose red light slides the laptop back.
// Without `children` the note pane invites to pick a note (/ and /blog).
export async function BlogPanel({ tag, sort, view, activeSlug, children }: { tag?: string; sort?: string; view?: string; activeSlug?: string; children?: ReactNode }) {
  const articles = await getListedArticles();
  return (
    <NotesApp articles={articles} tag={tag} sort={parseSort(sort)} view={view} activeSlug={activeSlug} close={<MacCloseButton />}>
      {children ?? (
        <div className="notes-placeholder">
          <h1>Blog</h1>
          <p><Bi fr="Choisis une note pour la lire." en="Pick a note to read it." /></p>
        </div>
      )}
    </NotesApp>
  );
}
