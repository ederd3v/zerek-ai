import { useMemo, useState, type ReactNode } from "react";
import { useInView, useTick } from "./hooks";

export const Card = ({ children, className = "" }: { children: ReactNode; className?: string }) => <div className={`glass-2 min-w-0 rounded-[20px] p-4 sm:p-5 ${className}`}>{children}</div>;
export const Chips = ({ items, value, onChange, label }: { items: string[]; value: string; onChange: (v: string) => void; label: string }) => (
  <div role="group" aria-label={label} className="noscroll flex w-fit max-w-full gap-1 overflow-x-auto rounded-full bg-field p-1">
    {items.map((i) => <button key={i} aria-pressed={i === value} onClick={() => onChange(i)} className={`min-h-9 rounded-full px-4 text-[13px] whitespace-nowrap transition-colors ${i === value ? "bg-solid text-solid-ink" : "text-ink-2 hover:text-ink"}`}>{i}</button>)}
  </div>
);
const Head = ({ title, sub, children }: { title: string; sub: string; children?: ReactNode }) => (
  <div className="mb-5 flex flex-wrap items-end justify-between gap-4"><div><p className="text-[13px] text-ink-3">{sub}</p><p className="mt-1 text-[26px] leading-tight tracking-tight">{title}</p></div>{children}</div>
);
const Kpi = ({ t, v, d }: { t: string; v: string; d: string }) => <Card><p className="text-[13px] text-ink-2">{t}</p><p className="num mt-3 text-[26px] leading-none">{v}</p><p className="mt-2 text-[12px] text-ink-3">{d}</p></Card>;

const P = {
  "7 dias": { n: 7, tot: "R$ 48,2 mil", d: "+12% sobre a semana anterior", k: ["38", "R$ 1.268", "31%"], meta: 64, seed: 3 },
  "30 dias": { n: 15, tot: "R$ 196 mil", d: "+18% sobre o mês anterior", k: ["154", "R$ 1.272", "29%"], meta: 82, seed: 8 },
  "90 dias": { n: 24, tot: "R$ 541 mil", d: "+9% sobre o trimestre anterior", k: ["431", "R$ 1.255", "27%"], meta: 91, seed: 5 },
} as const;
const serie = (n: number, s: number, up: number) => Array.from({ length: n }, (_, i) => 34 + up * (i / n) + 12 * Math.sin(i * 1.1 + s) + 7 * Math.sin(i * 2.3 + s * 2));
const curva = (v: number[], w: number, h: number) => {
  const p = v.map((y, i) => [(i / (v.length - 1)) * w, h - (y / 100) * h]);
  return p.reduce((a, [x, y], i) => { if (!i) return `M${x},${y}`; const [px, py] = p[i - 1], m = (px + x) / 2; return `${a} C${m},${py} ${m},${y} ${x},${y}`; }, "");
};

