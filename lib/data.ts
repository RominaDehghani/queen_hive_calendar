import raw from "@/data/results.json";

/* data/results.json is built from results_phase2/*.csv (hive-day level) and
   matches Tables IV, VI and VII of the report. */

export type Feature = "F1" | "F2" | "F3";
export type Condition = "N0" | "N1" | "N2" | "N1+N2";
export type Config = `${Feature}-${Condition}`;
export type Protocol = "P1" | "P2" | "P3";
export type Interval = { auc: number; lo: number; hi: number };
export type Scored = Interval & { sens: number; spec: number };

export const features: { id: Feature; name: string; full: string; values: number; classifier: string }[] = [
  { id: "F1", name: "MFCC", full: "MFCC statistics", values: 114, classifier: "SVM" },
  { id: "F2", name: "Log-mel", full: "Log-mel statistics", values: 128, classifier: "SVM" },
  { id: "F3", name: "PANNs", full: "PANNs embeddings", values: 2048, classifier: "Logistic regression" },
];

export const conditions: { id: Condition; name: string; about: string }[] = [
  { id: "N0", name: "Baseline", about: "no hive correction" },
  { id: "N1", name: "Spectral subtraction", about: "removes steady noise" },
  { id: "N2", name: "Per-hive standardization", about: "scales each hive by itself" },
  { id: "N1+N2", name: "Combined", about: "both corrections" },
];

/* Plain names for the evaluation protocols, used on the whole page. */
export const protocolNames: Record<Protocol, string> = { P1: "Random split", P2: "New day", P3: "New hive" };

export const configs = features.flatMap((f) =>
  conditions.map((c) => ({ id: `${f.id}-${c.id}` as Config, feature: f, condition: c })),
);

export const main = raw.main as Record<Config, Record<Protocol, Scored>>;
export const dateOnly = raw.date as Record<Protocol, Scored>;
export const hiveProbe = raw.probe as Record<Config, number>;
export const sameDay = raw.p4b as Record<Config, Interval>;
export const days = raw.days;
export const offsets = raw.scores as Record<"F1-N0" | "F2-N1+N2", { values: number[]; eta2: number }>;

export const PROBE_CHANCE = 1 / 9;
export const QUEENLESS_DAYS = days.filter((d) => d.queenless).length;
export const QUEENRIGHT_DAYS = days.length - QUEENLESS_DAYS;

export const QUEENLESS_HIVES = [...new Set(days.filter((d) => d.queenless).map((d) => d.hive))];

export const f2 = (x: number) => x.toFixed(2);
export const ci = (x: Interval) => `95% CI ${f2(x.lo)} to ${f2(x.hi)}`;
export const range = (values: number[]) => `${f2(Math.min(...values))} to ${f2(Math.max(...values))}`;

/* Sequential pink for AUROC: pale at 0.25, deep at 1. Text flips to white on the dark half. */
const ramp: [number, [number, number, number]][] = [
  [0.25, [253, 227, 238]],
  [0.5, [249, 190, 215]],
  [0.7, [232, 98, 156]],
  [0.85, [194, 24, 93]],
  [1, [122, 6, 60]],
];
export function aurocColor(v: number) {
  const i = Math.max(
    1,
    ramp.findIndex(([stop]) => v <= stop),
  );
  const [a, from] = ramp[i - 1];
  const [b, to] = ramp[i];
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  const rgb = from.map((c, k) => Math.round(c + (to[k] - c) * t));
  return { background: `rgb(${rgb.join(" ")})`, color: v >= 0.78 ? "#fff" : "#1a1030" };
}

/* Four amber steps for how much hive information the probe still finds. */
export function probeTone(v: number) {
  if (v > 0.9) return "bg-hive-700";
  if (v > 0.7) return "bg-hive-500";
  if (v > 0.3) return "bg-hive-300";
  return "bg-hive-100";
}
