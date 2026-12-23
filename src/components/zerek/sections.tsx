import { ArrowUpRight } from "lucide-react";
import { Logo } from "./Header";
import { Reveal } from "./Reveal";
import { INSTAGRAM, WHATSAPP } from "./links";

const STEPS = [
  ["A gente entende", "Você mostra como atende hoje: o que mais perguntam, onde o contato se perde e o que a equipe repete todo dia.", "Primeira conversa"],
  ["A gente monta", "Agente, automações e painel com as suas regras. Você testa conversando com ele antes de ir para o cliente.", "Em até 7 dias"],
  ["Entra no ar", "O atendimento começa no seu número, e a gente ajusta com base nas conversas de verdade.", "Todos os meses"],
];
export function HowItWorks() {
  return (
    <section id="como-funciona" className="wrap py-20 lg:py-28">
      <Reveal><h2 className="display text-[clamp(2.3rem,5vw,4.2rem)]">Como funciona</h2></Reveal>
      <ol className="mt-14">
        {STEPS.map(([t, d, q], i) => (
          <li key={t}><Reveal delay={i * 60}>
            <div className="grid gap-3 border-t border-line-2 py-9 md:grid-cols-[1fr_1.4fr_150px] md:gap-10">
              <h3 className="text-[27px] leading-tight tracking-tight">{t}</h3>
              <p className="max-w-[34rem] text-[17px] leading-relaxed text-ink-2">{d}</p>
              <p className="glass-2 h-fit w-fit rounded-full md:justify-self-end px-4 py-2 text-[13px]">{q}</p>
            </div>
          </Reveal></li>
        ))}
      </ol>
    </section>
  );
}

const PUBLICO = [
  ["Saúde", "Agenda cheia, menos falta.", [["Clínicas e consultórios", "Marca, confirma e remarca, e chama quem está na lista de espera."], ["Odontologia", "Agenda a avaliação e retoma orçamento que ficou parado."], ["Estética e dermatologia", "Tira dúvidas do procedimento e avisa a hora do retorno."]]],
  ["Imobiliário", "Lead respondido antes de esfriar.", [["Imobiliárias", "Responde o anúncio na hora e separa quem está pronto para visitar."], ["Corretores", "Marca a visita e entrega o resumo da conversa."], ["Locação", "Recebe documentos, manda segunda via e abre chamado."]]],
] as const;
export function Audience() {
  return (
    <section id="para-quem" className="wrap py-20 lg:py-28">
      <Reveal><h2 className="display max-w-[14ch] text-[clamp(2.3rem,5vw,4.2rem)]">Feito para saúde e imobiliárias.</h2></Reveal>
      <div className="mt-14 grid gap-5 lg:grid-cols-2">
        {PUBLICO.map(([t, s, rows], i) => (
          <Reveal key={t} delay={i * 90} className="h-full">
            <div className={`h-full rounded-[30px] p-7 sm:p-10 ${i ? "inverse" : "glass"}`}>
              <p className="text-[17px] opacity-60">{t}</p>
              <h3 className="mt-2 max-w-[15ch] text-[clamp(1.7rem,3vw,2.4rem)] leading-[1.1] tracking-tight">{s}</h3>
              <dl className="mt-10">{rows.map(([a, b]) => <div key={a} className="border-t border-current/15 py-5 last:pb-0"><dt className="text-[17px] font-medium">{a}</dt><dd className="mt-1 text-[16px] leading-relaxed opacity-75">{b}</dd></div>)}</dl>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className="wrap py-20 lg:py-28">
      <Reveal>
        <div className="inverse flex flex-col gap-10 rounded-[36px] px-7 py-14 sm:px-14 sm:py-20 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="display max-w-[14ch] text-[clamp(2.4rem,5.4vw,4.6rem)]">Mostra pra gente como você atende hoje.</h2>
            <p className="mt-6 max-w-[32rem] text-[17px] leading-relaxed text-[var(--inverse-ink-2)]">O diagnóstico é grátis. Você sai dele sabendo o que dá para automatizar primeiro.</p>
          </div>
          <a href={WHATSAPP} target="_blank" rel="noreferrer" className="btn btn-on-inverse w-fit shrink-0">Falar no WhatsApp <span className="knob"><ArrowUpRight className="size-[18px]" /></span></a>
        </div>
      </Reveal>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="wrap pb-10">
      <div className="flex flex-wrap items-center justify-between gap-5 border-t border-line pt-8 text-[14px] text-ink-2">
        <Logo />
        <div className="flex gap-7"><a href={INSTAGRAM} target="_blank" rel="noreferrer" className="py-2 hover:text-ink">Instagram</a><a href={WHATSAPP} target="_blank" rel="noreferrer" className="py-2 hover:text-ink">WhatsApp</a></div>
        <p className="text-ink-3">Joinville, Santa Catarina</p>
      </div>
    </footer>
  );
}
