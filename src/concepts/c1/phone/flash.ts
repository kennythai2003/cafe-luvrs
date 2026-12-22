// a one-shot hand-off between screens: the composer asks the cafe screen it returns to
// to open on "the entries", without putting that in the url.
let section: "page" | "menu" | "entries" | null = null;
export const flashSection = (s: typeof section) => {
  section = s;
};
export const takeSection = () => {
  const s = section;
  section = null;
  return s;
};
