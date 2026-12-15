"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Bi } from "@/components/i18n";

// Horizontal, swipeable strip of a project's photos; a click opens a lightbox that steps through them.
export function ProjectGallery({ images, alt }: { images: string[]; alt: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const count = images.length;

  useEffect(() => {
    if (open === null) return;
    // Capture phase + stopImmediatePropagation: arrows and Escape must not also slide or close the home page laptop.
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(null);
      else if (event.key === "ArrowRight") setOpen((index) => (index === null ? index : (index + 1) % count));
      else if (event.key === "ArrowLeft") setOpen((index) => (index === null ? index : (index - 1 + count) % count));
      else return;
      event.preventDefault();
      event.stopImmediatePropagation();
    }
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [open, count]);

  if (!count) return null;
  const step = (offset: number) => setOpen((index) => (index === null ? index : (index + offset + count) % count));

  return (
    <>
      <div className={`project-gallery${count === 1 ? " single" : ""}`}>
        {images.map((src, index) => (
          <button type="button" key={`${src}-${index}`} className="project-gallery-item" onClick={() => setOpen(index)}>
            <img src={src} alt="" loading={index ? "lazy" : "eager"} />
            <span className="sr-only"><Bi fr={`Agrandir la photo ${index + 1} de ${alt}`} en={`Enlarge photo ${index + 1} of ${alt}`} /></span>
          </button>
        ))}
      </div>
      {open !== null ? createPortal(
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={alt} onClick={() => setOpen(null)}>
          <button type="button" className="lightbox-close" onClick={() => setOpen(null)}>
            ✕<span className="sr-only"><Bi fr="Fermer" en="Close" /></span>
          </button>
          {count > 1 ? (
            <>
              <button type="button" className="lightbox-nav prev" onClick={(event) => { event.stopPropagation(); step(-1); }} aria-label="Photo précédente">‹</button>
              <button type="button" className="lightbox-nav next" onClick={(event) => { event.stopPropagation(); step(1); }} aria-label="Photo suivante">›</button>
              <span className="lightbox-count">{open + 1} / {count}</span>
            </>
          ) : null}
          <img src={images[open]} alt={`${alt} — ${open + 1}/${count}`} onClick={(event) => event.stopPropagation()} />
        </div>,
        document.body,
      ) : null}
    </>
  );
}
