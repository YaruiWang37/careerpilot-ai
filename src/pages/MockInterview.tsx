import { useEffect, useRef, useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Lightbulb,
  LogOut,
  MessageSquare,
  Microscope,
  Play,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Timer,
  Trophy,
  Users,
  XCircle,
  Zap,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card, SectionHeading } from '../components/ui/Card'
import { PageHeader } from '../components/ui/PageHeader'
import { ProgressBar } from '../components/ui/ProgressBar'
import { ScoreRing } from '../components/ui/ScoreRing'
import {
  INTERVIEW_MODES,
  INTERVIEW_SCRIPTS,
} from '../data/interview'
import { evaluateAnswer, interviewerReaction } from '../lib/interview'
import { cx, sleep, uid } from '../lib/utils'
import type {
  AnswerEvaluation,
  ChatMessage,
  InterviewMode,
  InterviewQuestion,
} from '../types'

const MODE_ICONS = {
  hr: Users,
  business: Zap,
  project: Microscope,
} as const

const MODE_STYLES = {
  hr: {
    tile: 'bg-accent-50 text-accent-600 border-accent-100',
    selected: 'border-accent-300 ring-2 ring-accent-100',
    tone: 'blue' as const,
  },
  business: {
    tile: 'bg-orange-50 text-orange-600 border-orange-100',
    selected: 'border-orange-300 ring-2 ring-orange-100',
    tone: 'orange' as const,
  },
  project: {
    tile: 'bg-violet-50 text-violet-600 border-violet-100',
    selected: 'border-violet-300 ring-2 ring-violet-100',
    tone: 'violet' as const,
  },
}

