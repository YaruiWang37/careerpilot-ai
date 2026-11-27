import { useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronRight,
  Download,
  Filter,
  Gauge,
  ListChecks,
  MessagesSquare,
  PieChart,
  Plus,
  RefreshCw,
  RotateCw,
  Route,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card, SectionHeading } from '../components/ui/Card'
import { DonutChart } from '../components/ui/DonutChart'
import { PageHeader } from '../components/ui/PageHeader'
import { ProgressBar } from '../components/ui/ProgressBar'
import { useCountUp } from '../hooks/useCountUp'
import { cx, daysUntil, greeting, sleep, todayLabel } from '../lib/utils'
import { JD_PROFILES, keywordsForProfile, matchRate } from '../data/jobs'
import { RESUME_SUMMARY } from '../data/resume'
import { CHANNELS, FUNNEL, INSIGHTS, STRATEGY_SPLITS } from '../data/roadmap'

const KPI_TONES = {
  blue: 'bg-accent-50 text-accent-600 ring-accent-100',
  violet: 'bg-violet-50 text-violet-600 ring-violet-100',
  amber: 'bg-amber-50 text-amber-600 ring-amber-100',
  green: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
} as const

interface KpiProps {
  label: string
  value: number
  unit: string
  note: string
  progress: number
  icon: typeof Gauge
  tone: keyof typeof KPI_TONES
  barTone: 'blue' | 'violet' | 'amber' | 'green'
  onClick: () => void
}

function KpiCard({ label, value, unit, note, progress, icon: Icon, tone, barTone, onClick }: KpiProps) {
  const animated = useCountUp(value)
  return (
    <button
      onClick={onClick}
      className="group relative overflow-hidden rounded-2xl border border-line bg-white p-4 text-left shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lift sm:p-5"
    >
      <div className="flex items-start justify-between">
        <span className={cx('flex h-9 w-9 items-center justify-center rounded-xl ring-1', KPI_TONES[tone])}>
          <Icon size={17} strokeWidth={1.9} />
        </span>
        <ArrowUpRight
          size={15}
          className="text-slate-300 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-slate-500"
        />
      </div>
      <p className="mt-4 text-[11.5px] font-medium text-slate-500">{label}</p>
      <div className="mt-0.5 flex items-baseline gap-1">
        <span className="text-[28px] font-semibold leading-9 tracking-tight text-ink">{animated}</span>
        <span className="text-xs font-medium text-slate-400">{unit}</span>
      </div>
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="truncate text-[10.5px] text-slate-400">{note}</span>
      </div>
      <ProgressBar value={progress} tone={barTone} className="mt-3" />
    </button>
  )
}

