// cafe journal: shared tokens, routes and the ink paintings used across the concept.
import { sumiBeans, sumiCafe, sumiCup, sumiMatcha, sumiSprig } from "../../art";
import { ME_ID } from "../../data/users";

export const base = "/concept/1";

// every href stays inside the concept
export const to = {
  home: base,
  search: (qs = "") => `${base}/search${qs ? `?${qs}` : ""}`,
  cafe: (id: string) => `${base}/cafe/${id}`,
  review: (id: string) => `${base}/cafe/${id}/review`,
  saved: `${base}/saved`,
  collection: (id: string) => `${base}/collections/${id}`,
  person: (id: string) => (id === ME_ID ? `${base}/me` : `${base}/people/${id}`),
  me: `${base}/me`,
};

// paper tones: the page is xuan paper so ink paintings sit on it seamlessly
export const PAPER = "#f3ede0";
export const PAPER_HI = "#f8f4ea";
export const PAPER_LO = "#ebe3d3";

// paintings are created once, at module level (they cache their finished frames)
export const ART = {
  cup: sumiCup(PAPER),
  beans: sumiBeans(PAPER),
  sprig: sumiSprig(PAPER),
  cafe: sumiCafe(PAPER),
  matcha: sumiMatcha(PAPER_LO),
};

const ROMAN: [number, string][] = [[10, "x"], [9, "ix"], [5, "v"], [4, "iv"], [1, "i"]];
export const roman = (n: number) => {
  let s = "";
  for (const [v, r] of ROMAN) while (n >= v) { s += r; n -= v; }
  return s;
};

// "vol. 3 · no. 18 · october": the journal started in 2024
export const issueLine = (d = new Date()) => {
  const month = d.toLocaleDateString("en-us", { month: "long" }).toLowerCase();
  return { vol: d.getFullYear() - 2023, no: d.getDate(), month, weekday: d.toLocaleDateString("en-us", { weekday: "long" }).toLowerCase() };
};

// first sentence of a text, for pull quotes
export const firstSentence = (t: string) => {
  const m = t.match(/^.*?[.!?](\s|$)/);
  return (m ? m[0] : t).trim();
};
