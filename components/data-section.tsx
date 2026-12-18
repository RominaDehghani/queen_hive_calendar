"use client";

import { useState } from "react";
import { QUEENLESS_DAYS, QUEENLESS_HIVES, days } from "@/lib/data";
import { Key, Section } from "./section";

const hives = [...QUEENLESS_HIVES, ...new Set(days.map((d) => d.hive).filter((h) => !QUEENLESS_HIVES.includes(h)))];
const dates = [...new Set(days.map((d) => d.date))].sort();
const runs = [
  { name: "2 to 7 June", dates: dates.filter((d) => d <= "2022-06-07"), episode: true },
  { name: "16 to 19 June", dates: dates.filter((d) => d > "2022-06-07" && d < "2022-07-01"), episode: false },
  { name: "4 to 17 July", dates: dates.filter((d) => d >= "2022-07-01"), episode: false },
];
const cell = new Map(days.map((d) => [`${d.hive} ${d.date}`, d]));
const dayName = (d: string) => `${Number(d.slice(8))} ${d < "2022-07" ? "June" : "July"}`;

type Mode = "data" | "P1" | "P2" | "P3";

/* What one test fold looks like on the real hive-day grid. */
const modes: { id: Mode; name: string; caption: (day: string, hive: string) => string }[] = [
  { id: "data", name: "Data", caption: () => "Numbers: recordings per day" },
  { id: "P1", name: "Random split", caption: () => "Test segments come from every hive and day" },
  { id: "P2", name: "New day", caption: (day) => `Test: ${dayName(day)}. Its hives were seen in training` },
  { id: "P3", name: "New hive", caption: (_, hive) => `Test: hive ${hive}. Never seen in training` },
];

export function DataSection() {
  const [mode, setMode] = useState<Mode>("data");
  const [day, setDay] = useState("2022-06-03");
  const [hive, setHive] = useState("3690");
  const current = modes.find((m) => m.id === mode)!;
  const isTest = (h: string, d: string) => (mode === "P2" ? d === day : mode === "P3" ? h === hive : true);

  return (
    <Section
      id="data"
      title={
        <>
          83 hive-days,{" "}
          <span className="inline-block bg-queen-500 px-2 pt-1 pb-2 text-white">{QUEENLESS_DAYS} queenless</span>
        </>
      }
      note="UrBAN 2022: 9 hives, 307 recordings"
    >
      <div className="mb-5 flex flex-wrap items-center gap-x-6 gap-y-3">
        <div role="group" aria-label="Show" className="flex flex-wrap gap-2">
          {modes.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={mode === m.id}
              onClick={() => setMode(m.id)}
              className="px-4 py-2 text-lg font-bold ring-2 ring-ink ring-inset hover:bg-ink/10 aria-pressed:bg-ink aria-pressed:text-white"
            >
              {m.name}
            </button>
          ))}
        </div>
        <p aria-live="polite" className="text-xl font-medium">
          {current.caption(day, hive)}
        </p>
      </div>
      <div className="relative overflow-x-auto" tabIndex={0} role="region" aria-label="Recordings per hive and day">
        <table className="w-full min-w-[60rem] table-fixed border-separate border-spacing-1 text-center">
          <caption className="sr-only">
            Number of recordings per hive and day, with the queen status of each hive-day
          </caption>
          <colgroup>
            <col className="w-28" />
            {runs.map((r, i) => [
              i > 0 && <col key={`${r.name}-gap`} className="w-4" />,
              ...r.dates.map((d) => <col key={d} />),
            ])}
          </colgroup>
          <thead>
            <tr>
              <td />
              {runs.map((r, i) => [
                i > 0 && <td key={`${r.name}-gap`} />,
                <th
                  key={r.name}
                  scope="colgroup"
                  colSpan={r.dates.length}
                  className={`px-2 py-1.5 text-left text-base leading-tight font-bold ${
                    r.episode ? "bg-queen-100 text-queen-700" : "bg-mist"
                  }`}
                >
                  {r.name}
                  {r.episode && ", queenless episode"}
                </th>,
              ])}
            </tr>
            <tr>
              <td />
              {runs.map((r, i) => [
                i > 0 && <td key={`${r.name}-gap`} />,
                ...r.dates.map((d) => (
                  <th key={d} scope="col" className="p-0 text-base font-medium">
                    <button
                      type="button"
                      aria-label={`Hold out ${dayName(d)}`}
                      onClick={() => {
                        setDay(d);
                        setMode("P2");
                      }}
                      className={`w-full py-0.5 ${mode === "P2" && d === day ? "bg-cal-500 text-white" : "text-ink-soft hover:bg-cal-100"}`}
                    >
                      {Number(d.slice(8))}
                    </button>
                  </th>
                )),
              ])}
            </tr>
          </thead>
          <tbody>
            {hives.map((h) => (
              <tr key={h}>
                <th scope="row" className="p-0 text-left text-lg">
                  <button
                    type="button"
                    aria-label={`Hold out hive ${h}`}
                    onClick={() => {
                      setHive(h);
                      setMode("P3");
                    }}
                    className={`w-full px-1 py-0.5 text-left ${
                      mode === "P3" && h === hive ? "bg-hive" : "hover:bg-hive-100"
                    } ${QUEENLESS_HIVES.includes(h) ? "font-bold text-queen-700" : "font-medium"}`}
                  >
                    Hive {h}
                  </button>
                </th>
                {runs.map((r, i) => [
                  i > 0 && <td key={`${r.name}-gap`} />,
                  ...r.dates.map((d) => {
                    const x = cell.get(`${h} ${d}`);
                    if (!x) return <td key={d} className="h-9 bg-mist" />;
                    const status = x.queenless ? "queenless" : "with queen";
                    const test = isTest(h, d);
                    return (
                      <td
                        key={d}
                        title={`Hive ${h}, ${dayName(d)}: ${status}, ${x.recordings} recordings`}
                        className={`num relative h-9 rounded-xs text-xl transition-opacity duration-300 ${
                          x.queenless ? "bg-queen-500 text-white" : "bg-context-100"
                        } ${mode !== "data" && !test ? "opacity-25" : ""} ${
                          (mode === "P2" || mode === "P3") && test ? "ring-3 ring-ink ring-inset" : ""
                        }`}
                      >
                        {mode === "P1" && <span aria-hidden className="absolute inset-x-0 bottom-0 h-1/4 bg-ink" />}
                        {x.recordings}
                        <span className="sr-only">
                          {" "}
                          {status}
                          {mode !== "data" && test ? ", test" : ""}
                        </span>
                      </td>
                    );
                  }),
                ])}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-1 text-lg">
        <Key swatch="bg-queen-500">Queenless</Key>
        <Key swatch="bg-context-100">With queen</Key>
        {mode === "P1" && <Key swatch="bg-ink">Test share, 1 in 5</Key>}
        {(mode === "P2" || mode === "P3") && <Key swatch="ring-3 ring-ink ring-inset">Test</Key>}
        {mode !== "data" && <li className="text-ink-soft">Click a day or a hive to change the test</li>}
      </ul>
    </Section>
  );
}
