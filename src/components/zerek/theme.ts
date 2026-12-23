import { useSyncExternalStore } from "react";

// Escuro é o padrão; a escolha do visitante fica salva no navegador.
export type Theme = "light" | "dark";
const listeners = new Set<() => void>();
const read = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");

function setTheme(t: Theme) {
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem("zk.theme", t); } catch { /* navegação privada */ }
  listeners.forEach((l) => l());
}

export function useTheme(): [Theme, () => void] {
  const t = useSyncExternalStore((cb) => { listeners.add(cb); return () => { listeners.delete(cb); }; }, read);
  return [t, () => setTheme(t === "dark" ? "light" : "dark")];
}
