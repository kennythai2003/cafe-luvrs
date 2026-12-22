import { ArrowRight, ArrowUpRight, RotateCcw } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArtCanvas, brokenTerrace, sumiCup } from "../art";
import { Img } from "../components/Img";
import { CONCEPTS, conceptPath, type ConceptMeta } from "../concepts/registry";
import { PHOTOS } from "../data/photos";
import { useStore } from "../store/AppStore";

const SUMI = sumiCup("#f3ede0");

// one small, faithful "specimen" per direction: its type, palette and image treatment
function Specimen({ n }: { n: ConceptMeta["n"] }) {
  switch (n) {
    case 1:
      return (
        <div className="grid h-full grid-cols-[1.1fr_1fr] items-center gap-4 bg-[#f3ede0] p-6 text-[#3b2a20]">
          <div>
            <p className="font-hand text-xl text-[#8a5a3c]">vol. 3 · october</p>
            <p className="mt-1 font-journal text-4xl leading-[0.95] font-medium">fern &amp; filter</p>
            <p className="mt-2 font-journal text-sm italic text-[#6b5446]">a greenhouse with a pour-over habit</p>
            <p className="mt-4 border-l-2 border-[#b8352b] pl-3 font-hand text-lg leading-tight">"tasted like peach tea"</p>
          </div>
          <ArtCanvas piece={SUMI} className="w-full" label="an ink painting of a steaming cup of coffee" />
        </div>
      );
    case 2:
      return (
        <div className="flex h-full flex-col bg-[#fafaf9] p-6 text-[#111]">
          <div className="flex items-end justify-between gap-4">
            <p className="font-display text-5xl leading-none">for you</p>
            <p className="text-[11px] tracking-[0.2em] text-[#6b6b6b]">new york · la · sf</p>
          </div>
          <Img src={PHOTOS.whiteArches.url} w={640} h={260} alt="" className="mt-4 h-28 w-full object-cover md:h-36" />
          <ol className="mt-3 divide-y divide-[#e7e5e4] text-sm">
            {[["01", "cherry & pit", "outer sunset · $$$"], ["02", "arcade", "hayes valley · $$$"], ["03", "fern & filter", "silver lake · $$"]].map(([i, name, meta]) => (
              <li key={i} className="flex items-baseline gap-4 py-2.5">
                <span className="w-5 text-[11px] tracking-widest text-[#6b6b6b]">{i}</span>
                <span className="font-display text-xl">{name}</span>
                <span className="ml-auto text-xs text-[#6b6b6b]">{meta}</span>
              </li>
            ))}
          </ol>
        </div>
      );
    case 3:
      return (
        <div className="relative h-full overflow-hidden bg-[#fff6e9] p-6 font-play text-[#2d1b12]">
          <p className="text-3xl font-semibold">what are you craving?</p>
          <div className="mt-4 flex flex-wrap gap-2 font-round text-sm font-bold">
            {[["matcha", "#7cc36b"], ["cortado", "#f2b35a"], ["pastries", "#ff6b8b"], ["laptop day", "#6f7cff"]].map(([t, c]) => (
              <span key={t} className="rounded-full border-2 border-[#2d1b12] px-3 py-1 shadow-[3px_3px_0_#2d1b12]" style={{ background: c }}>
                {t}
              </span>
            ))}
          </div>
          <div className="absolute -right-3 bottom-4 w-40 rotate-6 rounded-3xl border-2 border-[#2d1b12] bg-white p-2 shadow-[4px_4px_0_#2d1b12]">
            <Img src={PHOTOS.matchaArt.url} w={300} h={200} alt="" className="h-24 w-full rounded-2xl object-cover" />
            <p className="px-1 pt-1.5 text-sm font-semibold">ondo matcha house</p>
          </div>
        </div>
      );
    case 4:
      return (
        <div className="grid h-full grid-cols-2 gap-1.5 bg-[#f4efe6] p-1.5">
          <ArtCanvas piece={brokenTerrace} className="col-span-2 w-full overflow-hidden" label="an impressionist oil painting of a cafe terrace at sunset" />
          <Img src={PHOTOS.gardenCafe.url} w={360} h={220} alt="" className="h-24 w-full object-cover" />
          <Img src={PHOTOS.latteTop.url} w={360} h={220} alt="" className="h-24 w-full object-cover" />
        </div>
      );
    case 5:
      return (
        <div className="h-full bg-[#0f1115] p-5 font-club text-[#f5f3ee]">
          {[["mayabrews", PHOTOS.brickBar.url, "low brick coffee", "2h"], ["junematcha", PHOTOS.matchaArt.url, "ondo matcha house", "5h"]].map(([h, img, cafe, t]) => (
            <div key={h} className="mb-3 rounded-2xl border border-[#2a2f3a] bg-[#171a21] p-3">
              <p className="text-sm">
                <span className="font-mono text-xs text-[#7aa2ff]">@{h}</span> visited <span className="font-semibold">{cafe}</span>
                <span className="float-right font-mono text-[11px] text-[#9aa0ab]">{t}</span>
              </p>
              <Img src={img} w={420} h={120} alt="" className="mt-2 h-16 w-full rounded-xl object-cover" />
            </div>
          ))}
          <p className="font-mono text-[11px] text-[#ff8a3d]">taste match with you · 82%</p>
        </div>
      );
  }
}

const SubLink = ({ to, children }: { to: string; children: ReactNode }) => (
  <Link to={to} className="rounded-full border border-[#1d1612]/15 px-3 py-1.5 text-[13px] text-[#1d1612]/80 transition-colors hover:border-[#1d1612]/40 hover:bg-white hover:text-[#1d1612]">
    {children}
  </Link>
);