export function Dashboard() {
  const {
    jd,
    jdId,
    setJdId,
    navigate,
    roadmap,
    toggleTask,
    roadmapDone,
    roadmapTotal,
    interviewsDone,
    pendingIssues,
    notify,
  } = useApp()
  const [replanning, setReplanning] = useState(false)
  const [planUpdatedAt, setPlanUpdatedAt] = useState('11.27')
  const [insightIndex, setInsightIndex] = useState(0)
  const [generating, setGenerating] = useState(false)

  const keywords = keywordsForProfile(jd)
  const match = matchRate(keywords.hits, keywords.gaps)
  const daysLeft = daysUntil('2026-12-15')
  const remaining = roadmapTotal - roadmapDone
  const roadmapPct = Math.round((roadmapDone / roadmapTotal) * 100)
  const insight = INSIGHTS[insightIndex]

  const handleReplan = async () => {
    setReplanning(true)
    await sleep(1100)
    setReplanning(false)
    setPlanUpdatedAt('刚刚')
    notify(`已按当前进度重排路线图，${remaining} 项未完成行动已按优先级前置`, 'green')
  }

  const handleInsight = async () => {
    setGenerating(true)
    await sleep(900)
    setInsightIndex((current) => (current + 1) % INSIGHTS.length)
    setGenerating(false)
    notify('已生成新的 AI 求职洞察', 'blue')
  }

  return (
    <div>
      <PageHeader
        eyebrow={
          <>
            <CalendarDays size={12} />
            {todayLabel()} · 秋招补录进行中
          </>
        }
        title={`${greeting()}，知遥。`}
        description={`今天是沉淀证据的好时机。距 12.15 主要岗位截止${
          daysLeft > 0 ? `还有 ${daysLeft} 天` : '已不足 24 小时'
        }，建议先补齐量化数据，再做措辞润色。`}
        actions={
          <>
            <Button
              variant="secondary"
              icon={<Download size={14} />}
              onClick={() => notify('求职周报已生成（演示）：本周完成 2 项优化，投递回复率 21%', 'green')}
            >
              生成周报
            </Button>
            <Button variant="primary" icon={<MessagesSquare size={14} />} onClick={() => navigate('interview')}>
              开始模拟面试
            </Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="简历综合健康度"
          value={RESUME_SUMMARY.overall}
          unit="/ 100"
          note={`较上周 +${RESUME_SUMMARY.delta} · 最大短板：量化成果`}
          progress={RESUME_SUMMARY.overall}
          icon={Gauge}
          tone="blue"
          barTone="blue"
          onClick={() => navigate('audit')}
        />
        <KpiCard
          label="目标 JD 匹配度"
          value={match}
          unit="%"
          note={`${jd.company} · 缺 ${keywords.gaps.length} 个核心关键词`}
          progress={match}
          icon={Target}
          tone="violet"
          barTone="violet"
          onClick={() => navigate('matcher')}
        />
        <KpiCard
          label="待优化项"
          value={pendingIssues}
          unit="项"
          note="3 项高优先级 · 2 项可在今天完成"
          progress={(pendingIssues / 12) * 100}
          icon={ListChecks}
          tone="amber"
          barTone="amber"
          onClick={() => navigate('audit')}
        />
        <KpiCard
          label="模拟面试完成"
          value={interviewsDone}
          unit="场"
          note="累计完成 · 本周目标 3 场"
          progress={Math.min(100, (interviewsDone / 5) * 100)}
          icon={MessagesSquare}
          tone="green"
          barTone="green"
          onClick={() => navigate('interview')}
        />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-12">
        <Card className="p-5 xl:col-span-7">
          <SectionHeading
            icon={<Route size={17} />}
            title="求职路线图"
            description={`8 周行动计划 · 更新于 ${planUpdatedAt}`}
            action={
              <Button
                variant="ghost"
                size="sm"
                loading={replanning}
                icon={<RefreshCw size={13} className={cx(replanning && 'animate-spin')} />}
                onClick={handleReplan}
              >
                重新规划
              </Button>
            }
          />
          <div className="mt-4 flex items-center gap-3">
            <div className="flex-1">
              <div className="mb-1.5 flex items-center justify-between text-[11px]">
                <span className="text-slate-500">
                  已完成 <span className="font-semibold text-ink">{roadmapDone}</span> / {roadmapTotal} 项
                </span>
                <span className="font-medium text-slate-500">{roadmapPct}%</span>
              </div>
              <ProgressBar value={roadmapPct} tone="blue" />
            </div>
            <Badge tone="blue" dot>
              简历打磨期
            </Badge>
          </div>

          <div className="mt-5">
            {roadmap.map((phase, phaseIndex) => {
              const done = phase.tasks.filter((task) => task.done).length
              const pct = Math.round((done / phase.tasks.length) * 100)
              const active = phase.status === '进行中'
              return (
                <div
                  key={phase.id}
                  className={cx(
                    'relative border-l border-line pl-6',
                    phaseIndex === roadmap.length - 1 ? 'pb-0' : 'pb-5',
                  )}
                >
                  <span
                    className={cx(
                      'absolute -left-[11px] top-0 flex h-[22px] w-[22px] items-center justify-center rounded-full border text-[10px] font-semibold',
                      active
                        ? 'border-accent-600 bg-accent-600 text-white shadow-sm shadow-accent-600/30'
                        : done > 0
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-600'
                          : 'border-line bg-white text-slate-400',
                    )}
                  >
                    {done > 0 && !active ? <Check size={11} strokeWidth={3} /> : phaseIndex + 1}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-[13px] font-semibold text-ink">{phase.title}</h3>
                    <Badge tone={phase.tone}>{phase.status}</Badge>
                    <span className="text-[10.5px] text-slate-400">{phase.window}</span>
                    <span className="ml-auto text-[10.5px] font-medium text-slate-400">
                      {done}/{phase.tasks.length}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-400">{phase.focus}</p>
                  <div className="mt-1.5">
                    <ProgressBar
                      value={pct}
                      tone={phase.tone === 'violet' ? 'violet' : phase.tone === 'green' ? 'green' : 'blue'}
                      className="h-1"
                    />
                  </div>
                  <div className="mt-2 space-y-0.5">
                    {phase.tasks.map((task) => (
                      <button
                        key={task.id}
                        onClick={() => {
                          toggleTask(phase.id, task.id)
                          if (!task.done) notify(`已完成：${task.label}`, 'green')
                        }}
                        className="group flex w-full items-start gap-2.5 rounded-lg px-1.5 py-1.5 text-left transition-colors hover:bg-slate-50"
                      >
                        <span
                          className={cx(
                            'mt-0.5 flex h-[16px] w-[16px] shrink-0 items-center justify-center rounded-[5px] border transition-all',
                            task.done
                              ? 'border-emerald-500 bg-emerald-500 text-white'
                              : 'border-slate-300 bg-white group-hover:border-accent-400',
                          )}
                        >
                          {task.done && <Check size={10} strokeWidth={3.5} />}
                        </span>
                        <span
                          className={cx(
                            'flex-1 text-[11.5px] leading-5 transition-colors',
                            task.done ? 'text-slate-400 line-through' : 'text-slate-600 group-hover:text-ink',
                          )}
                        >
                          {task.label}
                        </span>
                        {task.highPriority && !task.done && (
                          <span className="mt-0.5 shrink-0 rounded bg-amber-50 px-1.5 py-0.5 text-[9px] font-semibold text-amber-600">
                            P0
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </Card>

        <div className="flex flex-col gap-5 xl:col-span-5">
          <Card className="p-5">
            <SectionHeading
              icon={<PieChart size={17} />}
              title="投递策略建议"
              description="按岗位难度与匹配度分配精力"
              action={<Badge tone="slate">动态建议</Badge>}
            />
            <div className="mt-4 flex items-center gap-5">
              <DonutChart
                segments={STRATEGY_SPLITS}
                size={132}
                thickness={13}
                center={
                  <>
                    <span className="text-lg font-semibold leading-6 text-ink">20</span>
                    <span className="text-[9.5px] text-slate-400">目标公司</span>
                  </>
                }
              />
              <div className="min-w-0 flex-1 space-y-2.5">
                {STRATEGY_SPLITS.map((split) => (
                  <div key={split.label}>
                    <div className="flex items-center justify-between text-[11.5px]">
                      <span className="flex items-center gap-1.5 font-medium text-slate-700">
                        <span className="h-1.5 w-1.5 rounded-full" style={{ background: split.color }} />
                        {split.label}
                      </span>
                      <span className="font-semibold text-ink">{split.pct}%</span>
                    </div>
                    <p className="mt-0.5 truncate text-[10px] text-slate-400">{split.desc}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-4 rounded-xl bg-slate-50 p-3 text-[10.5px] leading-5 text-slate-500">
              <span className="font-medium text-slate-700">投递节奏：</span>
              12.08 前完成 6 家冲刺岗内推，12.15 前覆盖 10 家稳妥岗；保底岗在 12 月下旬启动。
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {CHANNELS.map((channel) => (
                <span
                  key={channel.label}
                  className="rounded-md border border-line bg-white px-2 py-1 text-[10px] text-slate-500"
                >
                  {channel.label} <span className="font-semibold text-slate-700">{channel.pct}%</span>
                </span>
              ))}
            </div>
          </Card>

          <Card className="relative flex-1 overflow-hidden border-0 !bg-ink p-5 text-white">
            <div className="pointer-events-none absolute inset-0 bg-soft-radial" />
            <div className="pointer-events-none absolute -right-8 -top-10 h-36 w-36 rounded-full border border-white/10" />
            <div className="relative">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-[11px] font-medium text-sky-200">
                  <Sparkles size={14} />
                  AI 求职洞察
                </div>
                <span className="rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-[9px] text-slate-300">
                  本地演示
                </span>
              </div>
              <div key={insight.title} className="mt-5 min-h-[118px] animate-fade-up">
                <span className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-sky-300">
                  {insight.tag}
                </span>
                <h3 className="mt-1 text-[15px] font-semibold leading-6 text-white">{insight.title}</h3>
                <p className="mt-1.5 text-[11.5px] leading-5 text-slate-300">{insight.body}</p>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <button
                  onClick={handleInsight}
                  disabled={generating}
                  className="inline-flex items-center gap-1.5 text-[10.5px] font-medium text-slate-300 transition-colors hover:text-white disabled:opacity-60"
                >
                  <RotateCw size={12} className={cx(generating && 'animate-spin')} />
                  {generating ? '正在重新分析…' : '重新生成建议'}
                </button>
                <button
                  onClick={() => navigate('matcher')}
                  className="inline-flex items-center gap-1 text-[10.5px] font-medium text-sky-300 transition-colors hover:text-white"
                >
                  打开优化 <ArrowRight size={12} />
                </button>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-12">
        <Card className="p-5 xl:col-span-5">
          <SectionHeading
            icon={<Filter size={17} />}
            title="投递漏斗"
            description="最近 30 天 · 24 次投递"
            action={
              <Badge tone="green">
                <TrendingUp size={11} /> 回复率 21%
              </Badge>
            }
          />
          <div className="mt-5 space-y-3.5">
            {FUNNEL.map((step, index) => {
              const width = Math.max(6, (step.value / FUNNEL[0].value) * 100)
              const prev = index === 0 ? null : FUNNEL[index - 1].value
              const conversion = prev ? Math.round((step.value / prev) * 100) : null
              return (
                <div key={step.label}>
                  <div className="mb-1 flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">{step.label}</span>
                    <span className="flex items-center gap-2">
                      {conversion !== null && (
                        <span className="text-[10px] text-slate-400">转化 {conversion}%</span>
                      )}
                      <span className="font-semibold text-ink">{step.value}</span>
                    </span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={cx(
                        'h-full rounded-full transition-all duration-700',
                        index === 0
                          ? 'bg-accent-600'
                          : index === 1
                            ? 'bg-accent-500'
                            : index === 2
                              ? 'bg-accent-400'
                              : 'bg-emerald-500',
                      )}
                      style={{ width: `${width}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
          <div className="mt-5 flex items-start gap-2 rounded-xl bg-amber-50/70 p-3 text-[10.5px] leading-5 text-amber-800">
            <Sparkles size={13} className="mt-0.5 shrink-0" />
            简历通过率 46%，高于校招均值；但面试转化只有 45%。说明简历没问题，是深挖准备不足。
          </div>
        </Card>

        <Card className="p-5 xl:col-span-7">
          <SectionHeading
            icon={<Target size={17} />}
            title="目标岗位池"
            description="点选岗位即可切换全站分析与改写口径"
            action={
              <Button
                variant="ghost"
                size="sm"
                icon={<Plus size={13} />}
                onClick={() => notify('演示版内置 3 个目标岗位，可直接切换体验', 'blue')}
              >
                添加岗位
              </Button>
            }
          />
          <div className="mt-4 space-y-2">
            {JD_PROFILES.map((profile) => {
              const poolKeywords = keywordsForProfile(profile)
              const rate = matchRate(poolKeywords.hits, poolKeywords.gaps)
              const active = profile.id === jdId
              return (
                <button
                  key={profile.id}
                  onClick={() => {
                    setJdId(profile.id)
                    if (!active) notify(`已切换目标岗位：${profile.company} · ${profile.title}`, 'blue')
                  }}
                  className={cx(
                    'group flex w-full items-center gap-3 rounded-xl border p-2.5 text-left transition-all duration-200',
                    active
                      ? 'border-accent-200 bg-accent-50/40'
                      : 'border-transparent hover:border-line hover:bg-slate-50',
                  )}
                >
                  <span
                    className={cx(
                      'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-bold',
                      profile.logoClass,
                    )}
                  >
                    {profile.logo}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[12.5px] font-semibold text-ink">{profile.title}</span>
                      {active && <Badge tone="blue">当前目标</Badge>}
                    </span>
                    <span className="mt-0.5 block truncate text-[10.5px] text-slate-400">
                      {profile.company} · {profile.meta.city} · 截止 {profile.meta.deadline}
                    </span>
                  </span>
                  <span className="hidden w-24 shrink-0 sm:block">
                    <span className="mb-1 flex justify-between text-[9.5px] text-slate-400">
                      <span>匹配</span>
                      <span className="font-semibold text-slate-600">{rate}%</span>
                    </span>
                    <ProgressBar value={rate} className="h-1" tone={rate >= 70 ? 'green' : 'violet'} />
                  </span>
                  <span className="flex shrink-0 items-center gap-1 text-[10.5px] font-medium text-slate-400 sm:hidden">
                    {rate}%
                    <ChevronRight size={12} />
                  </span>
                  <ChevronRight
                    size={14}
                    className="hidden shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-500 sm:block"
                  />
                </button>
              )
            })}
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-[10px] text-slate-400">
            <span>匹配度为关键词覆盖率演示值，不代表录用概率。</span>
            <button
              onClick={() => navigate('matcher')}
              className="inline-flex items-center gap-1 font-medium text-accent-600 hover:text-accent-700"
            >
              查看完整匹配 <ArrowRight size={11} />
            </button>
          </div>
        </Card>
      </div>
    </div>
  )
}