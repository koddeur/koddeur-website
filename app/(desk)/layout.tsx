import { AboutContent } from "@/components/about-content";
import { ContactForm } from "@/components/contact-form";
import { HomeKeyboard } from "@/components/home-keyboard";
import { MacWindow } from "@/components/mac-window";
import { Bi } from "@/components/i18n";
import { ProjectsContent } from "@/components/projects-content";
import { getProjects } from "@/lib/projects";
import { socials } from "@/lib/site";

// The desk: the home page laptop, shared by /, /blog and /articles/[slug]. Each of those pages only
// renders the blog panel above the laptop (`children`), so moving between them keeps the laptop
// mounted and reads the blog in place. /blog and /articles/* open with the laptop slid down.

// Promethee only lives on the keyboard (it is not in `socials`).
// On the keyboard, CodinGame's spot goes to the contact key and CodinGame takes Bluesky's place.
const keyboardSocials = socials.filter((social) => social.id !== "codingame" && social.id !== "bluesky");
const codingame = socials.find((social) => social.id === "codingame")!;
const socialKeys = [...keyboardSocials.slice(0, 5), codingame, ...keyboardSocials.slice(5), { id: "promethee", href: "https://www.promethee.io/koddeur" }];

export default async function DeskLayout({ children }: { children: React.ReactNode }) {
  const projects = await getProjects();
  return (
    <main className="shell home-test">
      <HomeKeyboard
        socials={socialKeys}
        contact={<MacWindow className="mac-window-compose" title={<Bi fr="Nouveau message" en="New message" />}><ContactForm /></MacWindow>}
        blog={children}
        projects={<MacWindow title={<><Bi fr="Projets" en="Projects" /><span className="mac-title-count">{projects.length} <Bi fr="projets" en="projects" /></span></>}><ProjectsContent projects={projects} /></MacWindow>}
        about={<MacWindow title={<Bi fr="À propos" en="About" />}><AboutContent /></MacWindow>}
      />
    </main>
  );
}
