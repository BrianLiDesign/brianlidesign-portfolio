"use client";

import { type ReactNode, useEffect, useRef } from "react";

export function DebugEntryList({ children }: { children: ReactNode }) {
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function openLinkedEntry() {
      const entry = document.getElementById(window.location.hash.slice(1));
      if (!(entry instanceof HTMLDetailsElement) || !list.current?.contains(entry)) return;

      entry.open = true;
      entry.querySelector("summary")?.focus({ preventScroll: true });
      entry.scrollIntoView({ block: "start", behavior: "instant" });
    }

    openLinkedEntry();
    window.addEventListener("hashchange", openLinkedEntry);
    return () => window.removeEventListener("hashchange", openLinkedEntry);
  }, []);

  return <div className="debug-list" ref={list}>{children}</div>;
}