export function Vendas() {
  const [per, setPer] = useState<keyof typeof P>("30 dias");
  const [hover, setHover] = useState<number | null>(null);
  const [ref, seen] = useInView<HTMLDivElement>();
  const tick = useTick(2800, seen);
  const p = P[per];
  const a = useMemo(() => serie(p.n, p.seed, 36), [p]), b = useMemo(() => serie(p.n, p.seed + 2, 16), [p]);
  const canais = [["WhatsApp", 46], ["Site", 27], ["Instagram", 18], ["Indicação", 9]] as const;
  const [canal, setCanal] = useState(0);
  const ped = [["Avaliação", "Clínica", "R$ 180"], ["Clareamento", "WhatsApp", "R$ 890"], ["Limpeza", "Site", "R$ 240"], ["Alinhador", "WhatsApp", "R$ 4.600"], ["Retorno", "Instagram", "R$ 150"]];
  let acc = 0;
  return (
    <div ref={ref} className="p-4 sm:p-6">
      <Head sub="Clínica de exemplo" title="Vendas"><Chips label="Período" items={Object.keys(P)} value={per} onChange={(v) => { setPer(v as keyof typeof P); setHover(null); }} /></Head>
      <div className="grid gap-3 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div><p className="text-[13px] text-ink-2">Faturamento</p><p className="num mt-1 text-[38px] leading-none">{p.tot}</p><p className="mt-2 text-[13px] text-ink-3">{p.d}</p></div>
            <p className="num text-[13px] text-ink-2">{hover === null ? "Linha fina: período anterior" : `Ponto ${hover + 1}: ${Math.round(a[hover] - b[hover]) >= 0 ? "+" : ""}${Math.round(((a[hover] - b[hover]) / b[hover]) * 100)}% sobre o anterior`}</p>
          </div>
          <svg viewBox="0 0 600 190" preserveAspectRatio="none" className="mt-5 h-[170px] w-full overflow-visible" onPointerLeave={() => setHover(null)}
            onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setHover(Math.max(0, Math.min(p.n - 1, Math.round(((e.clientX - r.left) / r.width) * (p.n - 1))))); }} role="img" aria-label={`Faturamento em ${per}, acima do período anterior`}>
            <defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop stopColor="var(--ink)" stopOpacity=".28" /><stop offset="1" stopColor="var(--ink)" stopOpacity="0" /></linearGradient></defs>
            {[0, 63, 126, 189].map((y) => <path key={y} d={`M0,${y}H600`} stroke="var(--line)" vectorEffect="non-scaling-stroke" />)}
            <path d={`${curva(a, 600, 190)} L600,190 L0,190Z`} fill="url(#ga)" />
            <path d={curva(b, 600, 190)} fill="none" stroke="var(--ink-4)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            <path d={curva(a, 600, 190)} fill="none" stroke="var(--ink)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
            {hover !== null && <path d={`M${(hover / (p.n - 1)) * 600},0V190`} stroke="var(--ink-3)" vectorEffect="non-scaling-stroke" strokeDasharray="4 4" />}
          </svg>
        </Card>
        <div className="inverse flex min-h-[230px] flex-col items-center justify-between rounded-[20px] p-5">
          <p className="self-start text-[13px] text-[var(--inverse-ink-2)]">Meta do período</p>
          <div className="relative my-3">
            <svg viewBox="0 0 120 120" className="size-36 -rotate-90" fill="none" strokeWidth="9"><circle cx="60" cy="60" r="50" stroke="currentColor" opacity=".15" /><circle cx="60" cy="60" r="50" stroke="currentColor" strokeLinecap="round" pathLength="100" strokeDasharray={`${p.meta} 100`} style={{ transition: "stroke-dasharray .8s" }} /></svg>
            <span className="num absolute inset-0 grid place-items-center text-[32px]">{p.meta}%</span>
          </div>
          <p className="text-[13px] text-[var(--inverse-ink-2)]">Faltam {100 - p.meta}% para bater</p>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Kpi t="Vendas" v={p.k[0]} d={`em ${per}`} /><Kpi t="Valor médio" v={p.k[1]} d="por venda" /><Kpi t="Conversas que viram venda" v={p.k[2]} d="de todas as que chegaram" />
      </div>
      <div className="mt-3 grid gap-3 lg:grid-cols-2">
        <Card>
          <p className="text-[13px] text-ink-2">De onde vêm</p>
          <div className="mt-4 flex items-center gap-6">
            <div className="relative shrink-0">
              <svg viewBox="0 0 120 120" className="size-32 -rotate-90" fill="none">
                {canais.map(([t, v], i) => { const o = acc; acc += v; return <circle key={t} cx="60" cy="60" r="48" pathLength="100" stroke="var(--ink)" opacity={i === canal ? 1 : 0.4 - i * 0.08} strokeWidth={i === canal ? 15 : 11} strokeDasharray={`${v - 1.5} 100`} strokeDashoffset={-o} style={{ transition: "all .4s" }} />; })}
              </svg>
              <span className="num absolute inset-0 grid place-items-center text-[22px]">{canais[canal][1]}%</span>
            </div>
            <div className="flex-1">{canais.map(([t, v], i) => <button key={t} onPointerEnter={() => setCanal(i)} onFocus={() => setCanal(i)} onClick={() => setCanal(i)} className={`flex w-full justify-between rounded-lg px-2.5 py-1.5 text-[14px] ${i === canal ? "bg-field" : "text-ink-2"}`}><span>{t}</span><span className="num">{v}%</span></button>)}</div>
          </div>
        </Card>
        <Card>
          <p className="text-[13px] text-ink-2">Entrando agora</p>
          <ul className="mt-2 h-[136px] overflow-hidden">{[0, 1, 2].map((i) => { const k = tick - i + 50, r = ped[k % ped.length]; return <li key={k} className="rise flex items-center justify-between border-t border-line py-3 text-[14px] first:border-0"><span>{r[0]}<span className="ml-2 text-ink-3">{r[1]}</span></span><span className="num">{r[2]}</span></li>; })}</ul>
        </Card>
      </div>
    </div>
  );
}