function formatTime(seconds: number) {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

function FeedbackCard({
  evaluation,
  question,
}: {
  evaluation: AnswerEvaluation
  question: InterviewQuestion
}) {
  const [open, setOpen] = useState(false)
  const tone =
    evaluation.score >= 82 ? 'green' : evaluation.score >= 68 ? 'blue' : 'amber'

  return (
    <div className="ml-0 overflow-hidden rounded-2xl border border-line bg-white shadow-card md:ml-10">
      <div className="flex flex-wrap items-center gap-2 border-b border-line bg-gradient-to-r from-amber-50/70 to-white px-4 py-2.5">
        <Sparkles size={13} className="text-amber-500" />
        <span className="text-[11px] font-semibold text-ink">回答诊断</span>
        <span className="text-[9px] text-slate-400">基于本段回答文本 · 非录用概率</span>
        <div className="ml-auto flex items-center gap-2">
          <span className="text-[9px] text-slate-400">本回答得分</span>
          <span
            className={cx(
              'rounded-md px-1.5 py-0.5 text-[11px] font-semibold',
              tone === 'green'
                ? 'bg-emerald-50 text-emerald-700'
                : tone === 'blue'
                  ? 'bg-accent-50 text-accent-700'
                  : 'bg-amber-50 text-amber-700',
            )}
          >
            {evaluation.score}
          </span>
        </div>
      </div>
      <div className="px-4 py-3">
        <div className="grid gap-1.5 sm:grid-cols-2">
          {evaluation.checks.map((check) => (
            <div key={check.label} className="flex items-start gap-1.5">
              {check.pass ? (
                <CheckCircle2 size={13} className="mt-0.5 shrink-0 text-emerald-500" />
              ) : (
                <XCircle size={13} className="mt-0.5 shrink-0 text-red-400" />
              )}
              <div>
                <p className={cx('text-[10px] font-medium', check.pass ? 'text-slate-600' : 'text-slate-500')}>
                  {check.label}
                </p>
                {!check.pass && <p className="mt-0.5 text-[9px] leading-4 text-slate-400">{check.hint}</p>}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-2.5 space-y-1">
          {evaluation.issues.map((issue) => (
            <p key={issue} className="flex items-start gap-1.5 text-[9.5px] leading-4 text-slate-500">
              <AlertTriangle size={10} className="mt-0.5 shrink-0 text-amber-500" />
              {issue}
            </p>
          ))}
        </div>
        <p className="mt-2 rounded-lg bg-slate-50 px-2.5 py-2 text-[9.5px] leading-4 text-slate-500">
          {evaluation.summary}
        </p>
        <button
          onClick={() => setOpen((current) => !current)}
          className="mt-2 flex items-center gap-1 text-[9.5px] font-medium text-accent-600 transition-colors hover:text-accent-700"
        >
          <BookOpen size={11} />
          {open ? '收起高分重构示范' : '查看高分重构示范'}
          <ChevronDown size={11} className={cx('transition-transform', open && 'rotate-180')} />
        </button>
        {open && (
          <div className="mt-2 animate-fade-in rounded-lg border border-accent-100 bg-accent-50/40 p-3">
            <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-accent-600">
              高分重构示范 · {question.focus}
            </p>
            <p className="mt-1.5 text-[10px] leading-5 text-slate-600">{question.modelAnswer}</p>
            <div className="mt-2 space-y-1">
              {question.coach.map((coach) => (
                <p key={coach} className="flex items-start gap-1 text-[9px] leading-4 text-slate-500">
                  <Lightbulb size={9} className="mt-0.5 shrink-0 text-amber-500" />
                  {coach}
                </p>
              ))}
            </div>
            <p className="mt-2 text-[8.5px] text-slate-400">
              示范中的数字仅引用简历可验证事实；新增数据请替换为你自己的真实结果。
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

function InterviewSummary({
  evaluations,
  modeTitle,
  onRestart,
  onAdvisor,
  onExit,
}: {
  evaluations: AnswerEvaluation[]
  modeTitle: string
  onRestart: () => void
  onAdvisor: () => void
  onExit: () => void
}) {
  const count = Math.max(1, evaluations.length)
  const average = Math.round(evaluations.reduce((sum, item) => sum + item.score, 0) / count)
  const structureRate = Math.round(
    (evaluations.filter((item) => item.checks[0].pass).length / count) * 100,
  )
  const evidenceRate = Math.round(
    (evaluations.filter((item) => item.checks[1].pass).length / count) * 100,
  )
  const ownershipRate = Math.round(
    (evaluations.filter((item) => item.checks[2].pass).length / count) * 100,
  )
  const issues = Array.from(new Set(evaluations.flatMap((item) => item.issues))).slice(0, 2)

  return (
    <div className="animate-fade-up rounded-2xl border border-line bg-white p-4 shadow-pop md:p-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
          <Trophy size={16} />
        </span>
        <div>
          <h3 className="text-[13px] font-semibold text-ink">本场面试复盘报告</h3>
          <p className="text-[9.5px] text-slate-400">{modeTitle} · 共诊断 {evaluations.length} 段回答</p>
        </div>
        <Badge tone="green" className="ml-auto">已归档</Badge>
      </div>
      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <ScoreRing
            value={average}
            size={76}
            strokeWidth={6}
            color={average >= 78 ? '#059669' : average >= 65 ? '#2563EB' : '#D97706'}
          />
          <div>
            <p className="text-[9px] uppercase tracking-wide text-slate-400">平均回答质量</p>
            <p className="text-xl font-semibold text-ink">{average} / 100</p>
            <p className="mt-0.5 text-[9px] text-slate-400">
              {average >= 78 ? '具备进入业务面的骨架' : '需要补证据与结构后二刷'}
            </p>
          </div>
        </div>
        <div className="grid flex-1 grid-cols-3 gap-2">
          {[
            { label: '结构合规', value: structureRate, tone: 'blue' as const },
            { label: '证据边界', value: evidenceRate, tone: 'amber' as const },
            { label: '贡献清晰', value: ownershipRate, tone: 'green' as const },
          ].map((metric) => (
            <div key={metric.label} className="rounded-lg border border-line bg-slate-50/60 p-2">
              <p className="text-[8.5px] text-slate-400">{metric.label}</p>
              <p className="mt-0.5 text-sm font-semibold text-ink">{metric.value}%</p>
              <ProgressBar value={metric.value} tone={metric.tone} className="mt-1 h-1" />
            </div>
          ))}
        </div>
      </div>
      <div className="mt-3 rounded-lg bg-slate-50 p-3">
        <p className="mb-1 flex items-center gap-1 text-[9.5px] font-semibold text-slate-600">
          <AlertTriangle size={10} className="text-amber-500" />
          下一场优先修复
        </p>
        {issues.length > 0 ? (
          issues.map((issue) => (
            <p key={issue} className="mt-1 text-[9px] leading-4 text-slate-500">
              · {issue}
            </p>
          ))
        ) : (
          <p className="text-[9px] leading-4 text-slate-500">
            各维度均已达标，建议提高追问强度，补充数字口径与竞品认知。
          </p>
        )}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" variant="primary" icon={<RotateCcw size={12} />} onClick={onRestart}>
          再来一场
        </Button>
        <Button size="sm" variant="secondary" icon={<ArrowRight size={12} />} onClick={onAdvisor}>
          查看求职锦囊
        </Button>
        <Button size="sm" variant="ghost" icon={<LogOut size={12} />} onClick={onExit}>
          返回模式选择
        </Button>
      </div>
      <p className="mt-2 flex items-center gap-1 text-[8.5px] text-slate-400">
        <ShieldCheck size={10} />
        诊断来自内置规则，不预测录用概率；请结合真实面试反馈使用。
      </p>
    </div>
  )
}

export function MockInterview() {
  const { interviewsDone, incrementInterviews, notify, navigate } = useApp()
  const [selectedMode, setSelectedMode] = useState<InterviewMode>('hr')
  const [phase, setPhase] = useState<'setup' | 'session'>('setup')
  const [starting, setStarting] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [evaluations, setEvaluations] = useState<AnswerEvaluation[]>([])
  const [input, setInput] = useState('')
  const [pending, setPending] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [finished, setFinished] = useState(false)
  const completedRef = useRef(false)
  const endRef = useRef<HTMLDivElement | null>(null)

  const activeMode = INTERVIEW_MODES.find((item) => item.id === selectedMode) ?? INTERVIEW_MODES[0]
  const questions = INTERVIEW_SCRIPTS[selectedMode]
  const answered = evaluations.length

  useEffect(() => {
    if (phase !== 'session' || finished) return
    const timer = window.setInterval(() => setSeconds((current) => current + 1), 1000)
    return () => window.clearInterval(timer)
  }, [phase, finished])

  useEffect(() => {
    if (phase !== 'session') return
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, pending, finished, phase])

  const startInterview = async () => {
    setStarting(true)
    await sleep(900)
    setMessages([
      { id: uid('msg'), role: 'ai', text: activeMode.intro },
      {
        id: uid('msg'),
        role: 'ai',
        text: questions[0].text,
        focus: `第 1 问 · ${questions[0].focus}`,
      },
    ])
    setCurrentIndex(0)
    setEvaluations([])
    setInput('')
    setSeconds(0)
    setFinished(false)
    completedRef.current = false
    setPhase('session')
    setStarting(false)
    notify(`${activeMode.title}已开始，面试官：${activeMode.interviewer.name}`, 'blue')
  }

  const finishSession = () => {
    if (evaluations.length === 0) {
      notify('至少回答 1 题，才能生成有价值的复盘报告', 'amber')
      return
    }
    setFinished(true)
    if (!completedRef.current) {
      completedRef.current = true
      incrementInterviews()
      notify('本场模拟面试已归档，面试场次 +1', 'green')
    }
  }

  const sendAnswer = async () => {
    const answer = input.trim()
    if (!answer) {
      notify('先写下你的回答，再发送给面试官', 'amber')
      return
    }
    if (pending || finished) return
    const question = questions[currentIndex]
    const evaluation = evaluateAnswer(question, answer)
    setInput('')
    setMessages((current) => [...current, { id: uid('msg'), role: 'user', text: answer }])
    setPending(true)
    await sleep(1200)

    const isLast = currentIndex === questions.length - 1
    const nextMessages: ChatMessage[] = [
      {
        id: uid('msg'),
        role: 'feedback',
        evaluation,
        questionIndex: currentIndex,
      },
    ]
    if (isLast) {
      nextMessages.push({
        id: uid('msg'),
        role: 'ai',
        text:
          evaluation.score >= 78
            ? '今天先到这里。你的回答框架是完整的，但数字口径还要再压实。建议把刚才的内容整理成 STAR 故事库，下次我会直接追问数据来源。'
            : '今天先到这里。你的方向没问题，但证据密度还不够，压力面会被追穿。建议按刚才的示范重写一遍，再约一场。',
        final: true,
      })
    } else {
      const nextQuestion = questions[currentIndex + 1]
      nextMessages.push({
        id: uid('msg'),
        role: 'ai',
        text: interviewerReaction(evaluation, nextQuestion),
        focus: `第 ${currentIndex + 2} 问 · ${nextQuestion.focus}`,
      })
    }

    setMessages((current) => [...current, ...nextMessages])
    setEvaluations((current) => [...current, evaluation])
    setCurrentIndex((current) => (isLast ? current : current + 1))
    setPending(false)

    if (isLast) {
      setFinished(true)
      if (!completedRef.current) {
        completedRef.current = true
        incrementInterviews()
        notify('本场模拟面试已归档，面试场次 +1', 'green')
      }
    }
  }

  const resetToSetup = () => {
    setPhase('setup')
    setMessages([])
    setEvaluations([])
    setInput('')
    setCurrentIndex(0)
    setSeconds(0)
    setFinished(false)
    completedRef.current = false
    notify('已退出本场模拟，未完成的场次不计入统计', 'slate')
  }

  if (phase === 'setup') {
    return (
      <div>
        <PageHeader
          eyebrow={
            <>
              <MessageSquare size={12} />
              内置对话引擎 · 无需 API Key
            </>
          }
          title="AI 模拟面试官"
          description="选一种面试强度开始。面试官会根据简历里的黄色 / 橙色审计项主动追问，回答后立即生成诊断与高分示范。"
          actions={
            <>
              <Badge tone="slate">已完成 {interviewsDone} 场</Badge>
              <Badge tone="green" dot>
                评估规则已加载
              </Badge>
            </>
          }
        />

        <div className="grid gap-5 xl:grid-cols-12">
          <div className="space-y-3 xl:col-span-8">
            {INTERVIEW_MODES.map((mode) => {
              const Icon = MODE_ICONS[mode.id]
              const styles = MODE_STYLES[mode.id]
              const active = selectedMode === mode.id
              return (
                <button
                  key={mode.id}
                  onClick={() => setSelectedMode(mode.id)}
                  className={cx(
                    'group w-full rounded-2xl border bg-white p-4 text-left shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift sm:p-5',
                    active ? styles.selected : 'border-line hover:border-slate-300',
                  )}
                >
                  <div className="flex flex-wrap items-start gap-3">
                    <span className={cx('flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border', styles.tile)}>
                      <Icon size={20} strokeWidth={1.9} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-sm font-semibold text-ink">{mode.title}</h2>
                        <Badge tone={styles.tone}>{mode.difficulty}</Badge>
                        {active && <Badge tone="green">已选择</Badge>}
                      </div>
                      <p className="mt-0.5 text-[10.5px] font-medium text-slate-500">{mode.tagline}</p>
                      <p className="mt-1.5 max-w-2xl text-[11px] leading-5 text-slate-400">{mode.description}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {mode.weaknesses.map((weakness) => (
                          <span
                            key={weakness}
                            className="rounded-md border border-line bg-slate-50 px-1.5 py-0.5 text-[9px] text-slate-500"
                          >
                            {weakness}
                          </span>
                        ))}
                      </div>
                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[9.5px] text-slate-400">
                        <span className="flex items-center gap-1">
                          <Timer size={11} /> {mode.duration}
                        </span>
                        <span>面试官：{mode.interviewer.name} · {mode.interviewer.role}</span>
                      </div>
                    </div>
                    <div
                      className={cx(
                        'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors',
                        active ? 'border-accent-600 bg-accent-600 text-white' : 'border-slate-300 bg-white',
                      )}
                    >
                      {active && <CheckCircle2 size={13} />}
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 border-t border-line pt-3">
                    {mode.sampleQuestions.slice(0, 2).map((question) => (
                      <span key={question} className="text-[9.5px] text-slate-400">
                        「{question}」
                      </span>
                    ))}
                  </div>
                </button>
              )
            })}
            <div className="flex items-start gap-2 rounded-xl border border-line bg-white/60 px-3.5 py-3 text-[9.5px] leading-5 text-slate-400">
              <ShieldCheck size={13} className="mt-0.5 shrink-0 text-emerald-500" />
              所有追问均基于模拟简历的审计项生成；诊断只评价表达与证据，不预测录用概率，也不建议编造任何数字。
            </div>
          </div>

          <div className="xl:col-span-4">
            <Card className="p-5 xl:sticky xl:top-20">
              <SectionHeading
                icon={<Sparkles size={16} />}
                title="本场设置"
                description="面试官会按剧本追问，你随时可以结束"
              />
              <div className="mt-4 flex items-center gap-3 rounded-xl border border-line bg-slate-50/60 p-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-slate-700 to-ink text-sm font-semibold text-white">
                  {activeMode.interviewer.initials}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[12px] font-semibold text-ink">{activeMode.interviewer.name}</p>
                  <p className="text-[9.5px] text-slate-400">{activeMode.interviewer.role}</p>
                </div>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              </div>

              <div className="mt-4">
                <p className="mb-1.5 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                  将重点追问
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {activeMode.weaknesses.map((weakness) => (
                    <span
                      key={weakness}
                      className="rounded-md border border-amber-100 bg-amber-50 px-1.5 py-1 text-[9.5px] text-amber-700"
                    >
                      {weakness}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <div className="rounded-lg border border-line bg-white p-2.5">
                  <p className="text-[9px] text-slate-400">题量</p>
                  <p className="text-sm font-semibold text-ink">5 题</p>
                </div>
                <div className="rounded-lg border border-line bg-white p-2.5">
                  <p className="text-[9px] text-slate-400">预计时长</p>
                  <p className="text-sm font-semibold text-ink">{activeMode.duration.split(' · ')[0].replace('约 ', '')}</p>
                </div>
              </div>

              <Button
                variant="primary"
                size="lg"
                className="mt-4 w-full"
                loading={starting}
                icon={<Play size={15} />}
                onClick={startInterview}
              >
                {starting ? '面试官准备中…' : '开始模拟面试'}
              </Button>
              <p className="mt-2 text-center text-[9px] text-slate-400">
                内置演示对话 · 约 5 题 · 无需外部 API
              </p>
              <div className="mt-4 space-y-1.5 border-t border-line pt-3 text-[9.5px] leading-4 text-slate-400">
                <p className="flex items-center gap-1.5">
                  <CheckCircle2 size={11} className="text-emerald-500" />
                  回答后实时生成诊断与重构示范
                </p>
                <p className="flex items-center gap-1.5">
                  <CheckCircle2 size={11} className="text-emerald-500" />
                  不透露预设答案，避免背模板
                </p>
                <p className="flex items-center gap-1.5">
                  <CheckCircle2 size={11} className="text-emerald-500" />
                  完成后自动归档并计入面试场次
                </p>
              </div>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div>
      <PageHeader
        eyebrow={
          <>
            <Timer size={12} />
            {activeMode.title} · 模拟进行中
          </>
        }
        title={`正在面试 · ${activeMode.interviewer.name}`}
        description={`${activeMode.interviewer.role} · ${activeMode.tagline}。作答后立即获得证据诊断，不预测录用概率。`}
        actions={
          <>
            <Badge tone="slate">
              <Timer size={11} className="mr-0.5" />
              {formatTime(seconds)}
            </Badge>
            {!finished ? (
              <Button variant="secondary" size="sm" icon={<LogOut size={13} />} onClick={finishSession}>
                结束面试
              </Button>
            ) : (
              <Button variant="primary" size="sm" icon={<RotateCcw size={13} />} onClick={startInterview} loading={starting}>
                再来一场
              </Button>
            )}
            <Button variant="ghost" size="sm" onClick={resetToSetup}>
              退出本场
            </Button>
          </>
        }
      />

      <div className="grid gap-5 xl:grid-cols-[286px_1fr]">
        <Card className="hidden p-4 xl:flex xl:flex-col">
          <div className="flex items-center gap-2">
            <Badge tone={finished ? 'green' : 'blue'} dot>
              {finished ? '已结束' : '面试进行中'}
            </Badge>
            <span className="ml-auto text-[10px] font-medium text-slate-400">{formatTime(seconds)}</span>
          </div>
          <div className="mt-4 flex items-center gap-3 rounded-xl border border-line bg-slate-50/60 p-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-slate-700 to-ink text-sm font-semibold text-white">
              {activeMode.interviewer.initials}
            </div>
            <div className="min-w-0">
              <p className="text-[12px] font-semibold text-ink">{activeMode.interviewer.name}</p>
              <p className="text-[9.5px] text-slate-400">{activeMode.interviewer.role}</p>
            </div>
          </div>
          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between text-[10px]">
              <span className="text-slate-500">面试进度</span>
              <span className="font-semibold text-ink">
                {answered}/{questions.length} 已答
              </span>
            </div>
            <ProgressBar value={(answered / questions.length) * 100} tone={finished ? 'green' : 'blue'} />
            <p className="mt-1.5 text-[9px] text-slate-400">
              {finished
                ? '本场已生成复盘报告，可在右侧查看。'
                : `当前是第 ${Math.min(currentIndex + 1, questions.length)} 题，面试官会继续追问。`}
            </p>
          </div>
          <div className="mt-4 border-t border-line pt-3">
            <p className="mb-1.5 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              本场追问重点
            </p>
            <div className="flex flex-wrap gap-1.5">
              {activeMode.weaknesses.map((weakness) => (
                <span
                  key={weakness}
                  className="rounded-md border border-amber-100 bg-amber-50 px-1.5 py-1 text-[9px] text-amber-700"
                >
                  {weakness}
                </span>
              ))}
            </div>
          </div>
          <div className="mt-4 rounded-xl bg-slate-50 p-3">
            <p className="mb-1.5 flex items-center gap-1 text-[9.5px] font-semibold text-slate-600">
              <ShieldCheck size={11} className="text-emerald-500" />
              本场规则
            </p>
            {['不会透露预设答案，防止背模板', '回答按文本实时诊断，不看人设', '无数据请坦诚说明，编造会被标记'].map((rule) => (
              <p key={rule} className="mt-1 flex items-start gap-1 text-[9px] leading-4 text-slate-400">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-slate-300" />
                {rule}
              </p>
            ))}
          </div>
          <div className="mt-auto pt-4">
            <Button
              variant="secondary"
              size="sm"
              className="w-full"
              icon={<LogOut size={12} />}
              onClick={finished ? resetToSetup : finishSession}
            >
              {finished ? '返回模式选择' : '结束并查看复盘'}
            </Button>
          </div>
        </Card>

        <Card className="flex h-[calc(100dvh-185px)] min-h-[560px] flex-col overflow-hidden">
          <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-line px-4 py-3 sm:px-5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-slate-700 to-ink text-[11px] font-semibold text-white">
              {activeMode.interviewer.initials}
            </div>
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-[11.5px] font-semibold text-ink">
                {activeMode.interviewer.name}
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              </p>
              <p className="text-[9px] text-slate-400">{activeMode.interviewer.role} · AI 面试官</p>
            </div>
            <div className="ml-auto flex items-center gap-2 text-[9.5px] text-slate-400">
              <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-medium text-slate-500">
                第 {Math.min(currentIndex + 1, questions.length)} / {questions.length} 题
              </span>
              <span className="hidden items-center gap-1 sm:flex">
                <Timer size={11} />
                {formatTime(seconds)}
              </span>
            </div>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto bg-slate-50/40 p-4 scrollbar-thin sm:p-5">
            {messages.map((message) => {
              if (message.role === 'feedback' && message.evaluation && message.questionIndex !== undefined) {
                return (
                  <FeedbackCard
                    key={message.id}
                    evaluation={message.evaluation}
                    question={questions[message.questionIndex]}
                  />
                )
              }
              if (message.role === 'user') {
                return (
                  <div key={message.id} className="flex justify-end gap-2">
                    <div className="max-w-[85%] rounded-2xl rounded-tr-md bg-accent-600 px-3.5 py-2.5 text-[11px] leading-5 text-white shadow-sm sm:max-w-[75%]">
                      {message.text}
                    </div>
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent-500 to-violet-500 text-[9px] font-semibold text-white">
                      林
                    </div>
                  </div>
                )
              }
              return (
                <div key={message.id} className="flex gap-2">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line bg-white text-[9px] font-semibold text-slate-500">
                    {activeMode.interviewer.initials}
                  </div>
                  <div className="max-w-[88%] sm:max-w-[78%]">
                    {message.focus && (
                      <span className="mb-1 inline-flex rounded-md border border-line bg-white px-1.5 py-0.5 text-[8.5px] font-medium text-slate-400">
                        {message.focus}
                      </span>
                    )}
                    <div className="whitespace-pre-line rounded-2xl rounded-tl-md border border-line bg-white px-3.5 py-2.5 text-[11px] leading-5 text-slate-700 shadow-sm">
                      {message.text}
                    </div>
                  </div>
                </div>
              )
            })}

            {pending && (
              <div className="flex gap-2">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line bg-white text-[9px] font-semibold text-slate-500">
                  {activeMode.interviewer.initials}
                </div>
                <div className="flex items-center gap-1 rounded-2xl rounded-tl-md border border-line bg-white px-3.5 py-3 shadow-sm">
                  {[0, 1, 2].map((dot) => (
                    <span
                      key={dot}
                      className="h-1.5 w-1.5 animate-typing rounded-full bg-slate-400"
                      style={{ animationDelay: `${dot * 0.15}s` }}
                    />
                  ))}
                  <span className="ml-1 text-[9px] text-slate-400">面试官正在整理追问…</span>
                </div>
              </div>
            )}

            {finished && (
              <InterviewSummary
                evaluations={evaluations}
                modeTitle={activeMode.title}
                onRestart={startInterview}
                onAdvisor={() => navigate('advisor')}
                onExit={resetToSetup}
              />
            )}
            <div ref={endRef} />
          </div>

          {finished ? (
            <div className="shrink-0 border-t border-line bg-white px-4 py-3 sm:px-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 text-[10px] text-slate-400">
                  <CheckCircle2 size={12} className="text-emerald-500" />
                  本场已结束并归档，可继续复盘或切换模式。
                </p>
                <div className="flex gap-2">
                  <Button size="sm" variant="secondary" icon={<RotateCcw size={12} />} onClick={startInterview} loading={starting}>
                    再来一场
                  </Button>
                  <Button size="sm" variant="ghost" onClick={resetToSetup}>
                    切换模式
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="shrink-0 border-t border-line bg-white p-3 sm:p-4">
              <div className="flex items-end gap-2 rounded-xl border border-line bg-slate-50/60 p-1.5 transition-all focus-within:border-accent-300 focus-within:bg-white focus-within:ring-2 focus-within:ring-accent-100">
                <textarea
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' && !event.shiftKey) {
                      event.preventDefault()
                      void sendAnswer()
                    }
                  }}
                  rows={2}
                  disabled={pending}
                  placeholder="用 STAR 结构回答：情境 → 任务 → 我的动作 → 结果。没有数据就说明边界…"
                  className="max-h-32 min-h-[52px] flex-1 resize-none bg-transparent px-2 py-1.5 text-[11px] leading-5 text-slate-700 outline-none placeholder:text-slate-400 disabled:opacity-60"
                />
                <Button
                  variant="primary"
                  size="sm"
                  className="mb-0.5 h-8 shrink-0 px-3"
                  loading={pending}
                  disabled={!input.trim() || pending}
                  icon={!pending ? <Send size={13} /> : undefined}
                  onClick={() => void sendAnswer()}
                >
                  {pending ? '诊断中' : '发送'}
                </Button>
              </div>
              <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[9px] text-slate-400">
                <button
                  onClick={() => {
                    setInput(questions[currentIndex]?.sample ?? '')
                    notify('已填入一段示例回答，可直接发送或按你的真实经历修改', 'blue')
                  }}
                  className="flex items-center gap-1 font-medium text-slate-400 transition-colors hover:text-accent-600"
                >
                  <Sparkles size={10} />
                  填入示例回答
                </button>
                <span>Enter 发送 · Shift + Enter 换行 · 诊断仅作练习参考</span>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}