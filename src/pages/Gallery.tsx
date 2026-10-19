// placeholder gallery, replaced below
import { Link } from "react-router-dom";
import { CONCEPTS } from "../concepts/registry";
export default function Gallery() {
  return <main className="p-8">{CONCEPTS.map((c) => <Link key={c.n} className="block" to={`/concept/${c.n}`}>{c.n}. {c.name}</Link>)}</main>;
}