const HORAS = [2, 1, 1, 0, 0, 1, 4, 12, 22, 28, 31, 27, 19, 21, 29, 33, 30, 26, 24, 21, 17, 13, 8, 4];
const DIAS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
export function Atendimento() {
  const [ref, seen] = useInView<HTMLDivElement>();
  const tick = useTick(3200, seen);
  const [h, setH] = useState(15);
  const agora = [["Quer remarcar a consulta", "agente"], ["Perguntou sobre convênio", "agente"], ["Pediu para falar com a doutora", "equipe"], ["Confirmou presença", "agente"]];
  return (
    <div ref={ref} className="p-4 sm:p-6">
      <Head sub="Clínica de exemplo" title="Atendimento de hoje"><p className="flex items-center gap-2.5 text-[13px] text-ink-2"><span className="relative size-2 rounded-full bg-ink"><span className="absolute inset-0 rounded-full bg-ink" style={{ animation: "ping 1.8s infinite" }} /></span>Ao vivo</p></Head>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi t="Conversas" v={String(374 + (tick % 40))} d="desde a meia-noite" /><Kpi t="Resolvidas pelo agente" v="81%" d="sem ninguém da equipe" /><Kpi t="Primeira resposta" v="6 s" d="a qualquer hora" /><Kpi t="Satisfação" v="4,8" d="de 5, em 96 notas" />
      </div>
      <div className="mt-3 grid gap-3 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="flex justify-between gap-3 text-[13px] text-ink-2"><p>Conversas por hora</p><p className="num">{h}h: {HORAS[h]} conversas, {Math.round(HORAS[h] * (h > 7 && h < 18 ? 0.24 : 0))} com a equipe</p></div>
          <div className="mt-5 flex h-[170px] items-end gap-[3px] sm:gap-1.5">
            {HORAS.map((v, i) => { const eq = i > 7 && i < 18 ? 24 : 0; return (
              <button key={i} aria-label={`${i} horas: ${v} conversas`} onPointerEnter={() => setH(i)} onFocus={() => setH(i)} onClick={() => setH(i)} className="flex h-full flex-1 items-end">
                <span className="grow flex w-full flex-col overflow-hidden rounded-[5px]" style={{ height: `${Math.max(2, v * 3)}%`, animationDelay: `${i * 18}ms`, opacity: i === h ? 1 : 0.62 }}><span className="bg-ink-4" style={{ height: `${eq}%` }} /><span className="flex-1 bg-ink" /></span>
              </button>); })}
          </div>
          <div className="mt-3 flex flex-wrap justify-between gap-2 text-[12px] text-ink-3"><span>0h</span><span>12h</span><span>23h</span></div>
        </Card>
        <div className="inverse rounded-[20px] p-5"><p className="text-[13px] text-[var(--inverse-ink-2)]">Acontecendo agora</p>
          <ul className="mt-2">{[0, 1, 2].map((i) => { const k = tick - i + 40, r = agora[k % 4]; return <li key={k} className="rise border-t border-current/15 py-3 text-[14px] first:border-0">{r[0]}<span className="mt-0.5 block text-[12px] text-[var(--inverse-ink-2)]">com {r[1] === "agente" ? "o agente" : "a equipe"}</span></li>; })}</ul>
        </div>
      </div>
      <div className="mt-3 grid gap-3 lg:grid-cols-2">
        <Card><p className="text-[13px] text-ink-2">Quando chamam mais</p>
          <div className="mt-4 space-y-1">{DIAS.map((d, y) => <div key={d} className="flex items-center gap-1"><span className="w-8 text-[12px] text-ink-3">{d}</span>{Array.from({ length: 12 }, (_, x) => { const f = Math.max(0.05, Math.exp(-((x - 4.6) ** 2) / 5) * 0.6 + Math.exp(-((x - 8.2) ** 2) / 4) * 0.8) * (y > 4 ? 0.35 : 0.75 + ((y * 7 + x * 3) % 5) / 14); return <span key={x} title={`${d}, ${x * 2}h`} className="h-[17px] flex-1 rounded-[4px] bg-ink" style={{ opacity: Math.min(1, f) }} />; })}</div>)}</div>
        </Card>
        <Card><p className="text-[13px] text-ink-2">Sobre o que falam</p>
          <div className="mt-4 space-y-3.5">{([["Marcar ou remarcar", 42], ["Valores e convênio", 27], ["Preparo e pós-consulta", 18], ["Outros assuntos", 13]] as const).map(([t, v]) => <div key={t}><div className="flex justify-between text-[14px]"><span>{t}</span><span className="num text-ink-2">{v}%</span></div><div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-field"><div className="h-full rounded-full bg-ink" style={{ width: `${v * 2}%` }} /></div></div>)}</div>
        </Card>
      </div>
    </div>
  );
}
