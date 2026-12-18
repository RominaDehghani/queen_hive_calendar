import { conditions, features } from "@/lib/data";
import { Key, Section } from "./section";

const steps = [
  ["Inventory", "match inspections"],
  ["Format", "mono, 16 kHz"],
  ["Exclusion", "around inspections"],
  ["Band-pass", "100–2,000 Hz"],
  ["Segments", "60 seconds"],
  ["Quality", "drop bad segments"],
  ["Features", "extract and scale"],
];

/* One square per value in the feature vector, 64 to a row, same scale for all three. */
function Values({ n }: { n: number }) {
  const full = Math.floor(n / 64);
  const rest = n % 64;
  const rows = Math.ceil(n / 64);
  const id = `values-${n}`;
  return (
    <svg viewBox={`0 0 64 ${rows}`} className="w-full" role="img" aria-label={`${n} squares, one per value`}>
      <defs>
        <pattern id={id} width="1" height="1" patternUnits="userSpaceOnUse">
          <rect x=".12" y=".12" width=".76" height=".76" className="fill-ink" />
        </pattern>
      </defs>
      <rect y={rows - full} width="64" height={full} fill={`url(#${id})`} />
      {rest > 0 && <rect width={rest} height="1" fill={`url(#${id})`} />}
    </svg>
  );
}

export function MethodsSection() {
  return (
    <>
      <Section
        id="methods"
        className="bg-queen"
        title="3 features × 4 conditions = 12 methods"
        note="One square is one value"
      >
        <div className="grid gap-x-10 gap-y-10 lg:grid-cols-3">
          {features.map((f) => (
            <article key={f.id}>
              <div className="flex items-end lg:aspect-2/1">
                <Values n={f.values} />
              </div>
              <h3 className="display mt-4 border-t-4 border-ink pt-3 text-[2.6rem]">{f.full}</h3>
              <p className="mt-1 text-xl font-medium">
                {f.values.toLocaleString("en-US")} values, {f.classifier}
              </p>
            </article>
          ))}
        </div>
      </Section>
      <div className="bg-ink text-white">
        <ul className="mx-auto grid max-w-[100rem] gap-x-10 gap-y-6 px-6 py-9 sm:grid-cols-2 lg:grid-cols-4 lg:px-12">
          {conditions.map((c) => (
            <li key={c.id}>
              <h3 className="display text-[clamp(1.8rem,2.05vw,2.3rem)] text-queen">{c.name}</h3>
              <p className="mt-1 text-xl">{c.about}</p>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

export function PreparationSection() {
  return (
    <section aria-labelledby="preparation-title" className="bg-mist">
      <div className="mx-auto max-w-[100rem] px-6 py-10 lg:px-12">
        <h2 id="preparation-title" className="display text-[clamp(2.2rem,3.4vw,3.5rem)]">
          Cleaning the audio in 7 steps
        </h2>
        <ol className="mt-6 grid grid-cols-2 gap-x-5 gap-y-7 md:grid-cols-4 xl:grid-cols-7">
          {steps.map(([name, about], i) => (
            <li key={name} className="border-t-4 border-ink pt-3">
              <h3 className="display text-[2rem]">
                {i + 1} {name}
              </h3>
              <p className="mt-1 text-lg leading-tight">{about}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

type Tone = "train" | "test" | "queenless" | "queenright" | "off";
const tones: Record<Tone, string> = {
  train: "fill-context-100",
  test: "fill-ink",
  queenless: "fill-queen-500",
  queenright: "fill-context",
  off: "fill-mist",
};

/* Schematic of a protocol: rows are hives, columns are days. */
function Scheme({ label, at }: { label: string; at: (row: number, col: number) => Tone }) {
  return (
    <svg viewBox="0 0 111 63" className="w-full" role="img" aria-label={label}>
      {Array.from({ length: 5 * 9 }, (_, i) => {
        const row = Math.floor(i / 9);
        const col = i % 9;
        return <rect key={i} x={col * 12.5} y={row * 13} width={11} height={11} className={tones[at(row, col)]} />;
      })}
    </svg>
  );
}

const scattered = new Set([2, 5, 13, 16, 21, 28, 33, 39, 44]);

const tests: {
  id: string;
  name: string;
  rulesOut: string;
  tone: string;
  label: string;
  at: (row: number, col: number) => Tone;
}[] = [
  {
    id: "P1",
    name: "Random split",
    rulesOut: "nothing",
    tone: "ring-2 ring-inset ring-ink",
    label: "Test segments scattered over all hives and days",
    at: (r, c) => (scattered.has(r * 9 + c) ? "test" : "train"),
  },
  {
    id: "P2",
    name: "New day",
    rulesOut: "nearby days",
    tone: "bg-cal",
    label: "One whole day is the test set",
    at: (_, c) => (c === 4 ? "test" : "train"),
  },
  {
    id: "P3",
    name: "New hive",
    rulesOut: "the hive",
    tone: "bg-hive",
    label: "One whole hive is the test set",
    at: (r) => (r === 2 ? "test" : "train"),
  },
  {
    id: "P4a",
    name: "Same hive",
    rulesOut: "the hive",
    tone: "bg-hive",
    label: "Queenless days against days with a queen in one hive",
    at: (r, c) => (r !== 2 ? "off" : c < 4 ? "queenless" : "queenright"),
  },
  {
    id: "P4b",
    name: "Same days",
    rulesOut: "the date",
    tone: "bg-cal",
    label: "Queenless hives against hives with a queen on the same days",
    at: (r, c) => (c > 3 ? "off" : r < 2 ? "queenless" : "queenright"),
  },
  {
    id: "P5",
    name: "New dataset",
    rulesOut: "the site",
    tone: "bg-ink text-white",
    label: "One dataset for training, another for testing",
    at: (_, c) => (c < 4 ? "train" : c === 4 ? "off" : "test"),
  },
];

export function ProtocolsSection() {
  return (
    <Section id="protocols" title="Six tests, from easy to strict" note="Rows are hives, columns are days">
      <ol className="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-3 xl:grid-cols-6">
        {tests.map((t) => (
          <li key={t.id}>
            <Scheme label={t.label} at={t.at} />
            <h3 className="display mt-4 text-[2.2rem]">{t.name}</h3>
            <p className="mt-2 text-lg">
              rules out <span className={`inline-block px-2 py-0.5 font-bold ${t.tone}`}>{t.rulesOut}</span>
            </p>
          </li>
        ))}
      </ol>
      <ul className="mt-9 flex flex-wrap gap-x-8 gap-y-1 text-lg">
        <Key swatch="bg-context-100">Training</Key>
        <Key swatch="bg-ink">Test</Key>
        <Key swatch="bg-queen-500">Queenless</Key>
        <Key swatch="bg-context">With queen</Key>
      </ul>
    </Section>
  );
}
