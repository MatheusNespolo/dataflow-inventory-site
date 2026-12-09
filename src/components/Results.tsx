"use client";
// Resultados finais da bancada: contadores no estilo de "Em números" e os tempos por esteira.
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";
import { resultados } from "@/lib/content";

const fmt = (n: number, casas: number) => n.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });
const ESCALA_S = 12.5; // prazo de supervisão do marco M2: referência visual das barras

export default function Results() {
  const raiz = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-contador]").forEach((el) => {
          const alvo = Number(el.dataset.valor);
          const casas = Number(el.dataset.casas);
          const obj = { n: 0 };
          gsap.to(obj, {
            n: alvo,
            duration: 1.6,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 85%", once: true },
            onUpdate: () => { el.textContent = fmt(obj.n, casas); },
          });
        });
        gsap.from("[data-barra]", {
          scaleX: 0,
          stagger: 0.12,
          duration: 1.2,
          ease: "power3.out",
          scrollTrigger: { trigger: "[data-tempos]", start: "top 80%" },
        });
      });
    },
    { scope: raiz },
  );

  return (
    <section id="resultados" ref={raiz} className="relative z-10 px-4 py-32 sm:px-8" aria-labelledby="resultados-titulo">
      <div className="mx-auto max-w-7xl">
        <p className="mb-6 font-mono text-xs tracking-[0.3em] text-violet-hi uppercase">{"// Resultados"}</p>
        <div className="mb-16 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <h2 id="resultados-titulo" className="font-display text-[clamp(3rem,8vw,7.5rem)] leading-[0.88] font-bold tracking-[-0.04em] uppercase">
            Na <span className="text-violet-hi">bancada</span>
          </h2>
          <p className="max-w-sm text-mute">
            Projeto concluído e apresentado à banca em {resultados.banca}. {resultados.integracao}
          </p>
        </div>

        <ul className="grid grid-cols-1 gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {resultados.cartoes.map((c) => {
            const casas = Number.isInteger(c.valor) ? 0 : 1;
            return (
              <li key={c.rotulo} className="bg-ink-2 p-8 sm:p-10">
                <p className="font-display text-[clamp(3.5rem,7vw,6rem)] leading-none font-bold tracking-[-0.05em] text-paper tabular-nums">
                  <span data-contador data-valor={c.valor} data-casas={casas}>
                    {fmt(c.valor, casas)}
                  </span>
                  <span className="text-violet-hi">{c.sufixo}</span>
                </p>
                <p className="mt-4 font-display text-lg font-semibold tracking-wide uppercase">{c.rotulo}</p>
                <p className="mt-1 text-sm text-mute">{c.detalhe}</p>
              </li>
            );
          })}
        </ul>

        <div data-tempos className="mt-16 rounded-3xl border border-line bg-ink-2 p-8 sm:p-10">
          <p className="font-display text-lg font-semibold tracking-wide uppercase">Tempo do pedido até a roda</p>
          <p className="mt-1 text-sm text-mute">Média ± desvio padrão de 10 ciclos por esteira, na validação final. A escala vai até o prazo de supervisão de 12,5 s.</p>
          <ul className="mt-8 space-y-5">
            {resultados.tempos.map((t) => (
              <li key={t.esteira} className="grid grid-cols-[2.5rem_1fr] items-center gap-4 sm:grid-cols-[2.5rem_1fr_9rem]">
                <span className="font-display text-2xl font-bold">{t.esteira}</span>
                <div className="h-3 overflow-hidden rounded-full bg-line" aria-hidden="true">
                  <div data-barra className="h-full origin-left rounded-full bg-gradient-to-r from-violet via-violet-hi to-orchid" style={{ width: `${(t.media / ESCALA_S) * 100}%` }} />
                </div>
                <span className="col-start-2 font-mono text-sm text-paper tabular-nums sm:col-start-auto sm:text-right">
                  {fmt(t.media, 2)} ± {fmt(t.desvio, 2)} s
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
