import { useState, type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { Agenda, Funil, Leads } from "./Crm";
import { Atendimento, Chips, Vendas } from "./Dashboards";
import { Chat, CHATS } from "./Chat";
import { FlowCanvas } from "./FlowCanvas";
import { PIX, SDR, SUPORTE } from "./flows";
import { Reveal } from "./Reveal";
import { useTheme } from "./theme";

function Frame({ url, note, children }: { url: string; note?: string; children: ReactNode }) {
  return (
    <div>
      <div className="glass overflow-hidden rounded-[26px]">
        <div className="flex items-center gap-2 border-b border-line px-4 py-3"><i className="size-2.5 rounded-full bg-line-2" /><i className="size-2.5 rounded-full bg-line-2" /><i className="size-2.5 rounded-full bg-line-2" /><span className="mx-auto truncate rounded-full bg-field px-5 py-1 text-[12px] text-ink-3">{url}</span></div>
        {children}
      </div>
      {note && <p className="mt-3 text-[13px] text-ink-3">{note}</p>}
    </div>
  );
}

function Agentes() {
  const [id, setId] = useState("Clínica");
  const c = CHATS[id];
  return (
    <div className="grid items-center gap-10 lg:grid-cols-2">
      <div>
        <Chips label="Tipo de agente" items={Object.keys(CHATS)} value={id} onChange={setId} />
        <p className="display mt-8 max-w-[13ch] text-[clamp(1.9rem,3.4vw,2.9rem)]">{c.note}</p>
        <ul className="mt-8 max-w-[30rem]">{c.facts.map((f) => <li key={f} className="border-t border-line py-3.5 text-[16px] text-ink-2">{f}</li>)}</ul>
        <p className="mt-3 text-[13px] text-ink-3">Conversa de exemplo.</p>
      </div>
      <Chat key={id} id={id} />
    </div>
  );
}

function Tabbed({ tabs, label }: { tabs: Record<string, ReactNode>; label: string }) {
  const [id, setId] = useState(Object.keys(tabs)[0]);
  return <div><div className="mb-5 w-fit max-w-full"><Chips label={label} items={Object.keys(tabs)} value={id} onChange={setId} /></div><div key={id} className="rise">{tabs[id]}</div></div>;
}

const flowNote = "Modelo de fluxo no n8n, com dados fictícios. Arraste para passear.";
const demoNote = "Exemplo com dados fictícios.";

function AtlasShot() {
  const [t] = useTheme();
  return <Frame url="zerek atlas" note="Zerek Atlas: o painel onde a gente acompanha os nossos próprios projetos."><img src={`/cases/atlas-${t}.jpg`} alt="Painel do Zerek Atlas, com projetos, números e status" width={1440} height={900} className="w-full" /></Frame>;
}

const SITES: [string, string, string, string?][] = [
  ["Alba Odontologia", "Modelo para clínica", "alba"], ["Casa Âmbar", "Modelo para estética", "ambar"], ["Eixo", "Modelo para fisioterapia", "eixo"],
  ["Arena MVC", "Reserva de quadras", "arena-mvc", "https://arena-mvc.vercel.app"], ["Bebidas Maruim", "Vitrine e pedidos", "maruim", "https://main.d16jiora0fzatk.amplifyapp.com"],
  ["Studio Remo", "Ranking de remo", "studio-remo", "https://ederd3v.github.io/studio-remo-game/"], ["Arena Dunas", "Esportes de areia", "arena-dunas", "https://arena-dunas.vercel.app"], ["Zerek Perfumes", "Vitrine de perfumes", "perfumes", "https://zerek-perfumes.pages.dev"],
];
function Sites() {
  return (
    <div>
      <div className="grid gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-6">
        {SITES.map(([nome, tipo, img, url], i) => {
          const body = (
            <>
              <div className="glass-2 overflow-hidden rounded-[22px] p-1.5"><div className="overflow-hidden rounded-[17px]"><img src={`/cases/${img}.jpg`} alt={`Página inicial: ${nome}`} width={1440} height={900} loading="lazy" className="shot aspect-[16/10] w-full object-cover object-top" /></div></div>
              <div className="mt-4 flex items-start justify-between px-1"><div><p className="text-[17px] tracking-tight">{nome}</p><p className="text-[14px] text-ink-3">{tipo}</p></div>{url && <ArrowUpRight className="size-5 text-ink-3 transition-colors group-hover:text-ink" />}</div>
            </>
          );
          const span = i < 3 ? "lg:col-span-2" : i < 5 ? "lg:col-span-3" : "lg:col-span-2";
          return url ? <a key={nome} href={url} target="_blank" rel="noreferrer" className={`group ${span}`}>{body}</a> : <div key={nome} className={`group ${span}`}>{body}</div>;
        })}
      </div>
      <p className="mt-8 text-[13px] text-ink-3">Os três primeiros são modelos com clínicas fictícias. Os outros estão no ar: clique para abrir.</p>
    </div>
  );
}

const TABS: [string, string, ReactNode][] = [
  ["Agentes de IA", "Responde, agenda e qualifica no WhatsApp, no tom da sua empresa.", <Agentes />],
  ["Automações", "O que acontece por trás da conversa, passo a passo.", <Tabbed label="Fluxo" tabs={{
    "Agente SDR": <Frame url="n8n / agente sdr" note={flowNote}><FlowCanvas flow={SDR} /></Frame>,
    "Agente de suporte": <Frame url="n8n / agente de suporte" note={flowNote}><FlowCanvas flow={SUPORTE} /></Frame>,
    "Bot de vendas com Pix": <Frame url="n8n / bot de vendas" note={flowNote}><FlowCanvas flow={PIX} /></Frame> }} />],
  ["Dashboards", "Os números do seu negócio numa tela, sem planilha.", <Tabbed label="Painel" tabs={{
    "Vendas": <Frame url="painel / vendas" note={demoNote}><Vendas /></Frame>, "Atendimento": <Frame url="painel / atendimento" note={demoNote}><Atendimento /></Frame>, "Zerek Atlas": <AtlasShot /> }} />],
  ["CRM", "Cada contato com histórico, etapa e próximo passo.", <Tabbed label="CRM" tabs={{
    "Funil da imobiliária": <Frame url="crm / funil" note={demoNote}><Funil /></Frame>, "Ficha do lead": <Frame url="crm / leads" note={demoNote}><Leads /></Frame>, "Agenda da clínica": <Frame url="crm / agenda" note={demoNote}><Agenda /></Frame> }} />],
  ["Sites", "Páginas rápidas, com a cara da empresa e o WhatsApp a um toque.", <Sites />],
];

export function Showcase() {
  const [i, setI] = useState(0);
  return (
    <section id="exemplos" className="wrap py-20 lg:py-28">
      <Reveal>
        <h2 className="display max-w-[16ch] text-[clamp(2.3rem,5vw,4.2rem)]">Veja funcionando antes de contratar.</h2>
      </Reveal>
      <Reveal delay={80}>
        <div role="tablist" aria-label="Exemplos" className="noscroll mt-12 flex gap-7 overflow-x-auto border-b border-line-2 sm:gap-10">
          {TABS.map(([t], k) => (
            <button key={t} role="tab" id={`tab-${k}`} aria-selected={k === i} aria-controls="painel-exemplo" onClick={() => setI(k)}
              className={`-mb-px min-h-12 border-b-2 pb-3 text-[17px] tracking-tight whitespace-nowrap transition-colors sm:text-[19px] ${k === i ? "border-ink" : "border-transparent text-ink-3 hover:text-ink"}`}>{t}</button>
          ))}
        </div>
      </Reveal>
      <div role="tabpanel" id="painel-exemplo" aria-labelledby={`tab-${i}`} key={i} className="rise min-h-[560px] pt-7">
        <p className="mb-8 text-[17px] text-ink-2">{TABS[i][1]}</p>
        {TABS[i][2]}
      </div>
    </section>
  );
}
