import { ConclusionSection, Footer } from "@/components/closing-sections";
import { DataSection } from "@/components/data-section";
import { Doors } from "@/components/doors";
import { MethodsSection, PreparationSection, ProtocolsSection } from "@/components/methods-section";
import { OffsetsSection } from "@/components/offsets-section";
import { ResultsSection } from "@/components/results-section";
import { ListenSection } from "@/components/listen-section";
import { ProblemSection } from "@/components/problem-section";
import { SectionNav } from "@/components/section-nav";
import clips from "@/data/clips.json";

export default function Home() {
  return (
    <>
      <div className="flex flex-col lg:h-svh lg:min-h-[48rem]">
        <header className="flex flex-wrap items-center justify-between gap-x-12 gap-y-2 bg-ink px-6 py-5 text-white lg:px-8">
          <h1 className="display text-[clamp(2.2rem,3.8vw,3.6rem)]">Queen, Hive, or Calendar?</h1>
          <p className="text-xl font-medium">Detecting a missing queen from hive sound</p>
        </header>
        <Doors />
      </div>
      <SectionNav audio={clips.length > 0} />
      <main>
        <ProblemSection />
        {clips.length > 0 && <ListenSection clips={clips} />}
        <DataSection />
        <PreparationSection />
        <MethodsSection />
        <ProtocolsSection />
        <ResultsSection />
        <OffsetsSection />
        <ConclusionSection />
      </main>
      <Footer />
    </>
  );
}
