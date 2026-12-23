import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, Moon, Sun, X } from "lucide-react";
import { useTheme } from "./theme";
import { WHATSAPP } from "./links";

const NAV = [["Exemplos", "#exemplos"], ["Como funciona", "#como-funciona"], ["Para quem é", "#para-quem"]];

export function Logo() {
  return (
    <a href="#top" className="flex items-center gap-2.5" aria-label="Zerek.ai, voltar ao topo">
      <span className="grid size-8 place-items-center rounded-[10px] bg-solid text-solid-ink">
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M6 6h12L6 18h12" /></svg>
      </span>
      <span className="text-[17px] font-medium tracking-tight">zerek<span className="text-ink-3">.ai</span></span>
    </a>
  );
}

export function Header() {
  const [theme, toggle] = useTheme();
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const f = () => setSolid(scrollY > 24);
    f();
    addEventListener("scroll", f, { passive: true });
    return () => removeEventListener("scroll", f);
  }, []);

  return (
    <header className="fixed inset-x-0 top-3 z-50">
      <div className="wrap">
        <div className={`rounded-[26px] border border-transparent py-2 transition-all duration-500 ${solid || open ? "header-glass px-3 sm:px-4" : "px-0"}`}>
          <div className="flex items-center justify-between gap-3">
            <Logo />
            <nav className="hidden items-center gap-8 text-sm text-ink-2 md:flex">
              {NAV.map(([t, h]) => <a key={h} href={h} className="transition-colors hover:text-ink">{t}</a>)}
            </nav>
            <div className="flex items-center gap-1.5">
              <button onClick={toggle} className="grid size-10 place-items-center rounded-full text-ink-2 hover:bg-field hover:text-ink" aria-label={theme === "dark" ? "Mudar para o modo claro" : "Mudar para o modo escuro"}>
                {theme === "dark" ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
              </button>
              <a href={WHATSAPP} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm max-sm:hidden!">
                Falar no WhatsApp <span className="knob"><ArrowUpRight className="size-4" /></span>
              </a>
              <button onClick={() => setOpen(!open)} className="grid size-10 place-items-center rounded-full hover:bg-field md:hidden" aria-label={open ? "Fechar menu" : "Abrir menu"} aria-expanded={open}>
                {open ? <X className="size-5" /> : <Menu className="size-5" />}
              </button>
            </div>
          </div>
          {open && (
            <nav className="rise mt-2 flex flex-col border-t border-line px-1 pt-2 pb-2 md:hidden">
              {NAV.map(([t, h]) => <a key={h} href={h} onClick={() => setOpen(false)} className="py-3 text-lg">{t}</a>)}
              <a href={WHATSAPP} target="_blank" rel="noreferrer" className="btn btn-primary mt-2 justify-between!">Falar no WhatsApp <span className="knob"><ArrowUpRight className="size-4" /></span></a>
            </nav>
          )}
        </div>
      </div>
    </header>
  );
}
