import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// new page, new scroll: unless only the query string changed (search typing, filters)
export function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  return null;
}
