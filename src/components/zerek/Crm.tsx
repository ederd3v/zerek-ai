import { useEffect, useRef, useState } from "react";
import { Card, Chips } from "./Dashboards";
import { useInView, useTick } from "./hooks";

type Deal = { id: number; nome: string; imovel: string; v: number; org: string; col: number };
const COLS = ["Novo lead", "Qualificado", "Visita marcada", "Proposta"];
const START: Deal[] = [
  { id: 1, nome: "Marina", imovel: "2 quartos, Centro", v: 420, org: "Instagram", col: 0 }, { id: 2, nome: "Rafael", imovel: "Casa, 3 quartos", v: 780, org: "Site", col: 0 },
  { id: 3, nome: "Júlia", imovel: "Studio mobiliado", v: 310, org: "WhatsApp", col: 1 }, { id: 4, nome: "André", imovel: "Cobertura", v: 1250, org: "Indicação", col: 1 },
  { id: 5, nome: "Paula", imovel: "2 quartos, varanda", v: 465, org: "Site", col: 2 }, { id: 6, nome: "Tiago", imovel: "Sala comercial", v: 390, org: "WhatsApp", col: 3 },
];
const mil = (v: number) => (v >= 1000 ? `R$ ${(v / 1000).toFixed(2).replace(".", ",")} mi` : `R$ ${v} mil`);