export default function Gallery() {
  const { resetDemo } = useStore();
  const [resetDone, setResetDone] = useState(false);

  return (
    <div className="min-h-screen bg-[#f6f2ec] font-sans text-[#1d1612]" style={{ ["--ring" as string]: "#1d1612" }}>
      <header className="mx-auto max-w-[1200px] px-4 pt-10 pb-8 sm:px-8 md:pt-16">
        <p className="text-[13px] tracking-[0.18em] text-[#1d1612]/55">cafe luvrs · frontend prototypes · october 2026</p>
        <h1 className="mt-4 max-w-4xl font-display text-[clamp(2.6rem,7vw,5.5rem)] leading-[0.95]">
          five ways to share a love of <em>coffee</em>
        </h1>
        <p className="mt-6 max-w-2xl text-[17px] leading-relaxed text-[#1d1612]/75">
          one product, five design directions. each concept runs the same features on the same local data: discovery, search and filters, cafe pages,
          reviews, saving, collections, profiles and follows. they differ in layout, navigation, hierarchy, type and interaction, so you can choose a
          direction, not a colour.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-[14px] text-[#1d1612]/70">
          <span>tip: the bar above every concept switches to the same page in another one.</span>
          <span>saves, reviews and follows are shared across concepts and stored in this browser.</span>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-4 pb-16 sm:px-8">
        <ol className="space-y-6 md:space-y-8">
          {CONCEPTS.map((c) => (
            <li key={c.n}>
              <article className="group grid overflow-hidden rounded-[28px] border border-[#1d1612]/10 bg-white/60 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
                <Link to={conceptPath(c.n)} className="relative block min-h-[260px] overflow-hidden md:min-h-[340px]" aria-label={`open concept ${c.n}: ${c.name}`} tabIndex={-1}>
                  <div className="h-full transition-transform duration-700 ease-out group-hover:scale-[1.015]">
                    <Specimen n={c.n} />
                  </div>
                </Link>
                <div className="flex flex-col p-6 sm:p-8">
                  <div className="flex items-baseline gap-4">
                    <span className="font-display text-5xl leading-none text-[#1d1612]/30">{c.n}</span>
                    <div>
                      <h2 className="font-display text-[34px] leading-none">{c.name}</h2>
                      <p className="mt-1.5 text-[15px] text-[#1d1612]/60">{c.tagline}</p>
                    </div>
                  </div>
                  <p className="mt-5 text-[15px] leading-relaxed text-[#1d1612]/80">{c.direction}</p>
                  <ul className="mt-5 space-y-1.5 text-[14px]">
                    {c.strengths.map((s) => (
                      <li key={s} className="flex gap-2">
                        <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#1d1612]/50" aria-hidden />
                        {s}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-5 flex items-center gap-3 text-[12px] text-[#1d1612]/55">
                    <span className="flex" aria-label="palette">
                      {c.swatches.map((s) => (
                        <span key={s} className="-ml-1 h-5 w-5 rounded-full border-2 border-white first:ml-0" style={{ background: s }} title={s} />
                      ))}
                    </span>
                    <span>{c.type}</span>
                  </div>
                  <div className="mt-auto pt-7">
                    <Link
                      to={conceptPath(c.n)}
                      className="inline-flex items-center gap-2 rounded-full bg-[#1d1612] px-5 py-3 text-[15px] font-medium text-[#f6f2ec] transition-all hover:gap-3 hover:bg-black active:scale-[0.98]"
                    >
                      open concept {c.n} <ArrowRight size={17} aria-hidden />
                    </Link>
                    <div className="mt-4 flex flex-wrap gap-2" aria-label={`jump into concept ${c.n}`}>
                      <SubLink to={conceptPath(c.n, "cafe/c-fern")}>a cafe page</SubLink>
                      <SubLink to={conceptPath(c.n, "search?coffee=matcha")}>search</SubLink>
                      <SubLink to={conceptPath(c.n, "cafe/c-brick/review")}>edit a review</SubLink>
                      <SubLink to={conceptPath(c.n, "people/u-maya")}>a profile</SubLink>
                    </div>
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ol>

        <section className="mt-14 grid gap-8 border-t border-[#1d1612]/10 pt-10 md:grid-cols-3" aria-labelledby="notes">
          <h2 id="notes" className="font-display text-3xl md:col-span-1">
            about this prototype
          </h2>
          <div className="space-y-3 text-[15px] leading-relaxed text-[#1d1612]/75 md:col-span-2">
            <p>
              everything runs in the browser on fictional cafes and people. there is no backend, account or upload yet: the data layer is shaped like the
              future express + typescript rest api, so each mock call can be swapped for a fetch.
            </p>
            <p>
              photos are from unsplash. the ink paintings (concept 1) and oil paintings (concept 4) are drawn in code with anidoodle's sumi-e and broken
              colour styles, stroke by stroke, the first time they appear.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  resetDemo();
                  setResetDone(true);
                  setTimeout(() => setResetDone(false), 2500);
                }}
                className="inline-flex items-center gap-2 rounded-full border border-[#1d1612]/20 px-4 py-2 text-[14px] transition-colors hover:border-[#1d1612]/50 hover:bg-white active:scale-[0.98]"
              >
                <RotateCcw size={15} aria-hidden /> reset demo data
              </button>
              <span role="status" aria-live="polite" className="text-[14px] text-[#1f6f4a]">
                {resetDone ? "done: saves, reviews and follows are back to the starting state." : ""}
              </span>
              <a href="https://unsplash.com" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[14px] underline-offset-4 hover:underline">
                photo credits: unsplash <ArrowUpRight size={14} aria-hidden />
              </a>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
