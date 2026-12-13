"use client";

import { useEffect, useRef } from "react";

// Drag handles between the Notes window's columns (folders | notes | note), like the real app.
// Widths live in two CSS variables on .notes-app (--n-side-w, --n-list-w) and are remembered per
// browser. Arrow keys nudge a focused handle, double-click restores the default width. Desktop only.

const STORAGE_KEY = "notes-columns";
const LIMITS = { side: [160, 340], list: [220, 520] } as const;
type Column = keyof typeof LIMITS;
const VARS: Record<Column, string> = { side: "--n-side-w", list: "--n-list-w" };
const PANES: Record<Column, string> = { side: ".notes-sidebar", list: ".notes-list" };

const clamp = (column: Column, value: number) => Math.round(Math.min(LIMITS[column][1], Math.max(LIMITS[column][0], value)));

function readStored(): Partial<Record<Column, number>> {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
    return typeof parsed === "object" && parsed ? parsed : {};
  } catch {
    return {};
  }
}

function store(widths: Partial<Record<Column, number>>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...readStored(), ...widths }));
  } catch {}
}

function Handle({ column, label }: { column: Column; label: string }) {
  const drag = useRef<{ x: number; width: number } | null>(null);
  const app = (element: HTMLElement) => element.closest<HTMLElement>(".notes-app");
  const width = (element: HTMLElement) => app(element)?.querySelector<HTMLElement>(PANES[column])?.getBoundingClientRect().width ?? 0;
  const apply = (element: HTMLElement, value: number) => {
    const next = clamp(column, value);
    app(element)?.style.setProperty(VARS[column], `${next}px`);
    element.setAttribute("aria-valuenow", String(next));
    return next;
  };

  return (
    <div
      className={`notes-resize notes-resize-${column}`}
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      aria-valuemin={LIMITS[column][0]}
      aria-valuemax={LIMITS[column][1]}
      tabIndex={0}
      onPointerDown={(event) => {
        event.preventDefault();
        try { event.currentTarget.setPointerCapture(event.pointerId); } catch {} // keeps the drag when the pointer leaves the strip
        drag.current = { x: event.clientX, width: width(event.currentTarget) };
        app(event.currentTarget)?.setAttribute("data-resizing", "");
      }}
      onPointerMove={(event) => {
        if (drag.current) apply(event.currentTarget, drag.current.width + event.clientX - drag.current.x);
      }}
      onPointerUp={(event) => {
        if (!drag.current) return;
        drag.current = null;
        app(event.currentTarget)?.removeAttribute("data-resizing");
        store({ [column]: Math.round(width(event.currentTarget)) });
      }}
      onPointerCancel={(event) => {
        drag.current = null;
        app(event.currentTarget)?.removeAttribute("data-resizing");
      }}
      onDoubleClick={(event) => {
        app(event.currentTarget)?.style.removeProperty(VARS[column]);
        const stored = readStored();
        delete stored[column];
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(stored)); } catch {}
      }}
      onKeyDown={(event) => {
        const step = event.shiftKey ? 40 : 10;
        const delta = event.key === "ArrowLeft" ? -step : event.key === "ArrowRight" ? step : 0;
        if (!delta) return;
        event.preventDefault();
        event.stopPropagation(); // the home page laptop listens to arrow keys too
        store({ [column]: apply(event.currentTarget, width(event.currentTarget) + delta) });
      }}
    />
  );
}

export function NotesResizer() {
  const anchor = useRef<HTMLSpanElement>(null);
  // Restore the widths chosen earlier in this browser.
  useEffect(() => {
    const element = anchor.current?.closest<HTMLElement>(".notes-app");
    if (!element) return;
    const stored = readStored();
    for (const column of Object.keys(VARS) as Column[]) {
      const value = stored[column];
      if (typeof value === "number") element.style.setProperty(VARS[column], `${clamp(column, value)}px`);
    }
  }, []);

  return (
    <>
      <span ref={anchor} hidden />
      <Handle column="side" label="Redimensionner les dossiers" />
      <Handle column="list" label="Redimensionner la liste des notes" />
    </>
  );
}
