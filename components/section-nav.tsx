"use client";

import { useEffect, useMemo, useState } from "react";

const links = [
  ["problem", "Problem"],
  ["listen", "Listen"],
  ["data", "Data"],
  ["methods", "Methods"],
  ["protocols", "Tests"],
  ["results", "Results"],
  ["offsets", "Why"],
  ["conclusion", "Conclusion"],
] as const;

export function SectionNav({ audio }: { audio: boolean }) {
  const shown = useMemo(() => links.filter(([id]) => audio || id !== "listen"), [audio]);
  const [current, setCurrent] = useState("");

  useEffect(() => {
    const seen = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setCurrent(e.target.id);
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    for (const [id] of shown) {
      const el = document.getElementById(id);
      if (el) seen.observe(el);
    }
    return () => seen.disconnect();
  }, [shown]);

  return (
    <nav aria-label="Sections" className="sticky top-0 z-30 overflow-x-auto bg-ink text-white">
      <ul className="mx-auto flex w-max min-w-full max-w-[100rem] gap-1 px-4 lg:px-6">
        {shown.map(([id, name]) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={current === id ? "true" : undefined}
              className="my-2 block px-3 py-2 text-base font-semibold whitespace-nowrap -outline-offset-2 outline-white hover:bg-white/15 aria-[current]:bg-white aria-[current]:text-ink"
            >
              {name}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
