import { r as n } from "./iframe-OrOvq44r.js";
function w(r, t = 150) {
  const [c, e] = n.useState(r);
  return (
    n.useEffect(() => {
      const u = window.setTimeout(() => e(r), t);
      return () => window.clearTimeout(u);
    }, [t, r]),
    c
  );
}
function d(r, t = 150) {
  const c = n.useRef(r),
    e = n.useRef(null),
    u = n.useRef(null);
  (n.useEffect(() => {
    c.current = r;
  }, [r]),
    n.useEffect(
      () => () => {
        e.current !== null && window.clearTimeout(e.current);
      },
      [],
    ));
  const s = n.useCallback(() => {
      (e.current !== null && window.clearTimeout(e.current),
        (e.current = null),
        (u.current = null));
    }, []),
    l = n.useCallback(() => {
      e.current !== null && window.clearTimeout(e.current);
      const o = u.current;
      ((e.current = null), (u.current = null), o && c.current(...o));
    }, []),
    i = n.useCallback(
      (...o) => {
        (e.current !== null && window.clearTimeout(e.current),
          (u.current = o),
          (e.current = window.setTimeout(() => {
            const f = u.current;
            ((e.current = null), (u.current = null), f && c.current(...f));
          }, t)));
      },
      [t],
    );
  return n.useMemo(() => Object.assign(i, { cancel: s, flush: l }), [s, i, l]);
}
export { w as a, d as u };
