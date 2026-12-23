// Modelos de fluxo no formato do n8n. x/y em unidades do canvas; `run` é a execução de exemplo.
export type Kind = "gatilho" | "acao" | "agente" | "decisao" | "sub";
export type Node = { id: string; name: string; tag: string; x: number; y: number; kind?: Kind };
export type Flow = { nodes: Node[]; edges: [string, string][]; run: [string, string][] };

const n = (id: string, name: string, tag: string, x: number, y: number, kind: Kind = "acao"): Node => ({ id, name, tag, x, y, kind });

export const SDR: Flow = {
  nodes: [
    n("form", "Formulário do site", "HOOK", 0, 0, "gatilho"), n("insta", "Direct do Instagram", "HOOK", 0, 100, "gatilho"), n("zap", "WhatsApp", "HOOK", 0, 200, "gatilho"),
    n("junta", "Junta os dados", "{ }", 270, 100),
    n("ag", "Agente SDR", "IA", 540, 100, "agente"),
    n("llm", "Modelo", "LLM", 540, 250, "sub"), n("mem", "Memória", "MEM", 625, 250, "sub"), n("crm", "CRM", "SQL", 710, 250, "sub"),
    n("nota", "Nota do lead", "SE", 830, 100, "decisao"),
    n("neg", "Cria o negócio", "CRM", 1100, 0), n("vis", "Marca a visita", "DATA", 1360, 0), n("avi", "Avisa o corretor", "MSG", 1620, 0),
    n("mat", "Envia opções", "MSG", 1100, 100), n("esp", "Espera 2 dias", "TEMPO", 1360, 100), n("ret", "Retoma a conversa", "MSG", 1620, 100),
    n("base", "Guarda na base", "SQL", 1100, 200), n("nov", "Avisa novidades", "MSG", 1360, 200),
  ],
  edges: [["form", "junta"], ["insta", "junta"], ["zap", "junta"], ["junta", "ag"], ["ag", "llm"], ["ag", "mem"], ["ag", "crm"], ["ag", "nota"],
    ["nota", "neg"], ["neg", "vis"], ["vis", "avi"], ["nota", "mat"], ["mat", "esp"], ["esp", "ret"], ["nota", "base"], ["base", "nov"]],
  run: [["insta", "Lead novo pelo Instagram"], ["junta", "Nome, telefone e imóvel de interesse"], ["ag", "Perguntou bairro, valor e prazo"], ["crm", "Contato ainda não existia"],
    ["nota", "Nota do lead: 86 de 100"], ["neg", "Negócio criado em Qualificado"], ["vis", "Visita na quinta, às 15h"], ["avi", "Corretor recebeu o resumo"]],
};

export const SUPORTE: Flow = {
  nodes: [
    n("msg", "Mensagem chegou", "HOOK", 0, 150, "gatilho"), n("aud", "Áudio vira texto", "VOZ", 270, 150), n("quem", "Identifica o paciente", "SQL", 540, 150),
    n("ag", "Agente de suporte", "IA", 810, 150, "agente"),
    n("llm", "Modelo", "LLM", 810, 300, "sub"), n("mem", "Memória", "MEM", 895, 300, "sub"), n("base", "Respostas", "BASE", 980, 300, "sub"),
    n("ass", "Qual o assunto?", "SE", 1100, 150, "decisao"),
    n("a1", "Remarca a consulta", "DATA", 1370, 0), n("a2", "Envia o preparo", "DOC", 1370, 100), n("a3", "Responde a dúvida", "MSG", 1370, 200), n("a4", "Chama a recepção", "PESSOA", 1370, 300),
    n("fim", "Pesquisa de satisfação", "NOTA", 1660, 150),
  ],
  edges: [["msg", "aud"], ["aud", "quem"], ["quem", "ag"], ["ag", "llm"], ["ag", "mem"], ["ag", "base"], ["ag", "ass"],
    ["ass", "a1"], ["ass", "a2"], ["ass", "a3"], ["ass", "a4"], ["a1", "fim"], ["a2", "fim"], ["a3", "fim"], ["a4", "fim"]],
  run: [["msg", "Áudio de 14 segundos"], ["aud", "“Preciso mudar minha consulta”"], ["quem", "Paciente com consulta na sexta"], ["ag", "Entendeu: quer remarcar"],
    ["mem", "Prefere horário de manhã"], ["ass", "Caminho: agenda"], ["a1", "Nova data: terça, 9h30"], ["fim", "Paciente avaliou com 5"]],
};

export const PIX: Flow = {
  nodes: [
    n("zap", "WhatsApp chegou", "HOOK", 0, 60, "gatilho"), n("lead", "Busca o lead", "SQL", 270, 60), n("acao", "O que ele quer?", "SE", 540, 60, "decisao"),
    n("mat", "Envia o material", "MSG", 810, -40), n("ag", "Atendente", "IA", 810, 60, "agente"),
    n("llm", "Modelo", "LLM", 810, 205, "sub"), n("mem", "Memória", "MEM", 895, 205, "sub"),
    n("ger", "Gera o Pix", "HTTP", 1100, 60), n("env", "Envia o código", "MSG", 1370, 60), n("pag", "Pagou?", "SE", 1640, 60, "decisao"),
    n("ent", "Entrega o acesso", "MSG", 1910, 0), n("lem", "Manda lembrete", "MSG", 1910, 130),
    n("cron", "A cada 5 minutos", "CRON", 1100, 205, "gatilho"), n("abe", "Pix em aberto", "SQL", 1370, 205),
  ],
  edges: [["zap", "lead"], ["lead", "acao"], ["acao", "mat"], ["acao", "ag"], ["ag", "llm"], ["ag", "mem"], ["ag", "ger"], ["ger", "env"], ["env", "pag"], ["pag", "ent"], ["pag", "lem"], ["cron", "abe"], ["abe", "pag"]],
  run: [["zap", "“Quero comprar, como faço?”"], ["lead", "Já tinha recebido o material"], ["acao", "Caminho: compra"], ["ag", "Tirou a dúvida e confirmou"],
    ["ger", "Pix criado, vale 30 minutos"], ["env", "Código enviado no WhatsApp"], ["pag", "Pagamento confirmado"], ["ent", "Acesso entregue na hora"]],
};
