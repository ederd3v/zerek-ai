import { useEffect, useRef } from "react";
import { calm, useInView, useTick } from "./hooks";

export type Line = ["cliente" | "agente", string];
export const CHATS: Record<string, { who: string; note: string; facts: string[]; lines: Line[] }> = {
  "Clínica": {
    who: "Recepção da clínica", note: "Agenda a avaliação sem ninguém no computador.",
    facts: ["Consulta a agenda antes de oferecer horário", "Não passa diagnóstico: isso fica com o profissional", "Confirma na véspera e remarca se precisar"],
    lines: [["cliente", "Oi, vocês fazem clareamento?"], ["agente", "Oi! Fazemos, sim. Antes tem uma avaliação com a dentista, para ver qual tipo combina com você. Quer marcar?"], ["cliente", "Quero. Tem de manhã?"], ["agente", "Tenho terça às 9h30 ou quinta às 10h. Qual fica melhor?"], ["cliente", "Terça"], ["agente", "Marcado: terça, 9h30. Na segunda eu te mando um lembrete por aqui."]],
  },
  "Imobiliária": {
    who: "Atendimento da imobiliária", note: "Qualifica o lead e já marca a visita.",
    facts: ["Responde o anúncio na hora em que o lead chega", "Pergunta bairro, valor e prazo", "Entrega ao corretor com o resumo pronto"],
    lines: [["cliente", "Oi, vi o apartamento de 2 quartos no anúncio. Ainda está disponível?"], ["agente", "Oi! Está, sim. É para morar ou para investir?"], ["cliente", "Morar. Queria mudar até março"], ["agente", "Dá tempo. Vai financiar ou pagar à vista?"], ["cliente", "Financiar"], ["agente", "Certo. Posso te mostrar na quinta às 15h ou no sábado às 10h."], ["cliente", "Sábado"], ["agente", "Combinado, sábado às 10h. O corretor já recebeu o seu contato."]],
  },
  "Suporte": {
    who: "Suporte", note: "Resolve o repetido e chama alguém no resto.",
    facts: ["Entende texto e áudio", "Busca a resposta no material da sua empresa", "Passa para uma pessoa quando não sabe"],
    lines: [["cliente", "Preciso da segunda via do boleto"], ["agente", "Claro. Me confirma os três últimos números do seu CPF?"], ["cliente", "482"], ["agente", "Achei. O boleto de dezembro vence dia 28. Te mando o código para copiar?"], ["cliente", "Manda. E dá para mudar o vencimento?"], ["agente", "Isso quem resolve é o financeiro. Já passei a conversa para eles, com tudo o que você me disse."]],
  },
};

export function Chat({ id }: { id: string }) {
  const { who, lines } = CHATS[id];
  const [ref, seen] = useInView<HTMLDivElement>();
  const tick = useTick(1500, seen);
  const scroll = useRef<HTMLDivElement>(null);
  const shown = calm() ? lines.length : Math.min((tick % (lines.length + 4)) + 1, lines.length);
  const typing = shown < lines.length && lines[shown][0] === "agente";
  useEffect(() => { scroll.current?.scrollTo({ top: 9999, behavior: "smooth" }); }, [shown]);

  return (
    <div ref={ref} className="glass-2 mx-auto w-full max-w-[430px] overflow-hidden rounded-[28px]">
      <div className="flex items-center gap-3 border-b border-line px-5 py-4">
        <span className="grid size-10 place-items-center rounded-full bg-solid text-sm font-medium text-solid-ink">{who[0]}</span>
        <div><p className="text-[15px] font-medium">{who}</p><p className="text-[13px] text-ink-3">{typing ? "digitando…" : "responde na hora"}</p></div>
      </div>
      <div ref={scroll} className="noscroll flex h-[380px] flex-col gap-2.5 overflow-y-auto p-5">
        {lines.slice(0, shown).map(([from, text], i) => (
          <p key={i} className={`rise max-w-[84%] rounded-[20px] px-4 py-2.5 text-[15px] leading-snug ${from === "agente" ? "self-end rounded-br-md bg-solid text-solid-ink" : "self-start rounded-bl-md bg-field"}`}>{text}</p>
        ))}
        {typing && (
          <p className="flex gap-1 self-end rounded-[20px] rounded-br-md bg-solid px-4 py-3.5" aria-hidden="true">
            {[0, 1, 2].map((i) => <span key={i} className="size-1.5 rounded-full bg-solid-ink" style={{ animation: `typing 1s ${i * 0.15}s infinite` }} />)}
          </p>
        )}
      </div>
    </div>
  );
}
