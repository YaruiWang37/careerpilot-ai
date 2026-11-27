import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import {
  Bell,
  Check,
  ChevronDown,
  ChevronRight,
  FileText,
  Menu,
  Plus,
  Target,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { keywordsForProfile, JD_PROFILES, matchRate } from '../../data/jobs'
import { cx } from '../../lib/utils'
import type { ViewKey } from '../../types'

const PAGE_LABELS: Record<ViewKey, string> = {
  dashboard: '工作台总览',
  audit: '简历诊断',
  matcher: 'JD 匹配与优化',
  interview: 'AI 模拟面试',
  advisor: '求职锦囊',
}

function useDismiss(ref: React.RefObject<HTMLDivElement | null>, onClose: () => void, active: boolean) {
  useEffect(() => {
    if (!active) return
    const handler = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) onClose()
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [ref, onClose, active])
}

interface SelectorProps {
  open: boolean
  onToggle: () => void
  onClose: () => void
  icon: ReactNode
  label: string
  value: string
  children: ReactNode
  panelWidth?: string
  compactMobile?: boolean
}

function Selector({
  open,
  onToggle,
  onClose,
  icon,
  label,
  value,
  children,
  panelWidth = 'w-80',
  compactMobile = false,
}: SelectorProps) {
  const ref = useRef<HTMLDivElement | null>(null)
  useDismiss(ref, onClose, open)

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={onToggle}
        className={cx(
          'flex h-9 items-center gap-2 rounded-xl border bg-white px-2.5 text-left transition-all duration-200',
          open
            ? 'border-accent-300 ring-2 ring-accent-100'
            : 'border-line hover:border-slate-300 hover:bg-slate-50',
        )}
        aria-expanded={open}
      >
        <span className="text-slate-400">{icon}</span>
        <span className="hidden flex-col leading-tight sm:flex">
          <span className="text-[9px] font-medium uppercase tracking-wide text-slate-400">{label}</span>
          <span className="max-w-[150px] truncate text-[11.5px] font-medium text-slate-700">{value}</span>
        </span>
        <span className={cx('max-w-[92px] truncate text-[11.5px] font-medium text-slate-700 sm:hidden', compactMobile && 'hidden')}>{value}</span>
        <ChevronDown size={13} className={cx('text-slate-400 transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <div
          className={cx(
            'absolute right-0 top-full z-50 mt-2 max-w-[calc(100vw-1.5rem)] animate-scale-in overflow-hidden rounded-2xl border border-line bg-white p-1.5 shadow-pop',
            panelWidth,
          )}
        >
          {children}
        </div>
      )}
    </div>
  )
}

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const {
    view,
    jd,
    jdId,
    setJdId,
    versions,
    activeVersion,
    activeVersionId,
    setActiveVersionId,
    saveVersion,
    notify,
  } = useApp()
  const [open, setOpen] = useState<'jd' | 'version' | null>(null)
  const close = useCallback(() => setOpen(null), [])

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/80 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-3 px-4 lg:px-8">
        <button
          onClick={onMenu}
          className="-ml-1 rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-ink lg:hidden"
          aria-label="打开导航"
        >
          <Menu size={19} />
        </button>

        <div className="hidden items-center gap-2 text-xs text-slate-400 md:flex">
          <span>求职工作台</span>
          <ChevronRight size={12} />
          <span className="font-medium text-slate-700">{PAGE_LABELS[view]}</span>
        </div>
        <div className="hidden text-sm font-semibold text-ink sm:block md:hidden">{PAGE_LABELS[view]}</div>

        <div className="ml-auto flex items-center gap-2">
          <div className="mr-1 hidden items-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50/70 px-2.5 py-1 text-[10.5px] font-medium text-emerald-700 xl:flex">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
            </span>
            AI 引擎在线
          </div>

          <Selector
            open={open === 'jd'}
            onToggle={() => setOpen(open === 'jd' ? null : 'jd')}
            onClose={close}
            icon={<Target size={15} />}
            label="目标岗位"
            value={jd.shortTitle}
          >
            <p className="px-2.5 pb-1.5 pt-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              切换目标岗位
            </p>
            <div className="space-y-0.5">
              {JD_PROFILES.map((profile) => {
                const keywords = keywordsForProfile(profile)
                const rate = matchRate(keywords.hits, keywords.gaps)
                const active = profile.id === jdId
                return (
                  <button
                    key={profile.id}
                    onClick={() => {
                      setJdId(profile.id)
                      close()
                      if (!active) notify(`已切换目标岗位：${profile.company} · ${profile.title}`, 'blue')
                    }}
                    className={cx(
                      'flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left transition-colors',
                      active ? 'bg-accent-50/70' : 'hover:bg-slate-50',
                    )}
                  >
                    <span
                      className={cx(
                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold',
                        profile.logoClass,
                      )}
                    >
                      {profile.logo}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5">
                        <span className="truncate text-xs font-semibold text-ink">{profile.title}</span>
                        {active && <Check size={12} className="shrink-0 text-accent-600" />}
                      </span>
                      <span className="block truncate text-[10.5px] text-slate-400">
                        {profile.company} · {profile.meta.city} · 截止 {profile.meta.deadline}
                      </span>
                    </span>
                    <span className="shrink-0 rounded-md bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 ring-1 ring-line">
                      {rate}%
                    </span>
                  </button>
                )
              })}
            </div>
            <div className="mt-1 border-t border-line px-2.5 py-2 text-[10px] leading-4 text-slate-400">
              匹配度为关键词覆盖率演示值，不代表录用概率。
            </div>
          </Selector>

          <Selector
            open={open === 'version'}
            onToggle={() => setOpen(open === 'version' ? null : 'version')}
            onClose={close}
            icon={<FileText size={15} />}
            label="简历版本"
            value={activeVersion?.name ?? '未选择'}
            panelWidth="w-72"
            compactMobile
          >
            <p className="px-2.5 pb-1.5 pt-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              定制化简历版本
            </p>
            <div className="max-h-64 space-y-0.5 overflow-y-auto scrollbar-thin">
              {versions.map((version) => {
                const active = version.id === activeVersionId
                return (
                  <button
                    key={version.id}
                    onClick={() => {
                      setActiveVersionId(version.id)
                      close()
                      if (!active) notify(`已切换到「${version.name}」`, 'blue')
                    }}
                    className={cx(
                      'flex w-full items-center gap-2 rounded-xl px-2 py-2 text-left transition-colors',
                      active ? 'bg-accent-50/70' : 'hover:bg-slate-50',
                    )}
                  >
                    <span
                      className={cx(
                        'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg',
                        active ? 'bg-accent-600 text-white' : 'bg-slate-100 text-slate-400',
                      )}
                    >
                      <FileText size={13} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[12px] font-medium text-ink">{version.name}</span>
                      <span className="block text-[10px] text-slate-400">更新于 {version.updatedAt}</span>
                    </span>
                    {active && <Check size={13} className="shrink-0 text-accent-600" />}
                  </button>
                )
              })}
            </div>
            <button
              onClick={() => {
                saveVersion()
                close()
              }}
              className="mt-1 flex w-full items-center gap-2 rounded-xl border border-dashed border-line px-2.5 py-2 text-[11.5px] font-medium text-slate-500 transition-colors hover:border-accent-200 hover:bg-accent-50/50 hover:text-accent-700"
            >
              <Plus size={13} />
              保存当前为新版本
            </button>
          </Selector>

          <button
            onClick={() =>
              notify('2 条新提醒：小红书岗位 12.08 截止 · 本周还差 1 场模拟面试', 'amber')
            }
            className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-white text-slate-400 transition-colors hover:bg-slate-50 hover:text-ink"
            aria-label="通知"
          >
            <Bell size={16} />
            <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full border border-white bg-amber-500" />
          </button>

          <div className="hidden h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-accent-500 to-violet-500 text-[11px] font-semibold text-white sm:flex">
            林
          </div>
        </div>
      </div>
    </header>
  )
}