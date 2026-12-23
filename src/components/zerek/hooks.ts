import { useEffect, useRef, useState } from "react";

export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Avisa se o elemento está na tela, para pausar o que não está sendo visto. */
export function useInView<T extends Element>(margin = "0px") {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { rootMargin: margin });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, [margin]);
  return [ref, seen] as const;
}

/** Relógio que só anda enquanto `on` for verdadeiro. */
export function useTick(ms: number, on: boolean) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!on || calm()) return;
    const id = setInterval(() => setN((v) => v + 1), ms);
    return () => clearInterval(id);
  }, [ms, on]);
  return n;
}
