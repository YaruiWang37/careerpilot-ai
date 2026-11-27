import { useRef, useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  Briefcase,
  Check,
  CheckCircle2,
  FileSearch,
  FileText,
  Info,
  Loader2,
  Lock,
  Quote,
  ScanLine,
  Sparkles,
  UploadCloud,
  UserRound,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card, SectionHeading } from '../components/ui/Card'
import { PageHeader } from '../components/ui/PageHeader'
import { ProgressBar } from '../components/ui/ProgressBar'
import { RadarChart } from '../components/ui/RadarChart'
import { ScoreRing } from '../components/ui/ScoreRing'
import {
  adjustDimensions,
  AUDIT_SCAN_STEPS,
  DEFAULT_DIMENSIONS,
  EVIDENCE_ITEMS,
  EVIDENCE_META,
  overallFromDimensions,
  RESUME_SUMMARY,
  SAMPLE_RESUME_TEXT,
  SCORECARDS,
} from '../data/resume'
import { cx, scoreTone, sleep } from '../lib/utils'
import type { EvidenceLevel } from '../types'

type EvidenceFilter = 'all' | EvidenceLevel

const FILTERS: Array<{ key: EvidenceFilter; label: string }> = [
  { key: 'all', label: '全部' },
  { key: 'strong', label: '🟢 证据充分' },
  { key: 'quantify', label: '🟡 待补量化' },
  { key: 'caution', label: '🟠 谨慎表述' },
  { key: 'unsupported', label: '🔴 缺乏支撑' },
]

const PRIORITY_FIXES = [
  { title: '补齐字节 push 实验数据与口径', gain: '量化 +12' },
  { title: '把智谱「产品设计」改为可证表述', gain: '可信度 +7' },
  { title: '删除小红书短期无关经历', gain: '信噪比 +5' },
]

