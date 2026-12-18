import { Fragment, type ReactNode } from "react";
import {
  PROBE_CHANCE,
  ci,
  conditions,
  configs,
  dateOnly,
  f2,
  features,
  hiveProbe,
  main,
  probeTone,
  protocolNames,
  sameDay,
  type Config,
  type Protocol,
} from "@/lib/data";
import { Key } from "./section";

const pct = (x: number) => `${x * 100}%`;

const ChartTitle = ({ children }: { children: string }) => (
  <h3 className="display text-[clamp(1.9rem,3vw,3.1rem)]">{children}</h3>
);

/* Features across, conditions down, with every name written once. */
function Matrix({ cell }: { cell: (id: Config) => ReactNode }) {
  return (
    <div className="grid flex-1 grid-cols-3 gap-x-5 gap-y-2 lg:grid-cols-[9.5rem_repeat(3,1fr)] lg:grid-rows-[auto_repeat(4,1fr)] lg:gap-x-9">
      <span className="max-lg:hidden" />
      {features.map((f) => (
        <h4 key={f.id} className="text-xl font-bold">
          {f.name}
        </h4>
      ))}
      {conditions.map((c) => (
        <Fragment key={c.id}>
          <p className="self-center text-lg leading-tight font-medium max-lg:col-span-3 max-lg:mt-2">{c.name}</p>
          {features.map((f) => (
            <Fragment key={f.id}>{cell(`${f.id}-${c.id}`)}</Fragment>
          ))}
        </Fragment>
      ))}
    </div>
  );
}

/* Queen: same-day comparison (P4b). Deep pink = the whole interval lies below chance. */
export function SameDayChart() {
  return (
    <>
      <ChartTitle>On the same days, no method beats chance</ChartTitle>
      <Matrix
        cell={(id) => {
          const v = sameDay[id];
          const deep = v.hi < 0.5;
          return (
            <div title={ci(v)} className="relative flex min-h-16 flex-col justify-center">
              <span
                aria-hidden
                className="absolute -inset-y-1 left-1/2 -translate-x-1/2 border-l-2 border-dashed border-ink/60"
              />
              <span
                className={`num relative w-fit -translate-x-1/2 px-2 py-1 text-2xl lg:text-[1.7rem] ${deep ? "bg-queen-500 text-white" : "bg-queen-100"}`}
                style={{ marginLeft: pct(v.auc) }}
              >
                {f2(v.auc)}
              </span>
              <div className="relative mt-1 h-3 bg-mist">
                <div
                  className={`grow-x absolute inset-y-0 origin-left rounded-full ${deep ? "bg-queen-500/55" : "bg-queen-300/60"}`}
                  style={{ left: pct(v.lo), width: pct(v.hi - v.lo) }}
                />
              </div>
              <span className="sr-only">{ci(v)}</span>
            </div>
          );
        }}
      />
      <ul className="flex flex-wrap gap-x-8 gap-y-1 text-lg">
        <Key swatch="bg-queen-500">Below chance</Key>
        <Key swatch="bg-queen-300">Could be chance</Key>
        <ChanceKey>chance 0.50</ChanceKey>
      </ul>
    </>
  );
}

/* Hive: balanced accuracy of the hive-identity probe. Darker amber = more hive information left. */
export function ProbeChart() {
  return (
    <>
      <ChartTitle>The sound identifies the hive</ChartTitle>
      <Matrix
        cell={(id) => {
          const v = hiveProbe[id];
          const gone = v < PROBE_CHANCE;
          return (
            <div className="relative my-auto h-13 bg-mist">
              <div
                className={`grow-x absolute inset-y-0 left-0 origin-left rounded-r ${probeTone(v)}`}
                style={{ width: pct(v) }}
              />
              <span
                aria-hidden
                className="absolute -inset-y-1 border-l-2 border-dashed border-ink"
                style={{ left: pct(PROBE_CHANCE) }}
              />
              <span
                className={`num absolute top-1/2 -translate-y-1/2 text-2xl lg:text-[2rem] ${
                  gone
                    ? "ml-2 bg-ink px-2 py-1 text-hive lg:ml-3"
                    : `-translate-x-full pr-2 lg:pr-3 ${v > 0.9 ? "text-white" : ""}`
                }`}
                style={{ left: pct(Math.max(v, PROBE_CHANCE)) }}
              >
                {v > 0.99 ? v.toFixed(3) : f2(v)}
              </span>
            </div>
          );
        }}
      />
      <ul className="text-lg">
        <ChanceKey>chance 0.11</ChanceKey>
      </ul>
    </>
  );
}

const ChanceKey = ({ children }: { children: string }) => (
  <li className="flex items-center gap-2">
    <span aria-hidden className="h-5 border-l-2 border-dashed border-ink/70" /> {children}
  </li>
);

