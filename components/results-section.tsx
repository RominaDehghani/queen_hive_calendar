"use client";

import { useState } from "react";
import {
  QUEENLESS_DAYS,
  QUEENRIGHT_DAYS,
  aurocColor,
  ci,
  conditions,
  configs,
  dateOnly,
  f2,
  features,
  main,
  protocolNames,
  type Config,
  type Protocol,
} from "@/lib/data";
import { Key, Section } from "./section";

const protocols = (["P1", "P2", "P3"] as const).map((id) => ({ id, name: protocolNames[id] }));

const bounds = (p: Protocol) => {
  const all = configs.map((c) => main[c.id][p].auc);
  return [Math.min(...all), Math.max(...all)];
};

export function ResultsSection() {
  const [picked, setPicked] = useState<Config>("F1-N0");
  const config = configs.find((c) => c.id === picked)!;

  return (
    <Section
      id="results"
      className="bg-mist"
      title="New hive: chance or worse"
      note="AUROC: 1 is perfect, 0.5 is chance"
    >
      <div role="region" aria-label="Results of all configurations" tabIndex={0} className="relative overflow-x-auto">
        <table className="w-full min-w-[62rem] table-fixed border-separate border-spacing-x-1 border-spacing-y-1 text-center">
          <colgroup>
            <col className="w-48" />
            {protocols.map((p, i) => [
              i > 0 && <col key={`${p.id}-gap`} className="w-5" />,
              ...features.map((f) => <col key={`${p.id}-${f.id}`} />),
            ])}
          </colgroup>
          <thead>
            <tr>
              <td />
              {protocols.map((p, i) => {
                const [lo, hi] = bounds(p.id);
                return [
                  i > 0 && <td key={`${p.id}-gap`} />,
                  <th key={p.id} scope="colgroup" colSpan={3} className="pb-2 text-left font-normal">
                    <span className="block text-2xl font-bold">{p.name}</span>
                    <span className="num mt-1 block text-[clamp(2.6rem,4vw,4.2rem)] whitespace-nowrap">
                      {f2(lo)} <span className="text-[0.5em] text-ink-soft">to</span> {f2(hi)}
                    </span>
                  </th>,
                ];
              })}
            </tr>
            <tr className="text-base">
              <td />
              {protocols.map((p, i) => [
                i > 0 && <td key={`${p.id}-gap`} />,
                ...features.map((f) => (
                  <th key={`${p.id}-${f.id}`} scope="col" className="font-semibold">
                    {f.name}
                  </th>
                )),
              ])}
            </tr>
          </thead>
          <tbody>
            {conditions.map((c) => (
              <tr key={c.id}>
                <th scope="row" className="pr-3 text-left text-lg leading-tight font-semibold">
                  {c.name}
                </th>
                {protocols.map((p, i) => [
                  i > 0 && <td key={`${p.id}-gap`} />,
                  ...features.map((f) => {
                    const id = `${f.id}-${c.id}` as Config;
                    const v = main[id][p.id];
                    return (
                      <td key={`${p.id}-${id}`} className="p-0">
                        <button
                          type="button"
                          onClick={() => setPicked(id)}
                          aria-pressed={picked === id}
                          aria-label={`${f.name}, ${c.name}, ${p.name}: ${f2(v.auc)}`}
                          title={ci(v)}
                          style={aurocColor(v.auc)}
                          className="num relative block h-13 w-full text-[1.75rem] hover:z-10 hover:ring-3 hover:ring-ink/50 aria-pressed:z-10 aria-pressed:ring-4 aria-pressed:ring-ink"
                        >
                          {f2(v.auc)}
                        </button>
                      </td>
                    );
                  }),
                ])}
              </tr>
            ))}
            <tr>
              <th scope="row" className="pr-3 text-left text-lg leading-tight font-semibold text-cal-700">
                Date only
              </th>
              {protocols.map((p, i) => [
                i > 0 && <td key={`${p.id}-gap`} />,
                <td
                  key={p.id}
                  colSpan={3}
                  title={ci(dateOnly[p.id])}
                  className="num h-13 bg-cal-500 text-[1.75rem] text-white"
                >
                  {f2(dateOnly[p.id].auc)}
                </td>,
              ])}
            </tr>
            <tr aria-live="polite">
              <th scope="row" className="pt-6 pr-3 text-left align-top text-lg leading-tight font-semibold">
                {config.feature.name}
                <br />
                {config.condition.name}
              </th>
              {protocols.map((p, i) => [
                i > 0 && <td key={`${p.id}-gap`} />,
                <td key={p.id} colSpan={3} className="pt-6 text-left align-top">
                  <HiveDays {...main[picked][p.id]} />
                </td>,
              ])}
            </tr>
          </tbody>
        </table>
      </div>
      <ul className="mt-5 flex flex-wrap gap-x-8 gap-y-1 text-lg lg:ml-49">
        <Key swatch="rounded-full bg-queen-500">Queenless, found</Key>
        <Key swatch="rounded-full ring-3 ring-inset ring-queen-500">Missed</Key>
        <Key swatch="rounded-full bg-ink">False alarm</Key>
        <li className="font-medium">Click any value</li>
      </ul>
    </Section>
  );
}

/* One dot per hive-day at the decision threshold of the trained model. */
function HiveDays({ sens, spec }: { sens: number; spec: number }) {
  const found = Math.round(sens * QUEENLESS_DAYS);
  const alarms = Math.round((1 - spec) * QUEENRIGHT_DAYS);
  const dots = [
    ...Array.from({ length: QUEENLESS_DAYS }, (_, i) =>
      i < found ? "bg-queen-500" : "ring-3 ring-inset ring-queen-500",
    ),
    ...Array.from({ length: QUEENRIGHT_DAYS }, (_, i) => (i < alarms ? "bg-ink" : "bg-context-100")),
  ];
  return (
    <>
      <p className="flex max-w-96 flex-wrap items-baseline justify-between gap-x-4 text-lg leading-tight">
        <span>
          <b className="num text-[1.7rem] text-queen-500">
            {found} of {QUEENLESS_DAYS}
          </b>{" "}
          found
        </span>
        <span>
          <b className="num text-[1.7rem]">{alarms}</b> false alarms
        </span>
      </p>
      <div aria-hidden className="mt-3 grid max-w-96 grid-cols-[repeat(16,minmax(0,1fr))] gap-1">
        {dots.map((d, i) => (
          <span key={i} className={`aspect-square rounded-full ${d} ${i < QUEENLESS_DAYS ? "mb-2" : ""}`} />
        ))}
      </div>
    </>
  );
}
