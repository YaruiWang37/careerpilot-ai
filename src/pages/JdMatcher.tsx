import { useEffect, useMemo, useState } from 'react'
import {
  Check,
  Copy,
  Download,
  Eye,
  FileText,
  Layers,
  Lightbulb,
  Plus,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Target,
  Wand2,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card, SectionHeading } from '../components/ui/Card'
import { Modal } from '../components/ui/Modal'
import { PageHeader } from '../components/ui/PageHeader'
import { ProgressBar } from '../components/ui/ProgressBar'
import {
  analyzeJdText,
  GAP_HINTS,
  keywordsForProfile,
  matchRate,
} from '../data/jobs'
import {
  INITIAL_VERSIONS,
  PERSONA,
  REWRITE_SEGMENTS,
  SAMPLE_RESUME_TEXT,
} from '../data/resume'
import {
  copyText,
  countPlaceholders,
  cx,
  downloadText,
  sleep,
  splitPlaceholders,
} from '../lib/utils'

const SEGMENT_MAP = Object.fromEntries(REWRITE_SEGMENTS.map((segment) => [segment.id, segment]))

export function JdMatcher() {
  const {
    jd,
    notify,
    versions,
    activeVersion,
    setActiveVersionId,
    saveVersion,
  } = useApp()
  const initial = keywordsForProfile(jd)
  const [jdText, setJdText] = useState(jd.jdText)
  const [hits, setHits] = useState<string[]>(initial.hits)
  const [gaps, setGaps] = useState<string[]>(initial.gaps)
  const [analyzing, setAnalyzing] = useState(false)
  const [accepted, setAccepted] = useState<Record<string, boolean>>({})
  const [previewOpen, setPreviewOpen] = useState(false)

  useEffect(() => {
    const profileKeywords = keywordsForProfile(jd)
    setJdText(jd.jdText)
    setHits(profileKeywords.hits)
    setGaps(profileKeywords.gaps)
    setAccepted({})
  }, [jd])

  const rate = matchRate(hits, gaps)
  const acceptedCount = Object.values(accepted).filter(Boolean).length
  const jdModified = jdText.trim() !== jd.jdText.trim()
  const markdown = useMemo(() => buildMarkdown(accepted, jd, activeVersion?.name ?? '未命名版本'), [accepted, jd, activeVersion])
  const placeholderCount = countPlaceholders(markdown)
  const totalSegments = REWRITE_SEGMENTS.length

  const reanalyze = async () => {
    if (jdText.trim().length < 20) {
      notify('请先粘贴完整的岗位 JD 再做匹配', 'amber')
      return
    }
    setAnalyzing(true)
    await sleep(900)
    const result = analyzeJdText(jdText)
    if (!result) {
      notify('没有识别到足够的标准化关键词，已保留当前分析结果', 'amber')
    } else {
      setHits(result.hits)
      setGaps(result.gaps)
      notify(
        `匹配分析完成：命中 ${result.hits.length} 个关键词，仍有 ${result.gaps.length} 个缺口`,
        result.gaps.length > 4 ? 'amber' : 'green',
      )
    }
    setAnalyzing(false)
  }

  const toggleSegment = (id: string) => {
    const next = !accepted[id]
    setAccepted((current) => ({ ...current, [id]: next }))
    notify(next ? '已采纳该段 STAR 改写，记得补齐数据占位符' : '已撤销采纳，恢复原文', next ? 'green' : 'slate')
  }

  const adoptAll = () => {
    setAccepted(Object.fromEntries(REWRITE_SEGMENTS.map((segment) => [segment.id, true])))
    notify('已采纳全部 5 段改写。导出前请补齐所有 [待补充] 占位符', 'green')
  }

  const resetAll = () => {
    setAccepted({})
    notify('已恢复原始描述', 'slate')
  }

  const copyResume = async () => {
    const ok = await copyText(markdown)
    notify(ok ? '完整简历已复制到剪贴板（Markdown）' : '复制失败，请重试', ok ? 'green' : 'red')
  }

  const exportResume = () => {
    downloadText(`林知遥-${jd.shortTitle.replace(/\s·\s/, '-')}-简历.md`, markdown)
    notify('已导出 Markdown 简历，可直接粘贴到文档或 LaTeX 模板', 'green')
  }

  return (
    <div>
      <PageHeader
        eyebrow={
          <>
            <Target size={12} />
            JD 匹配 · STAR 量化重构 · 版本管理
          </>
        }
        title="JD 岗位匹配与简历优化"
        description="用目标岗位的语言重写证据，而不是堆砌关键词。所有缺失数据都以 [待补充] 占位，绝不替你编数字。"
        actions={
          <>
            <Badge tone="slate">
              <FileText size={11} /> {activeVersion?.name}
            </Badge>
            <Button variant="primary" icon={<Plus size={14} />} onClick={saveVersion}>
              另存为新版本
            </Button>
          </>
        }
      />

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 border-b border-line bg-slate-50/50 px-5 py-4">
          <span className={cx('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold', jd.logoClass)}>
            {jd.logo}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-semibold text-ink">{jd.title}</h2>
              <Badge tone="blue">当前目标</Badge>
            </div>
            <p className="mt-0.5 text-[10.5px] text-slate-400">
              {jd.company} · {jd.meta.department} · {jd.meta.city}
            </p>
          </div>
          <div className="ml-auto flex flex-wrap items-center gap-1.5">
            <Badge tone="slate">{jd.meta.type}</Badge>
            <Badge tone="amber">截止 {jd.meta.deadline}</Badge>
          </div>
        </div>

        <div className="grid lg:grid-cols-[1fr_340px]">
          <div className="min-w-0 p-5">
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="jd-input" className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700">
                岗位 JD
                {jdModified && <Badge tone="violet">已修改</Badge>}
              </label>
              <span className="text-[10px] text-slate-400">{jdText.length} 字符</span>
            </div>
            <textarea
              id="jd-input"
              value={jdText}
              onChange={(event) => setJdText(event.target.value)}
              spellCheck={false}
              className="h-[210px] w-full resize-none rounded-xl border border-line bg-slate-50/50 p-3.5 text-[11px] leading-5 text-slate-600 outline-none transition-all focus:border-accent-300 focus:bg-white focus:ring-2 focus:ring-accent-100 scrollbar-thin"
            />
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Button
                variant="primary"
                size="sm"
                loading={analyzing}
                icon={<RefreshCw size={13} className={cx(analyzing && 'animate-spin')} />}
                onClick={reanalyze}
              >
                {analyzing ? '正在比对关键词…' : '重新匹配分析'}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                icon={<RotateCcw size={13} />}
                onClick={() => {
                  setJdText(jd.jdText)
                  const profileKeywords = keywordsForProfile(jd)
                  setHits(profileKeywords.hits)
                  setGaps(profileKeywords.gaps)
                  notify('已恢复内置 JD 与匹配结果', 'slate')
                }}
              >
                恢复原始 JD
              </Button>
              <span className="ml-auto text-[9.5px] text-slate-400">
                演示版基于内置关键词字典分析，可自由粘贴 JD 体验
              </span>
            </div>
          </div>

          <div className="border-t border-line bg-slate-50/30 p-5 lg:border-l lg:border-t-0">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-slate-400">
                  关键词覆盖率
                </p>
                <div className="mt-1 flex items-baseline gap-1">
                  <span className="text-[32px] font-semibold leading-9 tracking-tight text-ink">
                    {analyzing ? '—' : rate}
                  </span>
                  <span className="text-xs font-medium text-slate-400">%</span>
                </div>
              </div>
              <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-accent-100 text-[10px] font-semibold text-accent-600">
                ATS
              </span>
            </div>
            <ProgressBar value={rate} tone={rate >= 70 ? 'green' : 'blue'} className="mt-3" />
            <div className="mt-4 grid grid-cols-2 gap-2">
              <div className="rounded-lg border border-emerald-100 bg-emerald-50/60 p-2.5">
                <p className="text-[9.5px] text-emerald-700">已命中</p>
                <p className="mt-0.5 text-lg font-semibold leading-6 text-emerald-700">{hits.length}</p>
              </div>
              <div className="rounded-lg border border-amber-100 bg-amber-50/60 p-2.5">
                <p className="text-[9.5px] text-amber-700">仍缺失</p>
                <p className="mt-0.5 text-lg font-semibold leading-6 text-amber-700">{gaps.length}</p>
              </div>
            </div>
            <p className="mt-3 text-[10px] leading-[18px] text-slate-400">
              {gaps.length > 0
                ? `优先级最高的缺口：${gaps.slice(0, 2).join('、')}。请在左侧查看补强建议。`
                : '核心关键词已全部覆盖，下一步压缩篇幅并强化量化结果。'}
            </p>
          </div>
        </div>
      </Card>

      <div className="mt-5 grid gap-5 xl:grid-cols-[320px_1fr]">
        <div className="space-y-5">
          <Card className="p-4">
            <SectionHeading
              icon={<Sparkles size={16} />}
              title="关键词覆盖"
              description="基于当前 JD 与简历实时比对"
              action={<Badge tone={rate >= 70 ? 'green' : 'blue'}>{rate}%</Badge>}
            />
            <div className="mt-4">
              <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold text-emerald-700">
                <Check size={11} strokeWidth={3} />
                已命中 · {hits.length}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {hits.map((term) => (
                  <span
                    key={term}
                    className="rounded-md border border-emerald-100 bg-emerald-50 px-1.5 py-1 text-[9.5px] font-medium text-emerald-700"
                  >
                    {term}
                  </span>
                ))}
              </div>
            </div>
            <div className="mt-4 border-t border-line pt-3">
              <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold text-amber-700">
                <Plus size={11} strokeWidth={3} />
                待补齐 · {gaps.length}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {gaps.map((term) => (
                  <button
                    key={term}
                    onClick={() => notify(GAP_HINTS[term] ?? '补充一个可验证的项目或经历证据，避免只堆关键词', 'amber')}
                    className="rounded-md border border-amber-200 bg-amber-50 px-1.5 py-1 text-[9.5px] font-medium text-amber-700 transition-colors hover:bg-amber-100"
                    title="点击查看补强建议"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-4 border-t border-line pt-3">
              <p className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold text-slate-600">
                <Lightbulb size={12} className="text-amber-500" />
                缺口补强建议
              </p>
              <div className="max-h-[286px] space-y-2 overflow-y-auto pr-1 scrollbar-thin">
                {gaps.map((term) => (
                  <div key={term} className="rounded-lg border border-line bg-slate-50/50 p-2.5">
                    <p className="text-[10px] font-semibold text-slate-700">{term}</p>
                    <p className="mt-0.5 text-[9.5px] leading-4 text-slate-400">
                      {GAP_HINTS[term] ?? '补充一个可验证的项目或经历证据，避免只堆关键词。'}
                    </p>
                  </div>
                ))}
                {gaps.length === 0 && (
                  <p className="rounded-lg bg-emerald-50 p-2.5 text-[9.5px] leading-4 text-emerald-700">
                    当前 JD 的核心关键词均已覆盖。下一步：把关键词对应的真实案例准备成 5 分钟故事。
                  </p>
                )}
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <SectionHeading
              icon={<Layers size={16} />}
              title="定制版本"
              description="每个版本对应一套岗位口径"
            />
            <div className="mt-3 space-y-1.5">
              {versions.slice(0, 4).map((version) => {
                const active = version.id === activeVersion?.id
                return (
                  <button
                    key={version.id}
                    onClick={() => {
                      setActiveVersionId(version.id)
                      if (!active) notify(`已切换到「${version.name}」`, 'blue')
                    }}
                    className={cx(
                      'flex w-full items-center gap-2 rounded-lg border px-2.5 py-2 text-left transition-colors',
                      active
                        ? 'border-accent-200 bg-accent-50/60'
                        : 'border-transparent hover:border-line hover:bg-slate-50',
                    )}
                  >
                    <span
                      className={cx(
                        'flex h-6 w-6 items-center justify-center rounded-md',
                        active ? 'bg-accent-600 text-white' : 'bg-slate-100 text-slate-400',
                      )}
                    >
                      <FileText size={12} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[10.5px] font-medium text-slate-700">
                        {version.name}
                      </span>
                      <span className="block text-[9px] text-slate-400">更新于 {version.updatedAt}</span>
                    </span>
                    {active && <Check size={12} className="shrink-0 text-accent-600" />}
                  </button>
                )
              })}
            </div>
            <Button
              variant="secondary"
              size="sm"
              className="mt-3 w-full border-dashed"
              icon={<Plus size={12} />}
              onClick={saveVersion}
            >
              另存为新版本
            </Button>
            <p className="mt-2 text-[9px] leading-4 text-slate-400">
              共 {Math.max(versions.length, INITIAL_VERSIONS.length)} 个版本。版本数据保存在本地浏览器。
            </p>
          </Card>
        </div>

        <Card className="min-w-0 overflow-hidden">
          <div className="border-b border-line p-5 pb-4">
            <SectionHeading
              icon={<Wand2 size={17} />}
              title="STAR 量化重构"
              description="左右分屏对照 · 数字以占位符保留，拒绝编造"
              action={
                <Badge tone={acceptedCount === totalSegments ? 'green' : 'slate'}>
                  已采纳 {acceptedCount}/{totalSegments}
                </Badge>
              }
            />
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <div className="flex min-w-[160px] flex-1 items-center gap-2">
                <ProgressBar
                  value={(acceptedCount / totalSegments) * 100}
                  tone={acceptedCount === totalSegments ? 'green' : 'blue'}
                  className="flex-1"
                />
                <span className="text-[9.5px] text-slate-400">{placeholderCount} 处待补</span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <Button variant="ghost" size="sm" icon={<Check size={12} />} onClick={adoptAll}>
                  全部采纳
                </Button>
                <Button variant="ghost" size="sm" icon={<RotateCcw size={12} />} onClick={resetAll}>
                  重置
                </Button>
                <Button variant="secondary" size="sm" icon={<Copy size={12} />} onClick={copyResume}>
                  复制全文
                </Button>
                <Button variant="primary" size="sm" icon={<Eye size={12} />} onClick={() => setPreviewOpen(true)}>
                  预览导出
                </Button>
              </div>
            </div>
          </div>

          <div className="space-y-4 bg-slate-50/40 p-4">
            {REWRITE_SEGMENTS.map((segment) => {
              const isAccepted = Boolean(accepted[segment.id])
              return (
                <div
                  key={segment.id}
                  className={cx(
                    'overflow-hidden rounded-xl border bg-white transition-all duration-300',
                    isAccepted ? 'border-emerald-300 shadow-sm' : 'border-line',
                  )}
                >
                  <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-3">
                    <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[9px] font-semibold text-slate-500">
                      {segment.section}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-[12px] font-semibold text-ink">{segment.title}</h3>
                      <p className="mt-1 flex flex-wrap gap-1">
                        {segment.keywords.map((keyword) => (
                          <span
                            key={keyword}
                            className="rounded bg-slate-50 px-1.5 py-0.5 text-[8.5px] text-slate-400 ring-1 ring-line"
                          >
                            {keyword}
                          </span>
                        ))}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant={isAccepted ? 'soft' : 'primary'}
                      icon={isAccepted ? <Check size={12} /> : <Plus size={12} />}
                      onClick={() => toggleSegment(segment.id)}
                      title={isAccepted ? '点击撤销采纳' : '采纳这段改写'}
                      className={cx(isAccepted && 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100')}
                    >
                      {isAccepted ? '已采纳' : '采纳修改'}
                    </Button>
                  </div>

                  <div className="grid md:grid-cols-2">
                    <div className="border-b border-line bg-slate-50/60 p-4 md:border-b-0 md:border-r">
                      <p className="mb-2 flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                        原文
                      </p>
                      <p className="whitespace-pre-line text-[10.5px] leading-5 text-slate-500">{segment.original}</p>
                    </div>
                    <div className="bg-accent-50/25 p-4">
                      <p className="mb-2 flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-accent-600">
                        <Sparkles size={10} />
                        STAR 量化重构
                      </p>
                      <p className="whitespace-pre-line text-[10.5px] leading-5 text-slate-700">
                        {splitPlaceholders(segment.optimized).map((part, index) =>
                          part.startsWith('[') ? (
                            <mark
                              key={`${part}-${index}`}
                              className="rounded bg-amber-100 px-0.5 font-medium text-amber-800"
                            >
                              {part}
                            </mark>
                          ) : (
                            part
                          ),
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 border-t border-line px-4 py-2.5">
                    <span className="flex items-center gap-1 text-[9px] font-medium text-accent-600">
                      <Sparkles size={10} />
                      改动理由
                    </span>
                    {segment.changes.map((change) => (
                      <span key={change} className="rounded bg-slate-50 px-1.5 py-0.5 text-[8.5px] text-slate-500">
                        {change}
                      </span>
                    ))}
                    <span className="ml-auto hidden text-[8.5px] text-slate-400 sm:block">
                      数字必须来自真实数据
                    </span>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-white px-5 py-3.5">
            <p className="text-[10px] text-slate-400">
              采纳后点击「预览导出」，检查占位符是否已替换为真实数据。
            </p>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" icon={<Copy size={12} />} onClick={copyResume}>
                复制 Markdown
              </Button>
              <Button variant="secondary" size="sm" icon={<Download size={12} />} onClick={exportResume}>
                下载 .md
              </Button>
            </div>
          </div>
        </Card>
      </div>

      <Modal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title="导出预览"
        description={`${activeVersion?.name} · ${jd.company} ${jd.title} · 含 ${placeholderCount} 处待补充占位符`}
        footer={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[10px] text-amber-700">
              导出前请把所有 [待补充] 替换为你真实的数据与证据。
            </p>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" icon={<Copy size={12} />} onClick={copyResume}>
                复制全文
              </Button>
              <Button variant="primary" size="sm" icon={<Download size={12} />} onClick={exportResume}>
                下载 Markdown
              </Button>
            </div>
          </div>
        }
      >
        <pre className="whitespace-pre-wrap px-5 py-4 font-mono text-[11px] leading-6 text-slate-600">
          {markdown}
        </pre>
      </Modal>
    </div>
  )
}

function buildMarkdown(
  accepted: Record<string, boolean>,
  jd: { company: string; title: string },
  versionName: string,
) {
  const pick = (id: string) => {
    const segment = SEGMENT_MAP[id]
    return accepted[id] ? segment.optimized : segment.original
  }

  return `# ${PERSONA.name}
${PERSONA.headline} · ${PERSONA.city} · ${PERSONA.phone} · ${PERSONA.email}

> 目标岗位：${jd.company} · ${jd.title} ｜ 版本：${versionName}
> 来源：CareerPilot AI 演示版（示例经历，数据占位符需本人补充）

## 个人优势
${pick('seg-summary')}

## 教育背景
华东师范大学 · 新闻与传播学硕士 ｜ 2024.09 – 2027.06（预计）
上海外国语大学 · 英语语言文学学士 ｜ 2020.09 – 2024.06 ｜ GPA 3.7/4.0（专业前 15%）

## 实习经历
### 字节跳动 · 番茄小说 · 产品运营实习生 ｜ 2026.03 – 2026.08
${pick('seg-bytedance')}

### 智谱 AI · 大模型产品 · 产品经理助理（实习） ｜ 2025.07 – 2025.09
${pick('seg-zhipu')}

### 小红书 · 社区运营实习生 ｜ 2025.01 – 2025.04
${SAMPLE_RESUME_TEXT.split('小红书 · 社区运营实习生 | 2025.01 – 2025.04\n')[1]?.split('\n\n')[0] ?? '负责校园话题运营，策划活动，维护社群日常互动。'}
（注：与 AI 产品主线相关性弱，建议按审计建议删减。）

## 项目经历
### 「AI 面试陪练」小程序 · 产品负责人 ｜ 2025.10 – 2026.01
${pick('seg-project')}

### 校园二手书交易平台 · 用户研究 ｜ 2024.10 – 2024.12
设计并发放 200 份问卷，完成 8 场用户访谈，输出用户画像与需求优先级清单（调研结论已用于功能排序）。

## 技能证书
${pick('seg-skills')}
`
}