const steps: { id: Protocol; x: number }[] = [
  { id: "P1", x: 14 },
  { id: "P2", x: 48 },
  { id: "P3", x: 82 },
];
const Y0 = 0.2;
const y = (v: number) => ((v - Y0) / (1.04 - Y0)) * 100;

/* Calendar: date-only baseline (thick blue) against the twelve acoustic configurations (pink). */
export function DateChart() {
  const line = (get: (p: Protocol) => number) => steps.map((s) => `${s.x},${100 - y(get(s.id))}`).join(" ");
  return (
    <>
      <ChartTitle>On a new hive, the date beats every sound method</ChartTitle>
      <div className="flex flex-1 flex-col">
        <div className="relative h-12">
          {steps.map((s) => (
            <h4
              key={s.id}
              className="absolute top-0 -translate-x-1/2 text-center text-xl font-bold whitespace-nowrap max-lg:text-base"
              style={{ left: pct(s.x / 100) }}
            >
              {protocolNames[s.id]}
            </h4>
          ))}
        </div>
        <div className="relative min-h-56 flex-1">
          <div aria-hidden className="absolute inset-y-0 w-[34%] -translate-x-1/2 bg-cal-100" style={{ left: "82%" }} />
          {[0.25, 0.5, 0.75, 1].map((t) => (
            <div
              key={t}
              aria-hidden
              className={`absolute inset-x-0 ${t === 0.5 ? "border-t-2 border-dashed border-ink/60" : "border-t border-line"}`}
              style={{ bottom: pct(y(t) / 100) }}
            >
              <span className="absolute -top-6 left-0 text-sm font-medium text-ink-soft">
                {t === 0.5 ? "0.5 chance" : t}
              </span>
            </div>
          ))}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 size-full overflow-visible"
            role="img"
            aria-label="Acoustic models fall from 0.86 to 1.00 with a random split to 0.25 to 0.57 on unseen hives. The date-only baseline goes from 0.81 to 0.65."
          >
            <g fill="none" strokeLinecap="round" strokeLinejoin="round">
              {configs.map((c) => (
                <polyline
                  key={c.id}
                  points={line((p) => main[c.id][p].auc)}
                  className="stroke-queen-300"
                  strokeWidth={2}
                  vectorEffect="non-scaling-stroke"
                />
              ))}
              <polyline
                points={line((p) => dateOnly[p].auc)}
                className="stroke-cal-500"
                strokeWidth={6}
                vectorEffect="non-scaling-stroke"
              />
            </g>
          </svg>
          {steps.map((s) => {
            const all = configs.map((c) => main[c.id][s.id].auc);
            const best = Math.max(...all);
            const date = dateOnly[s.id].auc;
            const won = date > best;
            return (
              <div key={s.id}>
                {all.map((v, i) => (
                  <span
                    key={configs[i].id}
                    aria-hidden
                    className="absolute size-2.5 -translate-x-1/2 translate-y-1/2 rounded-full bg-queen-500"
                    style={{ left: pct(s.x / 100), bottom: pct(y(v) / 100) }}
                  />
                ))}
                <span
                  aria-hidden
                  className="absolute size-6 -translate-x-1/2 translate-y-1/2 rounded-full bg-cal-500 ring-3 ring-white"
                  style={{ left: pct(s.x / 100), bottom: pct(y(date) / 100) }}
                />
                <Label x={s.x} left={s.id === "P1"} v={best} shift={won ? 8 : -2} className="bg-queen-500 text-white">
                  {f2(best)}
                </Label>
                <Label
                  x={s.x}
                  left={s.id === "P1"}
                  v={date}
                  shift={won ? -12 : 6}
                  className={`bg-cal-500 text-white ${won ? "lg:text-[2.4rem]" : ""}`}
                >
                  {f2(date)}
                </Label>
              </div>
            );
          })}
        </div>
      </div>
      <ul className="flex flex-wrap gap-x-8 gap-y-1 text-lg">
        <li className="flex items-center gap-2">
          <span className="h-1.5 w-8 rounded-full bg-cal-500" /> Date only
        </li>
        <li className="flex items-center gap-2">
          <span className="h-0.5 w-8 bg-queen-300" />
          <span className="-ml-7 mr-3 size-2.5 rounded-full bg-queen-500" /> 12 sound methods
        </li>
      </ul>
    </>
  );
}

function Label({
  x,
  v,
  shift,
  left = false,
  className,
  children,
}: {
  x: number;
  v: number;
  shift: number;
  left?: boolean;
  className: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={`num absolute ml-3.5 translate-y-1/2 px-1.5 py-1 text-lg lg:px-2 lg:text-2xl ${left ? "lg:-ml-5 lg:-translate-x-full" : "lg:ml-5"} ${className}`}
      style={{ left: pct(x / 100), bottom: `calc(${y(v)}% - ${shift}px)` }}
    >
      {children}
    </span>
  );
}
