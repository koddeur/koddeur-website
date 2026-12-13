import Link from "next/link";
import { Bi } from "@/components/i18n";
import { LanguageToggle } from "@/components/language-toggle";
import { AdminLink } from "@/components/admin-link";
import { Logo } from "@/components/logo";
import { NotesApp, parseSort } from "@/components/notes-app";
import { ThemeToggle } from "@/components/theme-toggle";
import { getListedArticles } from "@/lib/articles";

export const dynamic = "force-dynamic";

export default async function BlogHome({ searchParams }: { searchParams: Promise<{ tag?: string; sort?: string; view?: string }> }) {
  const { tag, sort, view } = await searchParams;
  const articles = await getListedArticles();

  return (
    <main className="shell notes-shell monochrome glass-ui">
      <header className="home-header">
        <div className="home-nav"><Logo href="/" mark={false} /><div className="nav-actions"><AdminLink /><LanguageToggle /><ThemeToggle /></div></div>
      </header>

      <NotesApp articles={articles} tag={tag} sort={parseSort(sort)} view={view}>
        <div className="notes-placeholder">
          <h1>Blog</h1>
          <p><Bi fr="Choisis une note pour la lire." en="Pick a note to read it." /></p>
        </div>
      </NotesApp>

      <footer>
        <span>© {new Date().getFullYear()} koddeur</span>
        <nav className="footer-links">
          <Link href="/"><Bi fr="Accueil" en="Home" /></Link>
          <Link href="/blog">Blog</Link>
        </nav>
      </footer>
    </main>
  );
}
