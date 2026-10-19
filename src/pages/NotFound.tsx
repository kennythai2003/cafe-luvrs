import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#f6f2ec] p-6 text-center font-sans text-[#2b1d16]">
      <div>
        <p className="font-display text-6xl italic">no cafe here</p>
        <p className="mt-3 text-[#6b5a4f]">this page spilled. let's get you back to the concepts.</p>
        <Link to="/" className="mt-6 inline-block rounded-full bg-[#2b1d16] px-5 py-2.5 text-sm text-[#f6f2ec] hover:bg-black">
          back to the gallery
        </Link>
      </div>
    </main>
  );
}
