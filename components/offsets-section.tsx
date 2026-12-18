"use client";

import { useState } from "react";
import { QUEENLESS_HIVES, days, f2, offsets } from "@/lib/data";
import { Key, Section } from "./section";

type Shown = keyof typeof offsets;

const options: { id: Shown; name: string }[] = [
  { id: "F1-N0", name: "MFCC, baseline" },
  { id: "F2-N1+N2", name: "Log-mel, combined" },
];

const MIN = -3.75;
const MAX = 0.95;
const x = (v: number) => `${((v - MIN) / (MAX - MIN)) * 100}%`;
const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;

const scoresOf = (id: Shown, hive: string) =>
  days.flatMap((d, i) => (d.hive === hive ? [{ ...d, score: offsets[id].values[i] }] : []));

/* The order stays fixed when the configuration changes, so each hive keeps its row. */
const hives = [...new Set(days.map((d) => d.hive))].sort(
  (a, b) => mean(scoresOf("F1-N0", b).map((d) => d.score)) - mean(scoresOf("F1-N0", a).map((d) => d.score)),
);

const day = (date: string) => `${Number(date.slice(8))} ${date.slice(5, 7) === "06" ? "June" : "July"}`;

export function OffsetsSection() {
  const [shown, setShown] = useState<Shown>("F1-N0");

  return (
    <Section id="offsets" className="bg-hive" title="Why? The hive sets the score" note="One dot is one day">
      <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.6fr)]">
        <div className="flex flex-col">
          <div role="group" aria-label="Configuration" className="flex w-fit flex-col gap-2">
            {options.map((o) => (
              <button
                key={o.id}
                type="button"
                aria-pressed={shown === o.id}
                onClick={() => setShown(o.id)}
                className="px-4 py-2 text-left text-lg font-bold ring-2 ring-ink ring-inset hover:bg-ink/10 aria-pressed:bg-ink aria-pressed:text-white"
              >
                {o.name}
              </button>
            ))}
          </div>
          <div aria-live="polite" className="mt-8">
            <p className="num text-[clamp(6rem,11vw,11.5rem)] leading-[0.85]">
              {Math.round(offsets[shown].eta2 * 100)}%
            </p>
            <p className="mt-4 max-w-[16ch] text-2xl leading-tight font-bold">of the score variance is between hives</p>
          </div>
        </div>

        <div className="bg-white px-5 pt-5 pb-4 lg:px-8">
          <div className="grid grid-cols-[5.5rem_1fr]">
            <div />
            <div className="relative h-8 text-base font-medium text-ink-soft">
              <span className="absolute mr-2.5 whitespace-nowrap" style={{ right: `calc(100% - ${x(0)})` }}>
                model says queen
              </span>
              <span className="absolute whitespace-nowrap max-sm:hidden" style={{ left: x(0), marginLeft: "0.625rem" }}>
                queenless
              </span>
            </div>
            {hives.map((h) => {
              const list = scoresOf(shown, h);
              const m = mean(list.map((d) => d.score));
              return (
                <div key={h} className="contents">
                  <p
                    className={`flex h-11 items-center text-lg ${
                      QUEENLESS_HIVES.includes(h) ? "font-bold text-queen-700" : "font-medium"
                    }`}
                  >
                    Hive {h}
                  </p>
                  <div className="relative h-11 border-b border-line">
                    <span
                      aria-hidden
                      className="absolute -inset-y-px border-l-2 border-dashed border-ink/70"
                      style={{ left: x(0) }}
                    />
                    {list
                      .toSorted((a, b) => Number(a.queenless) - Number(b.queenless))
                      .map((d) => (
                        <span
                          key={d.date}
                          title={`Hive ${h}, ${day(d.date)}, ${d.queenless ? "queenless" : "with queen"}: ${f2(d.score)}`}
                          className={`absolute top-1/2 size-4.5 -translate-1/2 rounded-full ring-2 ring-white transition-[left] duration-700 ease-door ${
                            d.queenless ? "bg-queen-500" : "bg-context"
                          }`}
                          style={{ left: x(d.score) }}
                        />
                      ))}
                    <span
                      title={`Mean of hive ${h}: ${f2(m)}`}
                      className="absolute inset-y-1 w-1 -translate-x-1/2 bg-ink transition-[left] duration-700 ease-door"
                      style={{ left: x(m) }}
                    />
                  </div>
                </div>
              );
            })}
            <div />
            <div aria-hidden className="relative h-7 text-sm text-ink-soft">
              {[-3, -2, -1, 0].map((t) => (
                <span key={t} className="absolute top-1 -translate-x-1/2" style={{ left: x(t) }}>
                  {t === 0 ? "0" : `−${-t}`}
                </span>
              ))}
            </div>
          </div>
          <ul className="mt-2 flex flex-wrap gap-x-7 gap-y-1 text-lg">
            <Key swatch="rounded-full bg-queen-500">Queenless</Key>
            <Key swatch="rounded-full bg-context">With queen</Key>
            <li className="flex items-center gap-2">
              <span aria-hidden className="h-5 w-1 bg-ink" /> Hive mean
            </li>
          </ul>
        </div>
      </div>
    </Section>
  );
}
