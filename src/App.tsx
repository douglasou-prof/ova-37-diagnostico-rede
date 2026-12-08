import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  ArrowRight,
  Cable,
  CircleCheck,
  CircleDot,
  EyeOff,
  Gauge,
  Globe,
  Layers,
  Lightbulb,
  ListChecks,
  MonitorCheck,
  Network,
  RefreshCw,
  Router,
  ScanSearch,
  Search,
  Stethoscope,
  Terminal as TerminalIcon,
  Trophy,
  TriangleAlert,
  User,
} from 'lucide-react'
import { Layout } from './components/Layout'
import { Terminal } from './components/Terminal'
import {
  Card,
  Feedback,
  Hint,
  PrimaryButton,
  Progress,
  RestartButton,
  ScorePill,
  SectionTitle,
  StatBox,
} from './components/ui'
import {
  CAUSES,
  CAUSE_BY_ID,
  DIAG_IDS,
  LAYERS,
  QUIZ,
  READING_GUIDE,
  SCENARIOS,
  TESTS,
  TEST_BY_ID,
  type CauseId,
  type LayerId,
  type LogBlock,
  type ProofId,
  type Scenario,
  type TestId,
} from './data/network'
import { ovaConfig } from './ova.config'

type CaseFeedback = 'none' | 'correct' | 'partial' | 'wrong'

type CaseState = {
  testsRun: TestId[]
  blocks: LogBlock[]
  running: boolean
  cause: CauseId | null
  proof: ProofId | null
  feedback: CaseFeedback
  solved: boolean
}

const emptyCase = (): CaseState => ({
  testsRun: [],
  blocks: [],
  running: false,
  cause: null,
  proof: null,
  feedback: 'none',
  solved: false,
})

const initialCases = (): Record<string, CaseState> =>
  SCENARIOS.reduce((acc, scenario) => ({ ...acc, [scenario.id]: emptyCase() }), {} as Record<string, CaseState>)

const testIcon: Record<TestId, ReactNode> = {
  cabo: <Cable size={16} aria-hidden="true" />,
  ipconfig: <MonitorCheck size={16} aria-hidden="true" />,
  gateway: <Router size={16} aria-hidden="true" />,
  internet: <Globe size={16} aria-hidden="true" />,
  dns: <Search size={16} aria-hidden="true" />,
  renew: <RefreshCw size={16} aria-hidden="true" />,
}

const causeIcon: Record<CauseId, ReactNode> = {
  cabo: <Cable size={18} aria-hidden="true" />,
  ip: <Network size={18} aria-hidden="true" />,
  gateway: <Router size={18} aria-hidden="true" />,
  dns: <Search size={18} aria-hidden="true" />,
}

const layerIcon: Record<LayerId, ReactNode> = {
  fisica: <Cable size={16} aria-hidden="true" />,
  rede: <Network size={16} aria-hidden="true" />,
  aplicacao: <Globe size={16} aria-hidden="true" />,
}

const unnecessaryOf = (scenario: Scenario, state: CaseState) =>
  state.testsRun.filter((test) => test !== 'renew' && !scenario.needed.includes(test)).length

const orderFlags = (state: CaseState) => {
  const flags = new Set<TestId>()
  DIAG_IDS.forEach((test, index) => {
    if (!state.testsRun.includes(test)) return
    if (DIAG_IDS.slice(0, index).some((previous) => !state.testsRun.includes(previous))) flags.add(test)
  })
  return flags
}

