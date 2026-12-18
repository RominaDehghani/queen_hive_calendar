import { Section } from "./section";

export function ConclusionSection() {
  return (
    <Section id="conclusion" className="bg-ink text-white **:outline-white" title="Conclusion">
      <p className="display text-[clamp(3rem,7.4vw,8.4rem)] leading-[1.16]!">
        On this data, high accuracy reflects the <Word className="bg-hive">hive</Word> and the{" "}
        <Word className="bg-cal">calendar</Word>, not the <Word className="bg-queen">queen</Word>.
      </p>
    </Section>
  );
}

function Word({ className, children }: { className: string; children: string }) {
  return <span className={`inline-block px-[0.12em] pb-[0.08em] leading-none text-ink ${className}`}>{children}</span>;
}

/* Author names live in .env.local (not committed), so the public repository holds no names. */
const authors = process.env.NEXT_PUBLIC_AUTHORS;

export function Footer() {
  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto flex max-w-[100rem] flex-wrap justify-between gap-x-16 gap-y-3 px-6 pt-2 pb-10 text-base lg:px-12">
        <p>
          {authors && (
            <>
              <b>{authors}</b>
              <br />
            </>
          )}
          Dokuz Eylül University, Computer Engineering
        </p>
        <p>Data: UrBAN (CC BY 4.0), NU-Hive</p>
      </div>
    </footer>
  );
}
