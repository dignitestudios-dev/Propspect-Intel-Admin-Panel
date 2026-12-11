import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useSearchParams } from "react-router";
import useDebounce from "./store/hook";

// List pages keep search, filters and paging in the address bar (?q=&status=&page=2), so a refresh,
// Back or a shared link shows the same list.

const KEY = "pi_list:";

/** A list page's address with the search, filters and page it was last left on. */
export const listPath = (pathname) => pathname + (sessionStorage.getItem(KEY + pathname) || "");

export default function useListParams() {
  const [params, setParams] = useSearchParams();
  const { pathname, search } = useLocation();

  useEffect(() => {
    sessionStorage.setItem(KEY + pathname, search);
  }, [pathname, search]);

  const get = (key, fallback = "") => params.get(key) || fallback;
  const pageOf = (key = "page") => Math.max(1, parseInt(params.get(key), 10) || 1);

  // Applies changes to the link; an empty value removes its key.
  const update = useCallback(
    (patch, { replace = false } = {}) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          Object.entries(patch).forEach(([k, v]) => {
            if (v === "" || v == null) next.delete(k);
            else next.set(k, String(v));
          });
          return next;
        },
        { replace },
      );
    },
    [setParams],
  );

  return { get, pageOf, update };
}

/** The search box: typing writes ?q= after a pause and goes back to the first page. */
export function useSearchBox(urlQ, update) {
  const [text, setText] = useState(urlQ);
  const debounced = useDebounce(text, 500);
  const last = useRef(urlQ);

  useEffect(() => {
    if (debounced === last.current) return;
    last.current = debounced;
    update({ q: debounced, page: "" }, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  // Back / Forward or an edited link changes ?q=; mirror it into the box.
  useEffect(() => {
    if (urlQ === last.current) return;
    last.current = urlQ;
    setText(urlQ);
  }, [urlQ]);

  return [text, setText];
}

/** Steps back to the last page when the one in the link has no rows left. */
export function useClampPage(page, totalPages, update) {
  useEffect(() => {
    if (totalPages > 0 && page > totalPages) update({ page: totalPages > 1 ? totalPages : "" }, { replace: true });
  }, [page, totalPages, update]);
}
