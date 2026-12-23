import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Maximize, Minus, Plus } from "lucide-react";
import { useInView, useTick, calm } from "./hooks";
import type { Flow, Node } from "./flows";

const W = 212, H = 64, R = 28;
const width = (n: Node) => (n.kind === "agente" ? 232 : W);

export function FlowCanvas({ flow }: { flow: Flow }) {
  const [ref, seen] = useInView<HTMLDivElement>();
  const tick = useTick(1700, seen);
  const total = flow.run.length + 2;
  const step = calm() ? flow.run.length - 1 : Math.min(tick % total, flow.run.length - 1);
  const done = useMemo(() => new Set(flow.run.slice(0, step + 1).map((r) => r[0])), [flow, step]);
  const active = flow.run[step][0];
  const byId = useMemo(() => Object.fromEntries(flow.nodes.map((n) => [n.id, n])), [flow]);

  const box = useMemo(() => {
    const xs = flow.nodes.map((n) => n.x), ys = flow.nodes.map((n) => n.y);
    return { x: Math.min(...xs) - 30, y: Math.min(...ys) - 40, w: Math.max(...xs) - Math.min(...xs) + W + 60, h: Math.max(...ys) - Math.min(...ys) + H + 100 };
  }, [flow]);

  const [size, setSize] = useState({ w: 800, h: 440 });
  useEffect(() => {
    const el = ref.current!;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);

  // `null` = câmera automática: segue o passo atual até alguém mexer.
  const [cam, setCam] = useState<{ x: number; y: number; k: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const drag = useRef({ x: 0, y: 0, cx: 0, cy: 0 });

  const fit = Math.min(size.w / box.w, size.h / box.h);
  const auto = useMemo(() => {
    const k = Math.max(fit, Math.min(0.68, size.h / box.h));
    const n = byId[active];
    const span = box.w * k;
    const x = span <= size.w ? (size.w - span) / 2 - box.x * k
      : Math.min(-box.x * k, Math.max(size.w - (box.x + box.w) * k, size.w * 0.5 - (n.x + W / 2) * k));
    return { k, x, y: (size.h - box.h * k) / 2 - box.y * k };
  }, [fit, size, box, active, byId]);
  const c = cam ?? auto;

  const zoom = (f: number) => {
    const k = Math.min(1.3, Math.max(0.25, c.k * f));
    setCam({ k, x: size.w / 2 - ((size.w / 2 - c.x) / c.k) * k, y: size.h / 2 - ((size.h / 2 - c.y) / c.k) * k });
  };

  const path = (a: Node, b: Node) => {
    if (b.kind === "sub") {
      const x1 = a.x + width(a) / 2, y1 = a.y + H, x2 = b.x + R, y2 = b.y;
      return `M${x1},${y1} C${x1},${y1 + 45} ${x2},${y2 - 45} ${x2},${y2}`;
    }
    const x1 = a.x + width(a), y1 = a.y + H / 2, x2 = b.x, y2 = b.y + H / 2, d = Math.max(24, (x2 - x1) / 2);
    return `M${x1},${y1} C${x1 + d},${y1} ${x2 - d},${y2} ${x2},${y2}`;
  };

  return (
    <div className="grid lg:grid-cols-[1fr_290px]">
      <div
        ref={ref}
        className={`relative h-[400px] touch-pan-y overflow-hidden select-none sm:h-[460px] ${dragging ? "cursor-grabbing" : "cursor-grab"}`}
        style={{ backgroundImage: "radial-gradient(var(--dot) 1.2px, transparent 1.2px)", backgroundSize: "22px 22px" }}
        onPointerDown={(e) => {
          if ((e.target as Element).closest("button")) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX, y: e.clientY, cx: c.x, cy: c.y };
          setCam(c); setDragging(true);
        }}
        onPointerMove={(e) => { if (dragging) setCam({ k: c.k, x: drag.current.cx + e.clientX - drag.current.x, y: drag.current.cy + e.clientY - drag.current.y }); }}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
      >
        <svg className="size-full" role="img" aria-label={`Fluxo de automação com ${flow.nodes.length} etapas`}>
          <g style={{ transform: `translate(${c.x}px,${c.y}px) scale(${c.k})`, transition: dragging ? "none" : "transform .9s cubic-bezier(.3,.7,.2,1)" }}>
            {flow.edges.map(([a, b]) => {
              const on = done.has(a) && done.has(b), d = path(byId[a], byId[b]), sub = byId[b].kind === "sub";
              return (
                <g key={a + b} fill="none">
                  <path d={d} stroke={on ? "var(--ink)" : "var(--edge)"} strokeWidth={on ? 2.6 : 2} strokeDasharray={sub || on ? "8 8" : undefined}
                    style={{ animation: on ? "dash .7s linear infinite" : undefined, transition: "stroke .4s" }} />
                </g>
              );
            })}
            {flow.nodes.map((n) => <NodeBox key={n.id} n={n} active={n.id === active} done={done.has(n.id)} />)}
          </g>
        </svg>
        <div className="glass-2 float absolute bottom-3 left-3 flex rounded-full p-1">
          {([[Minus, "Afastar", () => zoom(0.8)], [Plus, "Aproximar", () => zoom(1.25)], [Maximize, "Voltar a acompanhar", () => setCam(null)]] as const).map(([I, l, f]) => (
            <button key={l} onClick={f} aria-label={l} title={l} className="grid size-9 place-items-center rounded-full text-ink-2 hover:bg-field hover:text-ink"><I className="size-4" /></button>
          ))}
        </div>
      </div>

      <div className="border-line max-lg:border-t lg:border-l">
        <div className="flex items-center justify-between px-5 pt-5 pb-3"><p className="text-sm font-medium">Execução de exemplo</p><p className="num text-[13px] text-ink-3">{step + 1} de {flow.run.length}</p></div>
        <ol className="h-[190px] overflow-hidden px-5 lg:h-[390px]">
          {flow.run.map(([id, text], i) => i <= step && (
            <li key={id} className={`rise flex gap-3 border-t border-line py-[7px] text-[13px] ${i < step - 3 ? "max-lg:hidden" : ""}`}>
              <span className={`mt-0.5 grid size-4 shrink-0 place-items-center rounded-full ${i === step ? "bg-solid text-solid-ink" : "bg-field text-ink-3"}`}><Check className="size-2.5" strokeWidth={3.5} /></span>
              <span className="leading-snug"><span className="block text-ink-3">{byId[id].name}</span>{text}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

function NodeBox({ n, active, done }: { n: Node; active: boolean; done: boolean }) {
  const line = done ? "var(--ink)" : "var(--node-line)";
  const fill = active ? "var(--solid)" : "var(--node)", ink = active ? "var(--solid-ink)" : "var(--ink)";
  const t = { transition: "fill .4s, stroke .4s" };
  if (n.kind === "sub")
    return (
      <g transform={`translate(${n.x},${n.y})`}>
        <circle cx={R} cy={R} r={R} fill={fill} stroke={line} strokeWidth="2" style={t} />
        <text x={R} y={R + 5} textAnchor="middle" fontSize="13" fontFamily="var(--font-mono)" fill={ink}>{n.tag}</text>
        <text x={R} y={R * 2 + 20} textAnchor="middle" fontSize="15" fill="var(--ink-2)">{n.name}</text>
      </g>
    );
  const w = width(n), r = n.kind === "gatilho" ? 32 : 16;
  return (
    <g transform={`translate(${n.x},${n.y})`}>
      <path d={`M${r},0 H${w - 16} a16,16 0 0 1 16,16 V${H - 16} a16,16 0 0 1 -16,16 H${r} a${r},${r} 0 0 1 -${r},-${r} V${r} a${r},${r} 0 0 1 ${r},-${r} Z`} fill={fill} stroke={line} strokeWidth="2" style={t} />
      <text x={n.kind === "gatilho" ? 24 : 18} y="25" fontSize="12" letterSpacing="1" fontFamily="var(--font-mono)" fill={ink} opacity=".6" style={t}>{n.tag}</text>
      <text x={n.kind === "gatilho" ? 24 : 18} y="47" fontSize="17" fontWeight="500" fill={ink} style={t}>{n.name}</text>
    </g>
  );
}
