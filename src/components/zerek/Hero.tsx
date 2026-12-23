import { lazy, Suspense, useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { useTheme } from "./theme";
import { useInView, useTick } from "./hooks";
import { WHATSAPP } from "./links";

const GlassSymbol = lazy(() => import("./GlassSymbol"));

const RUNNING = [
  ["Ana, da Arena MVC", "Responde valores e horários no WhatsApp"],
  ["Bebidas Maruim", "Leva o pedido do WhatsApp até o CRM"],
  ["Studio Remo", "Atualiza o ranking dos alunos na TV"],
];
const LIVE = ["Arena MVC", "Bebidas Maruim", "Studio Remo", "Arena Dunas"];

export function Hero() {
  const [theme] = useTheme();
  const [ref, seen] = useInView<HTMLDivElement>();
  // O texto aparece primeiro; a bolha 3D entra quando a página já está pronta.
  const [ready, setReady] = useState(false);
  useEffect(() => { const id = setTimeout(() => setReady(true), 400); return () => clearTimeout(id); }, []);
  const i = useTick(3600, seen) % RUNNING.length;

  return (
    <section className="wrap pt-32 pb-20 md:pt-40 lg:pb-28">
      <div className="grid items-center gap-12 lg:grid-cols-[1.08fr_1fr] lg:gap-14">
        <div>
          <p className="eyebrow">Automação para clínicas e imobiliárias · Joinville</p>
          <div>
            <h1 className="display mt-6 text-[clamp(2.9rem,6.3vw,5.6rem)]">
              Atende no automático. <span className="block text-ink-3">Cresce com IA.</span>
            </h1>
          </div>
          <div>
            <p className="mt-7 max-w-[31rem] text-[17px] leading-relaxed text-ink-2">
              A gente monta o atendente do seu WhatsApp, as automações por trás dele, o painel e o site. Tudo conversando, e a sua equipe entra quando precisa.
            </p>
          </div>
          <div>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href={WHATSAPP} target="_blank" rel="noreferrer" className="btn btn-primary">Agendar diagnóstico grátis <span className="knob"><ArrowUpRight className="size-[18px]" /></span></a>
              <a href="#exemplos" className="btn glass-2">Ver exemplos</a>
            </div>
          </div>
          <div>
            <dl className="mt-12 flex gap-8 border-t border-line pt-7 sm:gap-12">
              {[["24h", "atendendo"], ["7 dias", "para entrar no ar"], ["0", "fidelidade"]].map(([n, t]) => (
                <div key={t} className="flex flex-col-reverse"><dt className="mt-1 text-[13px] text-ink-3">{t}</dt><dd className="num text-[26px]">{n}</dd></div>
              ))}
            </dl>
          </div>
        </div>

        <div>
          <div ref={ref} className="stage relative h-[440px] overflow-hidden rounded-[32px] sm:h-[540px]">
            <p className="eyebrow absolute top-6 left-6 z-10">Em projetos nossos</p>
            <div className="absolute inset-x-0 top-0 bottom-16">
              {ready && <Suspense fallback={null}><GlassSymbol dark={theme === "dark"} /></Suspense>}
            </div>
            <div className="absolute inset-x-4 bottom-4 flex items-stretch gap-3 sm:inset-x-5 sm:bottom-5">
              <div className="glass-2 float min-w-0 flex-1 rounded-[22px] px-5 py-4">
                <div key={i} className="rise">
                  <p className="truncate text-[15px] font-medium">{RUNNING[i][0]}</p>
                  <p className="mt-0.5 text-[13px] leading-snug text-ink-2">{RUNNING[i][1]}</p>
                </div>
              </div>
              <div className="inverse flex shrink-0 items-center gap-3 rounded-[22px] px-4 py-3 sm:px-5">
                <svg viewBox="0 0 40 40" className="size-9 -rotate-90 max-sm:hidden" fill="none" strokeWidth="3.5" aria-hidden="true">
                  <circle cx="20" cy="20" r="16" stroke="currentColor" opacity=".18" /><circle cx="20" cy="20" r="16" stroke="currentColor" strokeLinecap="round" />
                </svg>
                <div><p className="text-[12px] text-[var(--inverse-ink-2)]">Atendimento</p><p className="num text-[22px] leading-tight">24/7</p></div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div>
        <div className="mt-16 flex flex-wrap items-baseline gap-x-9 gap-y-3 text-ink-2">
          <span className="text-[13px] text-ink-3">Projetos no ar</span>
          {LIVE.map((n) => <span key={n} className="text-[17px] tracking-tight">{n}</span>)}
        </div>
      </div>
    </section>
  );
}
