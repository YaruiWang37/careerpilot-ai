import { useMemo, useState } from 'react'
import {
  Check,
  Copy,
  Lightbulb,
  MessageCircle,
  Pencil,
  Plus,
  RotateCcw,
  Scale,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  TrendingUp,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card, SectionHeading } from '../components/ui/Card'
import { PageHeader } from '../components/ui/PageHeader'
import {
  INITIAL_OFFERS,
  NEGOTIATION_SCRIPTS,
  PITFALLS,
  WEIGHT_PRESETS,
  type WeightKey,
} from '../data/advisor'
import { copyText, cx, uid } from '../lib/utils'
import type { Offer } from '../types'

const DEFAULT_WEIGHTS: Record<WeightKey, number> = {
  salary: WEIGHT_PRESETS.balanced.salary,
  growth: WEIGHT_PRESETS.balanced.growth,
  moat: WEIGHT_PRESETS.balanced.moat,
  wlb: WEIGHT_PRESETS.balanced.wlb,
}

const WEIGHT_ROWS: Array<{ key: WeightKey; label: string; hint: string }> = [
  { key: 'salary', label: '薪资 / 总包', hint: '按年度总包折算，不只看 base' },
  { key: 'growth', label: '成长空间', hint: '业务增速、团队资源与晋升通道' },
  { key: 'moat', label: '业务壁垒', hint: '业务护城河与岗位稀缺性' },
  { key: 'wlb', label: '城市 / WLB', hint: '城市成本、通勤与工作节奏' },
]

const OFFER_ACCENTS = [
  'bg-accent-600 text-white',
  'bg-violet-500 text-white',
  'bg-emerald-500 text-white',
  'bg-amber-500 text-white',
]

