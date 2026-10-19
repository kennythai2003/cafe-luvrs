import { ArtCanvas, brokenCherries, brokenLatte, brokenTerrace, sumiBeans, sumiCafe, sumiCup, sumiMatcha, sumiSprig } from "../art";

// a dev-only page for checking the code-drawn art at size; not linked from the ui
export default function ArtLab() {
  const sumi = [sumiCup(), sumiBeans(), sumiSprig(), sumiCafe(), sumiMatcha()];
  const oils = [brokenTerrace, brokenLatte, brokenCherries];
  return (
    <main className="min-h-screen bg-[#f3ede0] p-6">
      <h1 className="mb-4 font-journal text-2xl">art lab</h1>
      <div className="grid gap-6 md:grid-cols-3">
        {sumi.map((p) => (
          <figure key={p.id} className="border border-black/10">
            <ArtCanvas piece={p} />
            <figcaption className="p-2 text-xs">{p.id}</figcaption>
          </figure>
        ))}
      </div>
      <div className="mt-6 grid gap-6">
        {oils.map((p) => (
          <figure key={p.id} className="mx-auto w-full max-w-3xl border border-black/10">
            <ArtCanvas piece={p} />
            <figcaption className="p-2 text-xs">{p.id}</figcaption>
          </figure>
        ))}
      </div>
    </main>
  );
}