export default function App() {
  const [cases, setCases] = useState<Record<string, CaseState>>(initialCases)
  const [current, setCurrent] = useState(0)
  const [quizAnswers, setQuizAnswers] = useState<(number | null)[]>([null, null, null])
  const [quizChecked, setQuizChecked] = useState(false)
  const timers = useRef<number[]>([])
  const blockId = useRef(0)

  const scenario = SCENARIOS[current]
  const state = cases[scenario.id]

  useEffect(() => {
    const running = timers.current
    return () => running.forEach((timer) => window.clearTimeout(timer))
  }, [])

  const patchCase = (id: string, patch: Partial<CaseState>) => {
    setCases((previous) => ({ ...previous, [id]: { ...previous[id], ...patch } }))
  }

  const runTest = (testId: TestId) => {
    if (state.running || state.testsRun.includes(testId)) return
    const id = ++blockId.current
    const target = scenario.id
    patchCase(target, {
      running: true,
      blocks: [...state.blocks, { id, command: TEST_BY_ID[testId].comando, lines: [] }],
    })
    const timer = window.setTimeout(() => {
      setCases((previous) => {
        const currentCase = previous[target]
        return {
          ...previous,
          [target]: {
            ...currentCase,
            running: false,
            testsRun: [...currentCase.testsRun, testId],
            blocks: currentCase.blocks.map((block) =>
              block.id === id ? { ...block, lines: scenario.outputs[testId] } : block,
            ),
          },
        }
      })
    }, 620)
    timers.current.push(timer)
  }

  const confirmDiagnosis = () => {
    if (state.solved || !state.cause || !state.proof || state.testsRun.length === 0) return
    if (state.cause === scenario.cause && state.proof === scenario.proof) {
      patchCase(scenario.id, { solved: true, feedback: 'correct' })
      return
    }
    if (state.cause === scenario.cause) {
      patchCase(scenario.id, { feedback: 'partial' })
      return
    }
    patchCase(scenario.id, { feedback: 'wrong' })
  }

  const restart = () => {
    timers.current.forEach((timer) => window.clearTimeout(timer))
    timers.current = []
    blockId.current = 0
    setCases(initialCases())
    setCurrent(0)
    setQuizAnswers([null, null, null])
    setQuizChecked(false)
  }

  const solvedCount = SCENARIOS.filter((item) => cases[item.id].solved).length
  const unnecessaryTotal = SCENARIOS.reduce((total, item) => total + unnecessaryOf(item, cases[item.id]), 0)
  const quizCorrect = QUIZ.reduce((total, item, index) => (quizAnswers[index] === item.correta ? total + 1 : total), 0)
  const quizAnswered = quizAnswers.every((answer) => answer !== null)
  const quizUnlocked = solvedCount >= 1
  const score = solvedCount * 5 + (quizChecked ? quizCorrect * 10 : 0)
  const flags = orderFlags(state)
  const currentUnnecessary = unnecessaryOf(scenario, state)
  const caseNumber = String(current + 1).padStart(2, '0')

  const escolherQuiz = (indice: number, opcao: number) => {
    if (quizChecked) return
    setQuizAnswers((previous) => previous.map((value, index) => (index === indice ? opcao : value)))
  }

  return (
    <Layout>
      <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <div>
          <span className="chip bg-brand-100 text-brand-700">Bloco C · Redes de Computadores</span>
          <h2 className="mt-2 text-2xl font-black text-slate-900 sm:text-3xl">{ovaConfig.tituloCurto}</h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">{ovaConfig.subtitulo}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ScorePill score={score} total={50} />
          <span className="chip bg-slate-100 text-slate-700">
            <ListChecks size={13} aria-hidden="true" /> {solvedCount}/{SCENARIOS.length} casos
          </span>
          <RestartButton onClick={restart} />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <div className="min-w-0 space-y-4">
          <Card>
            <SectionTitle
              icon={<ScanSearch size={18} />}
              title="Chamados abertos"
              hint="Quatro casos de conectividade — escolha um e investigue"
            />
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {SCENARIOS.map((item, index) => {
                const itemState = cases[item.id]
                const active = index === current
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-testid={`case-tab-${item.id}`}
                    onClick={() => setCurrent(index)}
                    aria-pressed={active}
                    aria-label={`Abrir caso ${index + 1}: ${item.titulo}`}
                    className={`min-w-0 rounded-xl border px-2.5 py-2 text-left transition ${
                      active
                        ? 'border-brand-500 bg-brand-600 text-white shadow-lift'
                        : itemState.solved
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:border-emerald-300'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-brand-300 hover:bg-brand-50'
                    }`}
                  >
                    <span
                      className={`flex items-center gap-1 font-mono text-[10px] font-bold uppercase ${
                        active ? 'text-brand-100' : 'text-slate-400'
                      }`}
                    >
                      Caso {String(index + 1).padStart(2, '0')}
                      {itemState.solved ? (
                        <CircleCheck size={12} className={active ? 'text-emerald-200' : 'text-emerald-600'} aria-hidden="true" />
                      ) : null}
                    </span>
                    <span className="mt-0.5 block break-words text-xs font-extrabold leading-tight">{item.titulo}</span>
                  </button>
                )
              })}
            </div>
          </Card>

          <Card>
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-brand-100 text-brand-700">
                <User size={18} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-extrabold uppercase tracking-wide text-brand-600">
                  Relato do usuário · Caso {caseNumber}
                </p>
                <p className="mt-1 break-words text-base font-extrabold leading-snug text-slate-900">
                  “{scenario.relato}”
                </p>
                <p className="mt-1 text-xs text-slate-500">{scenario.contexto}</p>
                <p className="chip mt-2 bg-slate-900 text-slate-100">
                  <EyeOff size={12} aria-hidden="true" /> estado oculto — descubra com os testes
                </p>
              </div>
            </div>
          </Card>

          <Card>
            <SectionTitle
              icon={<TerminalIcon size={18} />}
              title="Barra de testes"
              hint="Comandos em qualquer ordem — cada saída corresponde a este caso"
            />
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {TESTS.map((test) => {
                const executed = state.testsRun.includes(test.id)
                const isCorrection = Boolean(test.correcao)
                return (
                  <button
                    key={test.id}
                    type="button"
                    data-testid={`test-${test.id}`}
                    onClick={() => runTest(test.id)}
                    disabled={executed || state.running}
                    aria-label={`Executar ${test.label}: ${test.comando}`}
                    aria-pressed={executed}
                    title={test.descricao}
                    className={`flex min-w-0 items-start gap-2 rounded-xl border px-2.5 py-2 text-left transition disabled:cursor-not-allowed ${
                      executed
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                        : isCorrection
                          ? 'border-dashed border-slate-300 bg-slate-50 text-slate-700 hover:border-amber-300 hover:bg-amber-50'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-brand-300 hover:bg-brand-50'
                    } disabled:opacity-100`}
                  >
                    <span className={`mt-0.5 shrink-0 ${executed ? 'text-emerald-600' : 'text-brand-600'}`}>
                      {executed ? <CircleCheck size={16} aria-hidden="true" /> : testIcon[test.id]}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[12px] font-extrabold leading-tight">{test.label}</span>
                      <span className="block break-words font-mono text-[10px] leading-tight text-slate-500">
                        {test.comando}
                      </span>
                      <span className="sr-only">{executed ? ' (já executado)' : ''}</span>
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="mt-3">
              <Terminal blocks={state.blocks} running={state.running} caseLabel={`caso ${caseNumber}`} />
            </div>

            <p className="mt-2 flex flex-wrap items-center gap-x-2 text-[11px] font-bold text-slate-500">
              <span>Testes executados: {state.testsRun.length}/6</span>
              <span aria-hidden="true">·</span>
              <span className={currentUnnecessary > 0 ? 'text-amber-700' : 'text-emerald-700'}>
                desnecessários: {currentUnnecessary}
              </span>
            </p>
          </Card>

          <Card>
            <SectionTitle
              icon={<Stethoscope size={18} />}
              title="Diagnóstico do caso"
              hint="Escolha a causa e o teste que comprova o diagnóstico"
            />

            <fieldset disabled={state.solved}>
              <legend className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500">
                1. Qual é a causa?
              </legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {CAUSES.map((cause) => {
                  const selected = state.cause === cause.id
                  const isAnswer = state.solved && cause.id === scenario.cause
                  const wrongPick = state.solved && selected && cause.id !== scenario.cause
                  const estilo = isAnswer
                    ? 'border-emerald-400 bg-emerald-50 text-emerald-900'
                    : wrongPick
                      ? 'border-rose-300 bg-rose-50 text-rose-900'
                      : selected
                        ? 'border-brand-400 bg-brand-50 text-brand-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-brand-300 hover:bg-brand-50'
                  return (
                    <button
                      key={cause.id}
                      type="button"
                      data-testid={`cause-${cause.id}`}
                      onClick={() => patchCase(scenario.id, { cause: cause.id, feedback: 'none' })}
                      aria-pressed={selected}
                      className={`flex min-w-0 items-start gap-2 rounded-xl border px-3 py-2 text-left transition ${estilo}`}
                    >
                      <span className="mt-0.5 shrink-0">{causeIcon[cause.id]}</span>
                      <span className="min-w-0">
                        <span className="block break-words text-[13px] font-extrabold leading-tight">{cause.nome}</span>
                        <span className="mt-0.5 block text-[11px] font-semibold opacity-75">{cause.resumo}</span>
                      </span>
                      {isAnswer ? <CircleCheck size={16} className="ml-auto shrink-0 text-emerald-600" aria-hidden="true" /> : null}
                      {wrongPick ? <TriangleAlert size={16} className="ml-auto shrink-0 text-rose-600" aria-hidden="true" /> : null}
                    </button>
                  )
                })}
              </div>
            </fieldset>

            <fieldset disabled={state.solved} className="mt-4">
              <legend className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500">
                2. Qual teste comprova?
              </legend>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {DIAG_IDS.map((testId) => {
                  const selected = state.proof === testId
                  const isAnswer = state.solved && scenario.proof === testId
                  const wrongPick = state.solved && selected && scenario.proof !== testId
                  const estilo = isAnswer
                    ? 'border-emerald-400 bg-emerald-50 text-emerald-800'
                    : wrongPick
                      ? 'border-rose-300 bg-rose-50 text-rose-800'
                      : selected
                        ? 'border-brand-500 bg-brand-600 text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:border-brand-300 hover:bg-brand-50'
                  return (
                    <button
                      key={testId}
                      type="button"
                      data-testid={`proof-${testId}`}
                      onClick={() => patchCase(scenario.id, { proof: testId, feedback: 'none' })}
                      aria-pressed={selected}
                      className={`max-w-full rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-semibold transition ${estilo}`}
                    >
                      {TEST_BY_ID[testId].label}
                    </button>
                  )
                })}
              </div>
            </fieldset>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <PrimaryButton
                type="button"
                data-testid="confirm-diagnosis"
                onClick={confirmDiagnosis}
                disabled={state.solved || !state.cause || !state.proof || state.testsRun.length === 0}
              >
                <Stethoscope size={16} aria-hidden="true" /> Confirmar diagnóstico
              </PrimaryButton>
              {state.solved ? (
                <span className="chip bg-emerald-100 text-emerald-800">
                  <CircleCheck size={13} aria-hidden="true" /> caso resolvido · +5 pontos
                </span>
              ) : (
                <span className="text-[11px] font-semibold text-slate-500">
                  {state.testsRun.length === 0
                    ? 'Execute ao menos um teste para liberar a confirmação.'
                    : 'Causa + teste que comprova valem 5 pontos.'}
                </span>
              )}
            </div>

            <div className="mt-3 space-y-2">
              {state.feedback === 'correct' ? (
                <Feedback status="correct" title="Diagnóstico correto! +5 pontos">
                  <p>{scenario.explicacao}</p>
                  <p className="mt-1.5">
                    <span className="font-extrabold">Como corrigir: </span>
                    {scenario.correcao}
                  </p>
                  <p className="mt-1.5 text-xs opacity-80">
                    Causa: {CAUSE_BY_ID[scenario.cause].nome} · teste que comprova: {TEST_BY_ID[scenario.proof].comando}
                  </p>
                </Feedback>
              ) : null}

              {state.feedback === 'partial' ? (
                <Feedback status="info" title="A causa está certa — falta o teste que comprova">
                  <p>
                    Você apontou {CAUSE_BY_ID[scenario.cause].nome.toLowerCase()}, e isso bate com o caso. Mas o teste{' '}
                    <span className="font-mono font-bold">{state.proof ? TEST_BY_ID[state.proof].comando : '—'}</span> não
                    é o que isola essa falha.
                  </p>
                  <p className="mt-1.5">
                    Pense em qual saída mostra diretamente o problema de{' '}
                    {LAYERS.find((layer) => layer.id === scenario.layer)?.nome.toLowerCase()}.
                  </p>
                </Feedback>
              ) : null}

              {state.feedback === 'wrong' ? (
                <Feedback status="wrong" title="Ainda não é essa causa">
                  <p>
                    A saída de{' '}
                    <span className="font-mono font-bold">{state.proof ? TEST_BY_ID[state.proof].comando : '—'}</span> não
                    aponta para {state.cause ? CAUSE_BY_ID[state.cause].nome.toLowerCase() : 'essa causa'}. Compare os
                    resultados com a tabela “Como ler os resultados” e tente outra causa.
                  </p>
                </Feedback>
              ) : null}

              {state.solved && current < SCENARIOS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrent(current + 1)}
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold text-brand-700 underline-offset-2 hover:underline"
                >
                  Próximo caso <ArrowRight size={14} aria-hidden="true" />
                </button>
              ) : null}

              {state.solved && current === SCENARIOS.length - 1 ? (
                <Feedback status="correct" title="Todos os casos foram investigados">
                  Feche o desafio respondendo ao quiz ao lado e confira sua pontuação final.
                </Feedback>
              ) : null}
            </div>
          </Card>
        </div>

        <div className="min-w-0 space-y-4">
          <Card>
            <SectionTitle
              icon={<Gauge size={18} />}
              title="Placar de eficiência"
              hint="Testes dispensáveis e ordem dos comandos"
            />
            <div className="grid grid-cols-2 gap-2">
              <StatBox label="Testes neste caso" value={`${state.testsRun.length}/6`} />
              <StatBox
                label="Desnecessários"
                value={currentUnnecessary}
                tone={currentUnnecessary > 0 ? 'warn' : 'good'}
              />
              <StatBox label="Casos resolvidos" value={`${solvedCount}/${SCENARIOS.length}`} />
              <StatBox label="Total dispensável" value={unnecessaryTotal} tone={unnecessaryTotal > 0 ? 'warn' : 'good'} />
            </div>
            <div className="mt-3">
              <Progress value={solvedCount} max={SCENARIOS.length} label="Casos resolvidos" />
            </div>

            <p className="mt-4 text-[11px] font-extrabold uppercase tracking-wide text-slate-500">Ordem sugerida</p>
            <ol className="mt-1.5 space-y-1">
              {DIAG_IDS.map((testId, index) => {
                const done = state.testsRun.includes(testId)
                const late = flags.has(testId)
                const dispensable = done && !scenario.needed.includes(testId)
                return (
                  <li key={testId} className="flex min-w-0 items-center gap-2 rounded-lg px-1.5 py-1 text-xs">
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-md bg-slate-100 font-mono text-[10px] font-bold text-slate-600">
                      {index + 1}
                    </span>
                    <span className={`min-w-0 flex-1 truncate font-mono text-[11px] ${done ? 'text-slate-800' : 'text-slate-500'}`}>
                      {TEST_BY_ID[testId].comando}
                    </span>
                    {dispensable ? (
                      <span className="chip shrink-0 bg-amber-100 px-1.5 py-0 text-[9px] text-amber-800">dispensável</span>
                    ) : null}
                    {!done ? (
                      <CircleDot size={13} className="shrink-0 text-slate-300" aria-label="pendente" />
                    ) : late ? (
                      <TriangleAlert size={13} className="shrink-0 text-amber-500" aria-label="fora de ordem" />
                    ) : (
                      <CircleCheck size={13} className="shrink-0 text-emerald-600" aria-label="feito na ordem" />
                    )}
                  </li>
                )
              })}
              <li className="flex min-w-0 items-center gap-2 rounded-lg px-1.5 py-1 text-xs">
                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-md bg-slate-100 font-mono text-[10px] font-bold text-slate-400">
                  +
                </span>
                <span className="min-w-0 flex-1 truncate font-mono text-[11px] text-slate-400">ipconfig /release + /renew</span>
                <span className="shrink-0 text-[9px] font-bold uppercase text-slate-400">correção</span>
              </li>
            </ol>
            <div className="mt-2">
              <Hint>
                <span className="break-words">
                  Comece sempre pelo mais barato: cabo/LEDs → ipconfig → ping no gateway → ping 8.8.8.8 → nslookup. Renovar
                  IP é correção, não conta como teste dispensável.
                </span>
              </Hint>
            </div>
          </Card>

          <Card>
            <SectionTitle
              icon={<Layers size={18} />}
              title="Mapa de camadas"
              hint={state.solved ? 'Falha localizada neste caso' : 'Onde está o problema? Descubra pelos testes'}
            />
            <div className="space-y-2">
              {LAYERS.map((layer) => {
                const active = state.solved && layer.id === scenario.layer
                const okLayer = state.solved && layer.id !== scenario.layer
                const count = layer.testes.filter((testId) => state.testsRun.includes(testId)).length
                const estilo = active
                  ? 'border-rose-300 bg-rose-50'
                  : okLayer
                    ? 'border-emerald-200 bg-emerald-50/70'
                    : 'border-slate-200 bg-white'
                return (
                  <div key={layer.id} className={`flex min-w-0 items-center gap-2.5 rounded-xl border px-3 py-2 ${estilo}`}>
                    <span
                      className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${
                        active ? 'bg-rose-100 text-rose-700' : okLayer ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {layerIcon[layer.id]}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-extrabold text-slate-900">{layer.nome}</p>
                      <p className="text-[11px] leading-snug text-slate-500">{layer.papel}</p>
                    </div>
                    {active ? (
                      <span className="chip shrink-0 animate-pop bg-rose-600 px-2 py-0.5 text-[10px] text-white">
                        <TriangleAlert size={11} aria-hidden="true" /> falha aqui
                      </span>
                    ) : okLayer ? (
                      <CircleCheck size={16} className="shrink-0 text-emerald-600" aria-label="camada sem falha" />
                    ) : (
                      <span className="chip shrink-0 bg-slate-100 px-2 py-0.5 text-[10px] text-slate-600">{count} testes</span>
                    )}
                  </div>
                )
              })}
            </div>
          </Card>

          <Card>
            <SectionTitle
              icon={<Lightbulb size={18} />}
              title="Como ler os resultados"
              hint="Regras rápidas para decidir a causa"
            />
            <ul className="space-y-1.5">
              {READING_GUIDE.map((rule) => (
                <li key={rule} className="flex items-start gap-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-[11px] font-semibold leading-snug text-slate-700">
                  <CircleDot size={13} className="mt-0.5 shrink-0 text-brand-500" aria-hidden="true" />
                  <span className="break-words">{rule}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <SectionTitle
              icon={<Trophy size={18} />}
              title="Quiz de fechamento"
              hint="Liberado ao resolver o primeiro caso"
            />
            {!quizUnlocked ? (
              <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-4 text-center text-xs font-semibold text-slate-500">
                Resolva o primeiro caso para liberar as três perguntas (10 pontos por acerto).
              </p>
            ) : (
              <div className="space-y-4">
                {QUIZ.map((item, index) => (
                  <fieldset key={item.pergunta}>
                    <legend className="text-sm font-extrabold leading-snug text-slate-800">
                      {index + 1}. {item.pergunta}
                    </legend>
                    <div className="mt-2 grid gap-1.5">
                      {item.opcoes.map((opcao, optionIndex) => {
                        const marcada = quizAnswers[index] === optionIndex
                        const certa = item.correta === optionIndex
                        const estilo = quizChecked
                          ? certa
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                            : marcada
                              ? 'border-rose-300 bg-rose-50 text-rose-800'
                              : 'border-slate-200 bg-white text-slate-500'
                          : marcada
                            ? 'border-brand-400 bg-brand-50 text-brand-800'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-brand-200 hover:bg-brand-50/60'
                        return (
                          <button
                            key={opcao}
                            type="button"
                            data-testid={`quiz-${index}-${optionIndex}`}
                            onClick={() => escolherQuiz(index, optionIndex)}
                            aria-pressed={marcada}
                            disabled={quizChecked}
                            className={`break-words rounded-lg border px-3 py-2 text-left text-xs font-bold transition disabled:cursor-default ${estilo}`}
                          >
                            {opcao}
                            {quizChecked && certa ? ' ✓' : quizChecked && marcada ? ' ✗' : ''}
                          </button>
                        )
                      })}
                    </div>
                    {quizChecked ? <p className="mt-1.5 text-[11px] leading-snug text-slate-500">{item.explicacao}</p> : null}
                  </fieldset>
                ))}

                {!quizChecked ? (
                  <PrimaryButton
                    type="button"
                    onClick={() => setQuizChecked(true)}
                    disabled={!quizAnswered}
                    className="w-full"
                  >
                    Conferir respostas
                  </PrimaryButton>
                ) : (
                  <Feedback
                    status={quizCorrect === QUIZ.length ? 'correct' : quizCorrect >= 2 ? 'info' : 'wrong'}
                    title={`${quizCorrect} de ${QUIZ.length} acertos · +${quizCorrect * 10} pontos`}
                  >
                    {quizCorrect === QUIZ.length
                      ? 'Excelente: você sabe separar falha física, de rede e de aplicação.'
                      : 'Revise o roteiro de diagnóstico e as saídas do terminal e tente novamente.'}
                  </Feedback>
                )}
              </div>
            )}
          </Card>
        </div>
      </div>
    </Layout>
  )
}
