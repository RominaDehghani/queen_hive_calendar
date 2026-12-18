import type { ReactNode } from "react";

/* One block of the presentation: a full-width color field with a headline and one exhibit. */
export function Section({
  id,
  title,
  note,
  className = "",
  children,
}: {
  id: string;
  title: ReactNode;
  note?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`scroll-mt-14 ${className}`}>
      <div className="mx-auto max-w-[100rem] px-6 py-12 lg:px-12 lg:py-14">
        <header className="flex flex-wrap items-end justify-between gap-x-12 gap-y-3">
          <h2 id={`${id}-title`} className="display text-[clamp(2.7rem,5.2vw,5.4rem)]">
            {title}
          </h2>
          {note && <p className="pb-1 text-xl font-medium">{note}</p>}
        </header>
        <div className="mt-9">{children}</div>
      </div>
    </section>
  );
}

export function Key({ swatch, children }: { swatch: string; children: ReactNode }) {
  return (
    <li className="flex items-center gap-2">
      <span aria-hidden className={`size-4 shrink-0 ${swatch}`} /> {children}
    </li>
  );
}
