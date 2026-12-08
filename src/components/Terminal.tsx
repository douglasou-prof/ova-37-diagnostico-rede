import { useEffect, useRef } from 'react'
import { SquareTerminal } from 'lucide-react'
import type { LogBlock, Tone } from '../data/network'

const toneClass: Record<Tone, string> = {
  ok: 'text-emerald-300',
  bad: 'text-rose-300',
  warn: 'text-amber-300',
  muted: 'text-slate-400',
  head: 'text-sky-300 font-semibold',
}

export function Terminal({
  blocks,
  running,
  caseLabel,
}: {
  blocks: LogBlock[]
  running: boolean
  caseLabel: string
}) {
  const logRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const node = logRef.current
    if (node) node.scrollTop = node.scrollHeight
  }, [blocks, running])

  return (
    <div className="min-w-0 overflow-hidden rounded-xl border border-slate-700 bg-[#0b1220] shadow-soft">
      <div className="flex items-center gap-2 border-b border-slate-700/80 bg-slate-900/80 px-3 py-2">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
        </span>
        <p className="flex min-w-0 items-center gap-1.5 font-mono text-[11px] font-semibold text-slate-300">
          <SquareTerminal size={13} aria-hidden="true" className="shrink-0" />
          <span className="truncate">aluno@lab: ~ · {caseLabel}</span>
        </p>
        <span className="ml-auto hidden shrink-0 rounded-full bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-slate-400 sm:inline">
          saída simulada
        </span>
      </div>

      <div
        ref={logRef}
        role="log"
        aria-live="polite"
        aria-label="Saída do terminal de diagnóstico"
        className="max-h-[300px] min-h-[200px] overflow-y-auto overflow-x-hidden px-3 py-3 font-mono text-[11.5px] leading-relaxed sm:max-h-[340px] sm:text-[12.5px]"
      >
        <p className="text-slate-400">
          Detetive da Rede · terminal de diagnóstico
          <br />
          Host PC-LAB · rede 192.168.0.0/24 · digite um teste na barra ao lado
        </p>
        <p className="mt-1 text-slate-500">------------------------------------------------------------</p>

        {blocks.length === 0 ? (
          <p className="mt-2 text-slate-500">Nenhum comando executado ainda. Comece pelo link físico.</p>
        ) : null}

        {blocks.map((block) => (
          <div key={block.id} className="mt-2 break-words">
            <p className="break-all text-slate-100">
              <span className="text-emerald-400">aluno@lab:~$ </span>
              {block.command}
            </p>
            {block.lines.length === 0 ? (
              <p className="animate-pulse text-amber-300">... aguardando resposta do equipamento</p>
            ) : (
              block.lines.map((line, index) => (
                <p key={`${block.id}-${index}`} className={`whitespace-pre-wrap ${line.tone ? toneClass[line.tone] : 'text-slate-200'}`}>
                  {line.text === '' ? '\u00a0' : line.text}
                </p>
              ))
            )}
          </div>
        ))}

        <p className="mt-2 text-slate-100">
          <span className="text-emerald-400">aluno@lab:~$ </span>
          <span
            aria-hidden="true"
            className={`inline-block h-3.5 w-2 translate-y-0.5 bg-emerald-300 ${running ? 'animate-pulse' : 'animate-blink'}`}
          />
        </p>
      </div>
    </div>
  )
}