export function ResumeAudit() {
  const { navigate, notify } = useApp()
  const [resumeText, setResumeText] = useState(SAMPLE_RESUME_TEXT)
  const [fileName, setFileName] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const [scanning, setScanning] = useState(false)
  const [scanStep, setScanStep] = useState(0)
  const [dimensions, setDimensions] = useState(DEFAULT_DIMENSIONS)
  const [overall, setOverall] = useState(RESUME_SUMMARY.overall)
  const [lastScanAt, setLastScanAt] = useState('今天 14:22')
  const [filter, setFilter] = useState<EvidenceFilter>('all')
  const [handled, setHandled] = useState<string[]>([])
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const isCustom = resumeText.trim() !== SAMPLE_RESUME_TEXT.trim()
  const filteredEvidence = EVIDENCE_ITEMS.filter((item) => filter === 'all' || item.level === filter)
  const counts = {
    all: EVIDENCE_ITEMS.length,
    strong: EVIDENCE_ITEMS.filter((item) => item.level === 'strong').length,
    quantify: EVIDENCE_ITEMS.filter((item) => item.level === 'quantify').length,
    caution: EVIDENCE_ITEMS.filter((item) => item.level === 'caution').length,
    unsupported: EVIDENCE_ITEMS.filter((item) => item.level === 'unsupported').length,
  }
  const quantDimension = dimensions.find((item) => item.shortLabel === '量化成果') ?? dimensions[2]
  const quantGap = Math.max(0, quantDimension.benchmark - quantDimension.value)

  const runDiagnosis = async (source: 'upload' | 'manual' = 'manual') => {
    if (!resumeText.trim()) {
      notify('请先粘贴简历文本，或上传一份示例文件', 'amber')
      return
    }
    setScanning(true)
    setScanStep(0)
    for (let index = 0; index < AUDIT_SCAN_STEPS.length; index += 1) {
      await sleep(330)
      setScanStep(index + 1)
    }
    const nextDimensions = adjustDimensions(resumeText)
    const nextOverall = overallFromDimensions(nextDimensions)
    setDimensions(nextDimensions)
    setOverall(nextOverall)
    setLastScanAt('刚刚')
    setScanning(false)
    notify(
      source === 'upload'
        ? `已完成解析与诊断：综合健康度 ${nextOverall}，发现 ${EVIDENCE_ITEMS.length} 条证据需关注`
        : `诊断完成：综合健康度 ${nextOverall}，量化成果仍是最大短板`,
      'green',
    )
  }

  const handleFile = async (file: File) => {
    setFileName(file.name)
    notify(`正在解析「${file.name}」并提取简历结构…`, 'blue')
    await runDiagnosis('upload')
  }

  const toggleHandled = (id: string) => {
    const exists = handled.includes(id)
    setHandled((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    )
    notify(
      exists ? '已撤销处理标记' : '已标记为处理中，记得回到 JD 编辑器完成 STAR 改写',
      exists ? 'slate' : 'green',
    )
  }

  return (
    <div>
      <PageHeader
        eyebrow={
          <>
            <FileSearch size={12} />
            双视角评审 · 四色证据审计
          </>
        }
        title="简历诊断与双视角打分"
        description="HR 看「能不能过筛」，用人经理看「值不值得深聊」。两套逻辑独立打分，不给虚假的录用概率。"
        actions={
          <>
            <Badge tone="slate">最近诊断 · {lastScanAt}</Badge>
            <Button variant="secondary" icon={<ScanLine size={14} />} onClick={() => runDiagnosis('manual')} loading={scanning}>
              {scanning ? '诊断中…' : '重新诊断'}
            </Button>
          </>
        }
      />

      <div className="grid gap-5 xl:grid-cols-12">
        <div className="space-y-5 xl:col-span-4">
          <Card className="p-5">
            <SectionHeading
              icon={<FileText size={17} />}
              title="简历源文件"
              description="上传或粘贴，模拟解析无需联网"
              action={<Badge tone={isCustom ? 'violet' : 'blue'}>{isCustom ? '自定义文本' : '示例数据'}</Badge>}
            />

            <div
              onDragOver={(event) => {
                event.preventDefault()
                setDragging(true)
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault()
                setDragging(false)
                const file = event.dataTransfer.files?.[0]
                if (file) void handleFile(file)
              }}
              onClick={() => fileInputRef.current?.click()}
              className={cx(
                'mt-4 cursor-pointer rounded-xl border border-dashed p-4 text-center transition-all duration-200',
                dragging
                  ? 'border-accent-400 bg-accent-50'
                  : fileName
                    ? 'border-emerald-200 bg-emerald-50/50 hover:bg-emerald-50'
                    : 'border-slate-300 bg-slate-50/60 hover:border-accent-300 hover:bg-accent-50/40',
              )}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx,.txt"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0]
                  if (file) void handleFile(file)
                  event.currentTarget.value = ''
                }}
              />
              {fileName ? (
                <div className="flex items-center gap-3 text-left">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
                    <CheckCircle2 size={17} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11.5px] font-medium text-ink">{fileName}</p>
                    <p className="text-[10px] text-emerald-600">已提取文本 · 点击重新上传</p>
                  </div>
                </div>
              ) : (
                <>
                  <span className="mx-auto flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-white text-slate-400 shadow-sm">
                    <UploadCloud size={17} />
                  </span>
                  <p className="mt-2 text-[11.5px] font-medium text-slate-600">
                    拖拽 PDF / Word 到这里，或点击上传
                  </p>
                  <p className="mt-0.5 text-[10px] text-slate-400">演示解析流程，不会上传到服务器</p>
                </>
              )}
            </div>

            <div className="my-4 flex items-center gap-2 text-[10px] text-slate-400">
              <span className="h-px flex-1 bg-line" />
              或直接粘贴文本
              <span className="h-px flex-1 bg-line" />
            </div>

            <textarea
              value={resumeText}
              onChange={(event) => setResumeText(event.target.value)}
              spellCheck={false}
              className="h-[248px] w-full resize-none rounded-xl border border-line bg-slate-50/50 p-3 font-mono text-[10.5px] leading-5 text-slate-600 outline-none transition-all placeholder:text-slate-400 focus:border-accent-300 focus:bg-white focus:ring-2 focus:ring-accent-100 scrollbar-thin"
              placeholder="粘贴你的简历文本…"
            />
            <div className="mt-2 flex items-center justify-between text-[10px] text-slate-400">
              <span>{resumeText.length.toLocaleString()} 字符</span>
              <span className="flex items-center gap-1">
                <Lock size={10} />
                内容仅存于本地
              </span>
            </div>

            <Button
              variant="primary"
              className="mt-3 w-full"
              loading={scanning}
              icon={<Sparkles size={14} />}
              onClick={() => runDiagnosis('manual')}
            >
              {scanning ? 'AI 正在审阅…' : '开始诊断'}
            </Button>

            {scanning && (
              <div className="mt-3 animate-fade-in rounded-xl border border-line bg-white p-3">
                <div className="mb-2 flex items-center justify-between text-[10px]">
                  <span className="font-medium text-slate-600">证据链扫描中</span>
                  <span className="text-slate-400">
                    {Math.min(scanStep, AUDIT_SCAN_STEPS.length)}/{AUDIT_SCAN_STEPS.length}
                  </span>
                </div>
                <ProgressBar value={(scanStep / AUDIT_SCAN_STEPS.length) * 100} tone="blue" />
                <ul className="mt-2.5 space-y-1.5">
                  {AUDIT_SCAN_STEPS.map((step, index) => {
                    const complete = index < scanStep
                    const active = index === scanStep
                    return (
                      <li
                        key={step}
                        className={cx(
                          'flex items-center gap-1.5 text-[10px]',
                          complete ? 'text-emerald-600' : active ? 'text-slate-700' : 'text-slate-400',
                        )}
                      >
                        {complete ? (
                          <Check size={11} strokeWidth={3} />
                        ) : active ? (
                          <Loader2 size={11} className="animate-spin text-accent-600" />
                        ) : (
                          <span className="h-1 w-1 rounded-full bg-slate-300" />
                        )}
                        {step}
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}

            <div className="mt-3 flex items-start gap-1.5 text-[9.5px] leading-4 text-slate-400">
              <Info size={11} className="mt-0.5 shrink-0" />
              演示版使用内置评估模型与示例审计数据；修改文本后重新诊断，会按内容密度更新评分。
            </div>
          </Card>
        </div>

        <div className={cx('space-y-5 transition-opacity duration-300 xl:col-span-8', scanning && 'pointer-events-none opacity-50')}>
          <Card className="relative overflow-hidden border-0 !bg-ink p-5 text-white md:p-6">
            <div className="pointer-events-none absolute inset-0 bg-soft-radial" />
            <div className="pointer-events-none absolute -right-14 -top-20 h-56 w-56 rounded-full border border-white/10" />
            <div className="pointer-events-none absolute -right-6 -top-12 h-36 w-36 rounded-full border border-white/10" />
            <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center">
              <div className="flex shrink-0 items-center gap-4">
                <ScoreRing value={overall} size={92} strokeWidth={7} color="#60A5FA" trackColor="rgba(255,255,255,0.1)">
                  <span className="text-2xl font-semibold tracking-tight text-white">{overall}</span>
                  <span className="text-[9px] text-slate-400">/ 100</span>
                </ScoreRing>
                <div>
                  <p className="text-[9.5px] font-medium uppercase tracking-[0.16em] text-slate-400">
                    综合健康度
                  </p>
                  <div className="mt-1 flex items-baseline gap-1.5">
                    <span className="text-[13px] font-semibold text-white">{RESUME_SUMMARY.verdict}</span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <Badge tone="dark">较上周 +{RESUME_SUMMARY.delta}</Badge>
                    <Badge tone="dark">本地模型</Badge>
                  </div>
                </div>
              </div>
              <div className="hidden h-16 w-px shrink-0 bg-white/10 lg:block" />
              <div className="min-w-0 flex-1">
                <p className="text-[11.5px] leading-5 text-slate-300">{RESUME_SUMMARY.description}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {RESUME_SUMMARY.stats.map((stat) => (
                    <span
                      key={stat.label}
                      className="rounded-md border border-white/10 bg-white/5 px-2 py-1 text-[10px] text-slate-300"
                    >
                      {stat.label} <span className="font-semibold text-white">{stat.value}</span>
                    </span>
                  ))}
                </div>
              </div>
              <Button
                variant="primary"
                size="sm"
                className="shrink-0"
                icon={<ArrowRight size={13} />}
                onClick={() => navigate('matcher')}
              >
                去优化证据
              </Button>
            </div>
          </Card>

          {isCustom && (
            <div className="flex items-start gap-2 rounded-xl border border-violet-100 bg-violet-50/60 px-3.5 py-2.5 text-[10.5px] leading-5 text-violet-700">
              <Info size={13} className="mt-0.5 shrink-0" />
              当前为自定义简历：五维评分已按文本长度、数据密度与关键词重新计算；逐条证据审计仍展示示例数据，便于体验完整方法论。
            </div>
          )}

          <div className="space-y-5">
            <Card className="p-5">
              <SectionHeading
                icon={<ScanLine size={17} />}
                title="五维能力雷达"
                description={`对齐 ${quantGap > 0 ? 'AI 产品岗基准线' : '目标岗位'}`}
                action={
                  <span className="rounded-md bg-amber-50 px-1.5 py-0.5 text-[9.5px] font-medium text-amber-700">
                    最大短板 · 量化
                  </span>
                }
              />
              <div className="mt-4 grid items-center gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
                <div className="mx-auto w-full max-w-[460px]">
                  <RadarChart data={dimensions} />
                </div>
                <div className="min-w-0 space-y-3">
                  <div className="flex items-start gap-2 rounded-xl border border-amber-100 bg-amber-50/60 p-3 text-[10.5px] leading-5 text-amber-800">
                    <AlertTriangle size={13} className="mt-0.5 shrink-0" />
                    量化成果低于岗位基准 {quantGap} 分，是初筛与业务面共同的致命短板。先去补齐 2 段实习的实验口径，再做措辞润色。
                  </div>
                  <div className="border-t border-line pt-3">
                    <p className="mb-2 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                      优先修复顺序
                    </p>
                    <div className="space-y-1.5">
                      {PRIORITY_FIXES.map((item, index) => (
                        <div key={item.title} className="flex items-center gap-2 text-[10.5px]">
                          <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded bg-slate-100 text-[9px] font-semibold text-slate-500">
                            {index + 1}
                          </span>
                          <span className="min-w-0 flex-1 truncate text-slate-600">{item.title}</span>
                          <span className="shrink-0 font-medium text-emerald-600">{item.gain}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-5">
              <SectionHeading
                icon={<UserRound size={17} />}
                title="双视角评审"
                description="同一份简历，两套独立打分逻辑"
                action={<Badge tone="slate">独立评分</Badge>}
              />
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {SCORECARDS.map((view) => {
                  const Icon = view.id === 'hr' ? UserRound : Briefcase
                  return (
                    <div key={view.id} className="rounded-xl border border-line bg-slate-50/40 p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <Icon size={13} className="text-slate-500" />
                            <span className="text-[11.5px] font-semibold text-ink">{view.title}</span>
                          </div>
                          <p className="mt-0.5 text-[9px] text-slate-400">{view.subtitle}</p>
                        </div>
                        <div className="text-right">
                          <span className="text-xl font-semibold tracking-tight text-ink">{view.score}</span>
                          <span className="text-[9px] text-slate-400"> /100</span>
                        </div>
                      </div>
                      <div className="mt-3 space-y-2.5">
                        {view.items.map((item) => (
                          <div key={item.label}>
                            <div className="flex items-center justify-between text-[10px]">
                              <span className="text-slate-600">{item.label}</span>
                              <span className="font-semibold text-slate-700">{item.score}</span>
                            </div>
                            <ProgressBar value={item.score} tone={scoreTone(item.score)} className="mt-1 h-1" />
                            <p className="mt-1 text-[9.5px] leading-4 text-slate-400">{item.note}</p>
                          </div>
                        ))}
                      </div>
                      <div className="mt-3 flex items-start gap-1.5 border-t border-line pt-2.5 text-[9.5px] leading-4 text-slate-500">
                        <Info size={11} className="mt-0.5 shrink-0" />
                        {view.verdict}
                      </div>
                    </div>
                  )
                })}
              </div>
            </Card>
          </div>

          <Card className="p-5">
            <SectionHeading
              icon={<FileSearch size={17} />}
              title="经历证据审计"
              description="每段经历都可被追问三层，先确认证据链是否闭合"
              action={
                <Badge tone="green">
                  <CheckCircle2 size={11} /> {counts.strong} 条可高亮
                </Badge>
              }
            />
            <div className="mt-3 flex flex-wrap gap-1.5">
              {FILTERS.map((item) => (
                <button
                  key={item.key}
                  onClick={() => setFilter(item.key)}
                  className={cx(
                    'rounded-full border px-2.5 py-1 text-[10px] font-medium transition-colors',
                    filter === item.key
                      ? 'border-ink bg-ink text-white'
                      : 'border-line bg-white text-slate-500 hover:border-slate-300 hover:text-ink',
                  )}
                >
                  {item.label}
                  <span className={cx('ml-1', filter === item.key ? 'text-white/60' : 'text-slate-400')}>
                    {counts[item.key]}
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-4 space-y-3">
              {filteredEvidence.map((item) => {
                const meta = EVIDENCE_META[item.level]
                const positive = item.impact.startsWith('+')
                const done = handled.includes(item.id)
                return (
                  <article
                    key={item.id}
                    className={cx(
                      'rounded-xl border border-l-[3px] border-line bg-white p-4 transition-all duration-200',
                      meta.border,
                      done && 'opacity-60',
                    )}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={cx('inline-flex rounded-full border px-2 py-0.5 text-[10px] font-medium', meta.badge)}>
                        {meta.label}
                      </span>
                      <span className="text-[9.5px] text-slate-400">{meta.short}</span>
                      <div className="ml-auto flex items-center gap-2">
                        <span className="text-[9.5px] text-slate-400">{item.period}</span>
                        <span
                          className={cx(
                            'rounded-md px-1.5 py-0.5 text-[9.5px] font-semibold',
                            positive ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500',
                          )}
                        >
                          {item.impact}
                        </span>
                      </div>
                    </div>
                    <div className="mt-2 flex flex-wrap items-baseline gap-1.5">
                      <h3 className="text-[12px] font-semibold text-ink">{item.org}</h3>
                      <span className="text-[10.5px] text-slate-400">· {item.role}</span>
                    </div>
                    <div className="mt-2 flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2 text-[10.5px] leading-5 text-slate-500">
                      <Quote size={11} className="mt-1 shrink-0 text-slate-300" />
                      {item.quote}
                    </div>
                    <div className="mt-3 grid gap-3 md:grid-cols-2">
                      <div>
                        <p className="mb-1 flex items-center gap-1 text-[9.5px] font-semibold text-red-500">
                          <AlertTriangle size={10} />
                          问题所在
                        </p>
                        <p className="text-[10.5px] leading-5 text-slate-500">{item.finding}</p>
                      </div>
                      <div>
                        <p className="mb-1 flex items-center gap-1 text-[9.5px] font-semibold text-emerald-600">
                          <Sparkles size={10} />
                          修改建议
                        </p>
                        <p className="text-[10.5px] leading-5 text-slate-500">{item.suggestion}</p>
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {item.rewriteId && (
                        <Button
                          size="sm"
                          variant="soft"
                          icon={<ArrowRight size={12} />}
                          onClick={() => navigate('matcher')}
                        >
                          打开 STAR 改写
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        icon={<Check size={12} />}
                        onClick={() => toggleHandled(item.id)}
                      >
                        {done ? '已标记处理' : '标记为已处理'}
                      </Button>
                      <span className="ml-auto text-[9px] text-slate-400">影响健康度 {item.impact}</span>
                    </div>
                  </article>
                )
              })}
            </div>

            <div className="mt-4 flex flex-col items-start justify-between gap-2 rounded-xl border border-accent-100 bg-accent-50/50 p-3.5 sm:flex-row sm:items-center">
              <div className="flex items-start gap-2">
                <Sparkles size={14} className="mt-0.5 shrink-0 text-accent-600" />
                <p className="text-[10.5px] leading-5 text-slate-600">
                  <span className="font-semibold text-ink">下一步：</span>
                  把 3 条黄色 / 橙色经历的「待补充」变成证据，再进行 STAR 量化重构。
                </p>
              </div>
              <Button size="sm" variant="primary" onClick={() => navigate('matcher')} icon={<ArrowRight size={12} />}>
                去修改简历
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}