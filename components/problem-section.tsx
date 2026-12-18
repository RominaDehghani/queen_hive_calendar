import { Fragment } from "react";
import { Section } from "./section";

/* Published results with hives shared between training and test, against results on new hives (report, Section I). */
const studies = [
  { name: "Terenzi et al., 2022", metric: "AUC", seen: "0.92–0.997", unseen: "0.51–0.76", ours: false },
  { name: "Bricout et al., 2024", metric: "accuracy", seen: "≈ 99%", unseen: "34–84%", ours: false },
  { name: "Our pilot study, 6 hives", metric: "accuracy", seen: "0.96", unseen: "0.44", ours: true },
];

export function ProblemSection() {
  return (
    <Section id="problem" title="Near-perfect, until the hive is new">
      <div className="grid grid-cols-2 items-center gap-x-6 lg:grid-cols-[1.25fr_1fr_1fr]">
        <span className="max-lg:hidden" />
        <p className="border-b-4 border-ink pb-2 text-xl font-bold">Hives seen in training</p>
        <p className="border-b-4 border-queen-500 pb-2 text-xl font-bold text-queen-700">New hive</p>
        {studies.map((s) => (
          <Fragment key={s.name}>
            <p className={`pt-6 max-lg:col-span-2 lg:py-5 ${s.ours ? "font-bold" : ""}`}>
              <span className="display block text-[clamp(1.8rem,2.6vw,2.8rem)]">{s.name}</span>
              <span className="text-lg">{s.metric}</span>
            </p>
            <p
              className={`num py-3 text-[clamp(1.9rem,5.4vw,5.6rem)] whitespace-nowrap lg:py-5 ${s.ours ? "" : "text-ink-soft"}`}
            >
              {s.seen}
            </p>
            <p
              className={`num py-3 text-[clamp(1.9rem,5.4vw,5.6rem)] whitespace-nowrap lg:py-5 ${
                s.ours ? "w-fit bg-queen-500 px-3 text-white" : "text-queen-500"
              }`}
            >
              {s.unseen}
            </p>
          </Fragment>
        ))}
      </div>
      <p className="display mt-10 text-[clamp(2.2rem,4vw,4.4rem)] leading-[1.15]!">
        A model can succeed by recognizing the{" "}
        <span className="inline-block bg-hive px-[0.12em] leading-none">hive</span> or the{" "}
        <span className="inline-block bg-cal px-[0.12em] leading-none">day</span> instead of the{" "}
        <span className="inline-block bg-queen px-[0.12em] leading-none">queen</span>.
      </p>
    </Section>
  );
}