export function Advisor() {
  const { notify } = useApp()
  const [offers, setOffers] = useState<Offer[]>(INITIAL_OFFERS)
  const [weights, setWeights] = useState<Record<WeightKey, number>>(DEFAULT_WEIGHTS)
  const [editingId, setEditingId] = useState<string | null>(null)

  const totalWeight = WEIGHT_ROWS.reduce((sum, row) => sum + weights[row.key], 0)
  const maxAnnual = Math.max(...offers.map((offer) => offer.annual), 1)

  const scored = useMemo(
    () =>
      offers.map((offer) => {
        const salaryScore = (offer.annual / maxAnnual) * 100
        const total =
          totalWeight === 0
            ? 0
            : (salaryScore * weights.salary +
                offer.growth * weights.growth +
                offer.moat * weights.moat +
                offer.wlb * weights.wlb) /
              totalWeight
        return { ...offer, salaryScore, total }
      }),
    [offers, weights, maxAnnual, totalWeight],
  )

  const ranked = [...scored].sort((a, b) => b.total - a.total)
  const best = totalWeight === 0 ? null : ranked[0]
  const runnerUp = ranked[1]

  const updateOffer = (id: string, patch: Partial<Offer>) => {
    setOffers((current) => current.map((offer) => (offer.id === id ? { ...offer, ...patch } : offer)))
  }

  const addOffer = () => {
    const id = uid('offer')
    const custom: Offer = {
      id,
      company: '自定义公司',
      role: '产品经理',
      city: '城市',
      annual: 26,
      growth: 70,
      moat: 65,
      wlb: 60,
      note: '点击编辑按钮，填入真实 Offer 信息',
      custom: true,
    }
    setOffers((current) => [...current, custom])
    setEditingId(id)
    notify('已新增一个自定义 Offer，填写真实数字后会自动参与对比', 'green')
  }

  const removeOffer = (id: string) => {
    setOffers((current) => current.filter((offer) => offer.id !== id))
    if (editingId === id) setEditingId(null)
    notify('已删除该 Offer', 'slate')
  }

  const resetWeights = () => {
    setWeights(DEFAULT_WEIGHTS)
    notify('已恢复均衡权重：薪资 40 / 成长 25 / 壁垒 20 / WLB 15', 'blue')
  }

  const applyPreset = (key: keyof typeof WEIGHT_PRESETS) => {
    const preset = WEIGHT_PRESETS[key]
    setWeights({ salary: preset.salary, growth: preset.growth, moat: preset.moat, wlb: preset.wlb })
    notify(`已应用「${preset.label}」权重预设`, 'blue')
  }

  const exportConclusion = async () => {
    if (!best) {
      notify('请至少为一个维度设置权重，再导出对比结论', 'amber')
      return
    }
    const text = `【Offer 对比结论 · CareerPilot AI】
权重设置：薪资 ${weights.salary} · 成长 ${weights.growth} · 壁垒 ${weights.moat} · WLB ${weights.wlb}
${ranked
  .map(
    (offer, index) =>
      `${index + 1}. ${offer.company} · ${offer.role}｜年包 ${offer.annual} 万｜综合决策分 ${offer.total.toFixed(1)}`,
  )
  .join('\n')}
当前推荐：${best.company}（${best.role}）
说明：决策分为个人权重下的相对参考，不代表录用概率与真实薪资承诺。`
    const ok = await copyText(text)
    notify(ok ? '对比结论已复制，可粘贴到决策笔记中' : '复制失败，请重试', ok ? 'green' : 'red')
  }

  const copyScript = async (title: string, script: string) => {
    const ok = await copyText(script)
    notify(
      ok ? `已复制「${title}」话术，记得替换 [占位符] 为真实信息` : '复制失败，请重试',
      ok ? 'green' : 'red',
    )
  }

  return (
    <div>
      <PageHeader
        eyebrow={
          <>
            <Lightbulb size={12} />
            Offer 决策 · 薪资谈判 · 风险提示
          </>
        }
        title="求职锦囊与 Offer 对比"
        description="把「感觉哪个好」变成可解释的决策。权重由你定，数字来自真实 Offer；不虚构竞争条件，也不预测录用。"
        actions={
          <>
            <Button variant="secondary" icon={<Copy size={14} />} onClick={exportConclusion}>
              导出对比结论
            </Button>
          </>
        }
      />

      <div className="grid gap-5 xl:grid-cols-[1fr_308px]">
        <Card className="p-5">
          <SectionHeading
            icon={<Scale size={17} />}
            title="Offer 多维对比"
            description="编辑数字、调整权重，实时计算相对决策分"
            action={
              <Button variant="secondary" size="sm" icon={<Plus size={13} />} onClick={addOffer}>
                新增 Offer
              </Button>
            }
          />
          <div className="mt-4 grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
            {scored.map((offer) => {
              const original = offers.find((item) => item.id === offer.id)
              if (!original) return null
              const isBest = best?.id === offer.id
              const editing = editingId === offer.id
              const accent = OFFER_ACCENTS[offers.findIndex((item) => item.id === offer.id) % OFFER_ACCENTS.length]
              return (
                <div
                  key={offer.id}
                  className={cx(
                    'relative flex flex-col rounded-xl border p-3.5 transition-all duration-300',
                    isBest
                      ? 'border-accent-300 bg-accent-50/30 shadow-lift'
                      : 'border-line bg-white hover:border-slate-300',
                  )}
                >
                  <div className="flex items-start gap-2.5">
                    <span className={cx('flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold', accent)}>
                      {(offer.company || '公')[0]}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1">
                        <span className="truncate text-[12px] font-semibold text-ink">{offer.company}</span>
                        {isBest && (
                          <span className="rounded bg-accent-600 px-1 py-0.5 text-[8px] font-semibold text-white">
                            推荐
                          </span>
                        )}
                      </div>
                      <p className="truncate text-[9.5px] text-slate-400">
                        {offer.role} · {offer.city}
                      </p>
                    </div>
                    <button
                      onClick={() => setEditingId(editing ? null : offer.id)}
                      className={cx(
                        'rounded-md p-1 transition-colors',
                        editing ? 'bg-accent-50 text-accent-600' : 'text-slate-300 hover:bg-slate-50 hover:text-slate-500',
                      )}
                      aria-label={editing ? '完成编辑' : '编辑 Offer'}
                    >
                      {editing ? <Check size={13} /> : <Pencil size={12} />}
                    </button>
                  </div>

                  {editing ? (
                    <div className="mt-3 space-y-2">
                      <div className="grid grid-cols-2 gap-2">
                        <label className="block">
                          <span className="text-[8.5px] text-slate-400">公司</span>
                          <input
                            value={offer.company}
                            onChange={(event) => updateOffer(offer.id, { company: event.target.value })}
                            className="mt-0.5 w-full rounded-md border border-line bg-white px-2 py-1 text-[10.5px] text-slate-700 outline-none focus:border-accent-300 focus:ring-1 focus:ring-accent-100"
                          />
                        </label>
                        <label className="block">
                          <span className="text-[8.5px] text-slate-400">岗位</span>
                          <input
                            value={offer.role}
                            onChange={(event) => updateOffer(offer.id, { role: event.target.value })}
                            className="mt-0.5 w-full rounded-md border border-line bg-white px-2 py-1 text-[10.5px] text-slate-700 outline-none focus:border-accent-300 focus:ring-1 focus:ring-accent-100"
                          />
                        </label>
                        <label className="block">
                          <span className="text-[8.5px] text-slate-400">城市</span>
                          <input
                            value={offer.city}
                            onChange={(event) => updateOffer(offer.id, { city: event.target.value })}
                            className="mt-0.5 w-full rounded-md border border-line bg-white px-2 py-1 text-[10.5px] text-slate-700 outline-none focus:border-accent-300 focus:ring-1 focus:ring-accent-100"
                          />
                        </label>
                        <label className="block">
                          <span className="text-[8.5px] text-slate-400">年包（万）</span>
                          <input
                            type="number"
                            min={0}
                            value={offer.annual}
                            onChange={(event) =>
                              updateOffer(offer.id, { annual: Math.max(0, Number(event.target.value) || 0) })
                            }
                            className="mt-0.5 w-full rounded-md border border-line bg-white px-2 py-1 text-[10.5px] font-semibold text-slate-700 outline-none focus:border-accent-300 focus:ring-1 focus:ring-accent-100"
                          />
                        </label>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5">
                        {(
                          [
                            { key: 'growth', label: '成长' },
                            { key: 'moat', label: '壁垒' },
                            { key: 'wlb', label: 'WLB' },
                          ] as Array<{ key: 'growth' | 'moat' | 'wlb'; label: string }>
                        ).map((field) => (
                          <label key={field.key} className="block">
                            <span className="text-[8.5px] text-slate-400">{field.label}</span>
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={offer[field.key]}
                              onChange={(event) =>
                                updateOffer(offer.id, {
                                  [field.key]: Math.min(100, Math.max(0, Number(event.target.value) || 0)),
                                })
                              }
                              className="mt-0.5 w-full rounded-md border border-line bg-white px-1.5 py-1 text-[10.5px] text-slate-700 outline-none focus:border-accent-300 focus:ring-1 focus:ring-accent-100"
                            />
                          </label>
                        ))}
                      </div>
                      {original.custom && (
                        <button
                          onClick={() => removeOffer(offer.id)}
                          className="flex items-center gap-1 text-[9px] text-red-400 transition-colors hover:text-red-500"
                        >
                          <Trash2 size={10} />
                          删除这个 Offer
                        </button>
                      )}
                    </div>
                  ) : (
                    <>
                      <div className="mt-3 flex items-baseline gap-1">
                        <span className="text-[11px] font-medium text-slate-400">¥</span>
                        <span className="text-[26px] font-semibold leading-8 tracking-tight text-ink">
                          {offer.annual}
                        </span>
                        <span className="text-[9.5px] text-slate-400">万 / 年</span>
                      </div>
                      <div className="mt-3 space-y-1.5">
                        {[
                          { label: '成长空间', value: offer.growth, color: 'bg-accent-500' },
                          { label: '业务壁垒', value: offer.moat, color: 'bg-violet-500' },
                          { label: '城市 / WLB', value: offer.wlb, color: 'bg-emerald-500' },
                        ].map((metric) => (
                          <div key={metric.label} className="flex items-center gap-2">
                            <span className="w-14 shrink-0 text-[8.5px] text-slate-400">{metric.label}</span>
                            <div className="h-1 flex-1 overflow-hidden rounded-full bg-slate-100">
                              <div className={cx('h-full rounded-full', metric.color)} style={{ width: `${metric.value}%` }} />
                            </div>
                            <span className="w-5 shrink-0 text-right text-[8.5px] font-medium text-slate-500">
                              {metric.value}
                            </span>
                          </div>
                        ))}
                      </div>
                      <p className="mt-2 line-clamp-1 text-[8.5px] text-slate-400">{offer.note}</p>
                      <div className="mt-3 flex items-end justify-between border-t border-line pt-2">
                        <span className="text-[8.5px] text-slate-400">综合决策分</span>
                        <span className={cx('text-lg font-semibold leading-6', isBest ? 'text-accent-600' : 'text-ink')}>
                          {offer.total.toFixed(1)}
                        </span>
                      </div>
                    </>
                  )}
                </div>
              )
            })}
            <button
              onClick={addOffer}
              className="flex min-h-[196px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50/30 p-4 text-slate-400 transition-all hover:border-accent-300 hover:bg-accent-50/30 hover:text-accent-600"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-current">
                <Plus size={15} />
              </span>
              <span className="text-[10.5px] font-medium">新增 Offer</span>
              <span className="text-[8.5px]">填入公司、年包与维度评分</span>
            </button>
          </div>
          <p className="mt-3 text-[9px] leading-4 text-slate-400">
            决策分 = Σ（维度得分 × 权重）/ 权重总和；薪资按最高年包归一化。分数只反映你设定的偏好，不代表录用概率。
          </p>
        </Card>

        <div className="space-y-5">
          <Card className="p-5 xl:sticky xl:top-20">
            <SectionHeading
              icon={<SlidersHorizontal size={17} />}
              title="权重计算器"
              description="你的偏好决定最终推荐"
              action={
                <button
                  onClick={resetWeights}
                  className="flex items-center gap-1 text-[9.5px] text-slate-400 transition-colors hover:text-ink"
                >
                  <RotateCcw size={11} />
                  重置
                </button>
              }
            />
            <div className="mt-3 grid grid-cols-3 gap-1.5">
              {(Object.keys(WEIGHT_PRESETS) as Array<keyof typeof WEIGHT_PRESETS>).map((key) => {
                const preset = WEIGHT_PRESETS[key]
                const active =
                  weights.salary === preset.salary &&
                  weights.growth === preset.growth &&
                  weights.moat === preset.moat &&
                  weights.wlb === preset.wlb
                return (
                  <button
                    key={key}
                    onClick={() => applyPreset(key)}
                    className={cx(
                      'rounded-lg border px-1.5 py-1.5 text-[9px] font-medium transition-colors',
                      active
                        ? 'border-ink bg-ink text-white'
                        : 'border-line bg-white text-slate-500 hover:border-slate-300 hover:text-ink',
                    )}
                  >
                    {preset.label}
                  </button>
                )
              })}
            </div>
            <div className="mt-4 space-y-3.5">
              {WEIGHT_ROWS.map((row) => (
                <div key={row.key}>
                  <div className="flex items-center justify-between">
                    <span className="text-[10.5px] font-medium text-slate-600">{row.label}</span>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[9.5px] font-semibold text-slate-600">
                      {weights[row.key]}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={60}
                    step={5}
                    value={weights[row.key]}
                    onChange={(event) =>
                      setWeights((current) => ({ ...current, [row.key]: Number(event.target.value) }))
                    }
                    className="mt-1.5 w-full"
                    aria-label={row.label}
                  />
                  <p className="mt-1 text-[8.5px] text-slate-400">{row.hint}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-xl border border-line bg-slate-50/70 p-3">
              <div className="flex items-center gap-1.5 text-[9.5px] font-semibold text-slate-600">
                <Sparkles size={11} className="text-accent-600" />
                决策参考
              </div>
              {best ? (
                <>
                  <p className="mt-1.5 text-[10px] leading-5 text-slate-500">
                    当前权重下，
                    <span className="font-semibold text-ink">「{best.company}」</span>
                    综合得分最高（{best.total.toFixed(1)}），
                    {runnerUp && `领先第二名 ${(best.total - runnerUp.total).toFixed(1)} 分。`}
                  </p>
                  <p className="mt-1 text-[9px] leading-4 text-slate-400">
                    {weights.wlb >= 30
                      ? '你把生活节奏看得很重，建议再确认团队的实际工作强度与通勤时间。'
                      : '如果未来更看重成长，可切到「成长优先」预设观察排序变化。'}
                  </p>
                </>
              ) : (
                <p className="mt-1.5 text-[10px] leading-5 text-amber-700">
                  当前所有权重为 0，请至少为一个维度设置权重。
                </p>
              )}
            </div>
            <Button variant="secondary" size="sm" className="mt-3 w-full" icon={<Copy size={12} />} onClick={exportConclusion}>
              复制对比结论
            </Button>
          </Card>
        </div>
      </div>

      <div className="mt-5">
        <SectionHeading
          icon={<MessageCircle size={17} />}
          title="薪资谈判话术"
          description="不卑不亢、留有余地；所有 [方括号] 都需替换为你的真实信息"
          action={<Badge tone="slate">3 个高频场景</Badge>}
        />
        <div className="mt-3 grid gap-4 md:grid-cols-3">
          {NEGOTIATION_SCRIPTS.map((script) => (
            <Card key={script.id} className="flex flex-col p-4" hover>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[9px] font-medium text-slate-400">{script.situation}</span>
                  <h3 className="mt-1 text-[12px] font-semibold text-ink">{script.title}</h3>
                </div>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-accent-50 text-accent-600">
                  <MessageCircle size={13} />
                </span>
              </div>
              <p className="mt-3 flex-1 rounded-xl bg-slate-50 p-3 text-[10.5px] leading-5 text-slate-600">
                {script.script.split(/(\[[^\]]+\])/g).map((part, index) =>
                  part.startsWith('[') ? (
                    <mark key={`${part}-${index}`} className="rounded bg-amber-100 px-0.5 font-medium text-amber-800">
                      {part}
                    </mark>
                  ) : (
                    part
                  ),
                )}
              </p>
              <Button
                variant="ghost"
                size="sm"
                className="mt-2 self-start px-2"
                icon={<Copy size={12} />}
                onClick={() => copyScript(script.title, script.script)}
              >
                复制话术
              </Button>
            </Card>
          ))}
        </div>
      </div>

      <div className="mt-5">
        <SectionHeading
          icon={<ShieldAlert size={17} />}
          title="避坑指南"
          description="求职中真正会让你吃亏的，往往不是能力，而是信息差"
          action={
            <Badge tone="amber">
              <TrendingUp size={11} /> 建议收藏
            </Badge>
          }
        />
        <div className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {PITFALLS.map((pitfall, index) => (
            <Card key={pitfall.id} className="flex flex-col p-4" hover>
              <div className="flex items-center justify-between">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 text-[10px] font-semibold text-amber-600">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <Badge tone={index === 2 ? 'red' : 'slate'}>{pitfall.tag}</Badge>
              </div>
              <h3 className="mt-3 text-[12px] font-semibold text-ink">{pitfall.title}</h3>
              <p className="mt-1.5 flex-1 text-[10px] leading-5 text-slate-500">{pitfall.body}</p>
              <div className="mt-3 flex items-start gap-1.5 border-t border-line pt-2.5">
                <Lightbulb size={11} className="mt-0.5 shrink-0 text-amber-500" />
                <p className="text-[9px] leading-4 text-slate-400">{pitfall.action}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>

      <div className="mt-5 flex flex-col items-start justify-between gap-2 rounded-xl border border-line bg-white px-4 py-3 sm:flex-row sm:items-center">
        <p className="flex items-start gap-2 text-[10px] leading-5 text-slate-500">
          <ShieldAlert size={13} className="mt-0.5 shrink-0 text-amber-500" />
          红线提醒：不虚构技能、不编造数字、不伪造竞争 Offer。背调与深挖终会暴露，真实证据才是长期筹码。
        </p>
        <Badge tone="green">
          <Check size={11} /> 方法论已内嵌
        </Badge>
      </div>
    </div>
  )
}