export function Funil() {
  const [deals, setDeals] = useState(START);
  const [over, setOver] = useState<number | null>(null);
  const touched = useRef(false);
  const [ref, seen] = useInView<HTMLDivElement>();
  const tick = useTick(3000, seen);
  useEffect(() => {
    if (!tick || touched.current) return;
    // um card anda por vez; quem fecha a proposta volta como lead novo
    setDeals((ds) => { const i = (tick * 5) % ds.length; return ds.map((d, k) => (k === i ? { ...d, col: (d.col + 1) % 4 } : d)); });
  }, [tick]);
  const move = (id: number, col: number) => { touched.current = true; setDeals((ds) => ds.map((d) => (d.id === id ? { ...d, col } : d))); setOver(null); };

  return (
    <div ref={ref} className="p-4 sm:p-6">
      <p className="mb-4 text-[14px] text-ink-2">Arraste um card para mudar de etapa. No celular, toque para avançar.</p>
      <div className="noscroll -mx-4 flex snap-x gap-3 overflow-x-auto px-4 sm:-mx-6 sm:px-6 lg:grid lg:grid-cols-4">
        {COLS.map((c, i) => {
          const ds = deals.filter((d) => d.col === i);
          return (
            <div key={c} onDragOver={(e) => { e.preventDefault(); setOver(i); }} onDragLeave={() => setOver(null)} onDrop={(e) => { e.preventDefault(); const id = Number(e.dataTransfer.getData("text")); if (id) move(id, i); }}
              className={`min-h-[390px] w-[230px] shrink-0 snap-start rounded-[20px] border p-3 transition-colors lg:w-auto ${over === i ? "border-ink bg-field" : "border-line"}`}>
              <div className="mb-3 px-1"><p className="flex justify-between text-[14px] font-medium">{c}<span className="num text-ink-3">{ds.length}</span></p><p className="num mt-0.5 text-[13px] text-ink-3">{mil(ds.reduce((s, d) => s + d.v, 0))}</p></div>
              <div className="space-y-2.5">
                {ds.map((d) => (
                  <button key={d.id} draggable onDragStart={(e) => { touched.current = true; e.dataTransfer.setData("text", String(d.id)); }} onClick={() => move(d.id, (d.col + 1) % 4)} aria-label={`${d.nome}, ${d.imovel}. Avançar etapa`}
                    className="glass-2 rise block w-full cursor-grab rounded-[16px] p-3.5 text-left active:cursor-grabbing">
                    <span className="block text-[15px] font-medium">{d.nome}</span><span className="block text-[13px] text-ink-2">{d.imovel}</span>
                    <span className="mt-3 flex justify-between text-[13px]"><span className="num">{mil(d.v)}</span><span className="text-ink-3">{d.org}</span></span>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const LEADS = [
  { nome: "Marina", quer: "Comprar", onde: "Centro", nota: 86, hist: ["Chegou pelo anúncio do Instagram", "Disse que quer mudar até março", "Vai financiar, com entrada pronta", "Visita marcada para quinta, 15h"] },
  { nome: "Rafael", quer: "Comprar", onde: "América", nota: 72, hist: ["Preencheu o formulário do site", "Procura casa com pátio", "Pediu opções até R$ 800 mil", "Recebeu três imóveis"] },
  { nome: "Júlia", quer: "Alugar", onde: "Centro", nota: 91, hist: ["Chamou no WhatsApp às 22h40", "Precisa do imóvel em 10 dias", "Enviou os documentos", "Corretor avisado na hora"] },
  { nome: "André", quer: "Comprar", onde: "Atiradores", nota: 58, hist: ["Veio por indicação", "Ainda precisa vender o atual", "Pediu contato no mês que vem"] },
  { nome: "Paula", quer: "Alugar", onde: "Anita Garibaldi", nota: 64, hist: ["Perguntou se aceita pet", "Quer varanda", "Visita feita no sábado"] },
];
export function Leads() {
  const [f, setF] = useState("Todos");
  const [sel, setSel] = useState(0);
  const l = LEADS[sel];
  return (
    <div className="grid gap-4 p-4 sm:p-6 lg:grid-cols-[1.35fr_1fr]">
      <div>
        <Chips label="Filtrar leads" items={["Todos", "Comprar", "Alugar"]} value={f} onChange={(v) => { setF(v); setSel(LEADS.findIndex((x) => v === "Todos" || x.quer === v)); }} />
        <ul className="mt-4">
          {LEADS.map((x, i) => (f === "Todos" || x.quer === f) && (
            <li key={x.nome} className="border-t border-line first:border-0">
              <button onClick={() => setSel(i)} aria-pressed={i === sel} className={`grid w-full grid-cols-[1fr_auto] items-center gap-3 rounded-[14px] px-3 py-3.5 text-left sm:grid-cols-[1fr_1fr_130px] ${i === sel ? "bg-field" : ""}`}>
                <span><span className="block text-[15px] font-medium">{x.nome}</span><span className="text-[13px] text-ink-3">{x.quer}</span></span>
                <span className="text-[14px] text-ink-2 max-sm:hidden">{x.onde}</span>
                <span className="flex items-center gap-2.5"><span className="h-1.5 w-16 overflow-hidden rounded-full bg-field"><span className="block h-full rounded-full bg-ink" style={{ width: `${x.nota}%` }} /></span><span className="num text-[14px]">{x.nota}</span></span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div key={sel} className="inverse rise rounded-[22px] p-6">
        <div className="flex items-start justify-between"><div><p className="text-[24px] leading-tight tracking-tight">{l.nome}</p><p className="mt-1 text-[14px] text-[var(--inverse-ink-2)]">{l.quer}, {l.onde}</p></div><p className="text-right"><span className="num block text-[32px] leading-none">{l.nota}</span><span className="text-[12px] text-[var(--inverse-ink-2)]">nota do lead</span></p></div>
        <ol className="mt-7 border-l border-current/20 pl-5">{l.hist.map((h) => <li key={h} className="relative pb-5 text-[14px] last:pb-0"><span className="absolute top-1.5 -left-[24.5px] size-2 rounded-full bg-current" />{h}</li>)}</ol>
      </div>
    </div>
  );
}

const SEM = ["Seg 11", "Ter 12", "Qua 13", "Qui 14", "Sex 15"];
const CONS: [number, string, string, string][] = [[0, "9h", "Bianca", "Avaliação"], [2, "9h30", "Otávio", "Limpeza"], [1, "10h", "Lia", "Retorno"], [4, "10h30", "Caio", "Clareamento"], [3, "14h", "Renata", "Avaliação"], [0, "15h", "Hugo", "Alinhador"], [2, "16h", "Sofia", "Retorno"], [1, "16h30", "Davi", "Limpeza"]];
export function Agenda() {
  const [ref, seen] = useInView<HTMLDivElement>();
  const tick = useTick(2000, seen);
  const ok = tick % (CONS.length + 3);
  const last = CONS[Math.max(0, Math.min(ok, CONS.length) - 1)];
  return (
    <div ref={ref} className="grid gap-4 p-4 sm:p-6 lg:grid-cols-[1fr_290px]">
      <div className="noscroll flex gap-2.5 overflow-x-auto lg:grid lg:grid-cols-5">
        {SEM.map((d, i) => (
          <div key={d} className="min-h-[330px] w-[132px] shrink-0 rounded-[18px] border border-line p-2.5 lg:w-auto">
            <p className="mb-3 px-1 text-[13px] text-ink-2">{d}</p>
            <div className="space-y-2.5">{CONS.map((c, k) => c[0] === i && (
              <div key={k} className={`rounded-[14px] border p-3 transition-colors duration-500 ${k < ok ? "border-transparent bg-solid text-solid-ink" : "border-dashed border-line-2"}`}>
                <p className="num text-[13px] opacity-70">{c[1]}</p><p className="text-[14px] font-medium">{c[2]}</p><p className="text-[12px] opacity-70">{c[3]}</p><p className="mt-2 text-[12px]">{k < ok ? "Confirmada" : "Aguardando"}</p>
              </div>))}</div>
          </div>
        ))}
      </div>
      <Card className="flex flex-col">
        <p className="text-[13px] text-ink-2">Confirmação pelo WhatsApp</p>
        <div key={last[2]} className="mt-4 flex flex-1 flex-col gap-2.5 text-[14px] leading-snug">
          <p className="rise max-w-[92%] self-end rounded-[18px] rounded-br-md bg-solid px-4 py-3 text-solid-ink">Oi, {last[2]}! Sua consulta é {["segunda", "terça", "quarta", "quinta", "sexta"][last[0]]}, às {last[1]}. Posso confirmar?</p>
          <p className="rise self-start rounded-[18px] rounded-bl-md bg-field px-4 py-3" style={{ animationDelay: ".6s" }}>Pode, sim</p>
        </div>
        <p className="num mt-5 border-t border-line pt-4 text-[14px]">{Math.min(ok, CONS.length)} de {CONS.length} confirmadas</p>
      </Card>
    </div>
  );
}
