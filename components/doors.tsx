"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { configs, dateOnly, days, hiveProbe, range, sameDay } from "@/lib/data";
import { DateChart, ProbeChart, SameDayChart } from "./door-charts";

const hex = (x: number, cy: number, r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return `${(x + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
  }).join(" ");

const queenlessDates = new Set(days.filter((d) => d.queenless).map((d) => d.date));

const crown = <path d="M30 260V70l60 80 60-130 60 130 60-80v190Z" className="fill-ink" />;

const nest = [
  [98, 228],
  [150, 228],
  [202, 228],
  [72, 183],
  [124, 183],
  [176, 183],
  [228, 183],
  [98, 138],
  [202, 138],
].map(([x, cy]) => <polygon key={`${x}-${cy}`} points={hex(x, cy, 28)} className="fill-ink" />);

/* June 2022 starts on a Wednesday. White squares are days with a queenless hive in the subset. */
const june = Array.from({ length: 30 }, (_, i) => {
  const n = i + 2;
  const date = `2022-06-${String(i + 1).padStart(2, "0")}`;
  return (
    <rect
      key={date}
      x={22 + (n % 7) * 37}
      y={62 + Math.floor(n / 7) * 40}
      width={31}
      height={33}
      rx={4}
      className={queenlessDates.has(date) ? "fill-white" : "fill-ink"}
    />
  );
});

const doors: {
  name: string;
  question: string;
  color: string;
  art: ReactNode;
  figure: string;
  caption: string;
  chart: ReactNode;
}[] = [
  {
    name: "Queen",
    question: "Does sound reveal the queen?",
    color: "bg-queen",
    art: crown,
    figure: range(configs.map((c) => sameDay[c.id].auc)),
    caption: "AUROC\nchance 0.50",
    chart: <SameDayChart />,
  },
  {
    name: "Hive",
    question: "Does sound reveal the hive?",
    color: "bg-hive",
    art: nest,
    figure: Math.max(...Object.values(hiveProbe)).toFixed(3),
    caption: "accuracy\nchance 0.11",
    chart: <ProbeChart />,
  },
  {
    name: "Calendar",
    question: "Does the date work without sound?",
    color: "bg-cal",
    art: june,
    figure: dateOnly.P3.auc.toFixed(2),
    caption: "AUROC\ndate only",
    chart: <DateChart />,
  },
];

export function Doors() {
  const [open, setOpen] = useState<number | null>(null);
  const row = useRef<HTMLDivElement>(null);

  /* For presenting: with a door open, arrow keys move between doors and Escape closes. */
  useEffect(() => {
    if (open === null) return;
    /* On a short screen, scroll the title bar away so the whole chart is visible. */
    if (window.innerWidth >= 1024) row.current?.scrollIntoView({ block: "nearest" });
    const onKey = (e: KeyboardEvent) => {
      /* Ignore the keys once the presenter has scrolled on to the sections below. */
      if ((row.current?.getBoundingClientRect().bottom ?? 0) < window.innerHeight / 2) return;
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((open + 1) % doors.length);
      if (e.key === "ArrowLeft") setOpen((open + doors.length - 1) % doors.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div ref={row} className="min-h-0 flex-1">
      <div className="doors flex h-full flex-col lg:flex-row" data-any={open !== null}>
        {doors.map((d, i) => {
          const isOpen = open === i;
          return (
            <div
              key={d.name}
              data-open={isOpen}
              className={`door relative flex flex-col overflow-hidden ${d.color} ${isOpen ? "" : "max-lg:min-h-48"}`}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`door-${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
                className={`z-10 flex shrink-0 flex-col gap-3 px-6 pt-6 text-left -outline-offset-8 lg:px-8 lg:pt-7 ${
                  isOpen ? "" : "after:absolute after:inset-0"
                }`}
              >
                <span className="door-name num block font-black">{d.name}</span>
                <span
                  className={`block max-w-[26ch] text-xl leading-snug font-medium text-balance transition-opacity duration-300 ${
                    open !== null && !isOpen ? "lg:opacity-0" : ""
                  } ${isOpen ? "max-w-none!" : ""}`}
                >
                  {d.question}
                </span>
              </button>

              <div
                aria-hidden
                className={`pointer-events-none absolute right-0 bottom-0 h-3/5 w-1/4 transition-opacity duration-300 lg:inset-x-0 lg:h-[56%] lg:w-auto ${
                  isOpen ? "opacity-0" : ""
                }`}
              >
                <svg viewBox="0 0 300 260" preserveAspectRatio="xMidYMax meet" className="size-full">
                  {d.art}
                </svg>
              </div>

              <div id={`door-${i}`} className="door-panel flex min-h-0 flex-1 flex-col px-4 pt-5 lg:px-8">
                <p className="mb-5 flex items-center gap-4 px-2 lg:absolute lg:top-7 lg:right-8 lg:mb-0 lg:max-w-[46%] lg:px-0">
                  <span className="num shrink-0 bg-ink px-4 py-3 text-[clamp(2.4rem,3.9vw,4rem)] text-white">
                    {d.figure}
                  </span>
                  <span className="text-xl leading-tight font-medium whitespace-pre-line">{d.caption}</span>
                </p>
                <div className="flex min-h-0 flex-1 flex-col gap-5 bg-white px-5 pt-6 pb-5 lg:px-9">{d.chart}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
