import {
  BriefcaseBusiness,
  Check,
  ChevronDown,
  FileSearch,
  LayoutDashboard,
  MessagesSquare,
  MoreHorizontal,
  Navigation,
  Sparkles,
  Target,
  X,
} from 'lucide-react'
import type { ViewKey } from '../../types'
import { useApp } from '../../context/AppContext'
import { cx } from '../../lib/utils'

const NAV_ITEMS: Array<{ key: ViewKey; label: string; icon: typeof LayoutDashboard; hint?: string }> = [
  { key: 'dashboard', label: '工作台总览', icon: LayoutDashboard },
  { key: 'audit', label: '简历诊断', icon: FileSearch, hint: '3' },
  { key: 'matcher', label: 'JD 匹配与优化', icon: Target },
  { key: 'interview', label: 'AI 模拟面试', icon: MessagesSquare },
  { key: 'advisor', label: '求职锦囊', icon: BriefcaseBusiness },
]

interface SidebarProps {
  open: boolean
  onClose: () => void
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const { view, navigate } = useApp()

  const go = (key: ViewKey) => {
    navigate(key)
    onClose()
  }

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-ink/30 backdrop-blur-[2px] lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        className={cx(
          'fixed inset-y-0 left-0 z-50 flex w-[248px] flex-col border-r border-line bg-white transition-transform duration-300 lg:translate-x-0',
          open ? 'translate-x-0 shadow-pop lg:shadow-none' : '-translate-x-full',
        )}
      >
        <div className="flex h-16 shrink-0 items-center justify-between px-5">
          <button
            onClick={() => go('dashboard')}
            className="flex items-center gap-2.5 rounded-lg"
            aria-label="返回工作台"
          >
            <div className="relative flex h-8 w-8 items-center justify-center rounded-[10px] bg-ink shadow-sm">
              <Navigation size={16} className="-rotate-12 text-white" fill="currentColor" fillOpacity={0.15} />
              <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full border border-white bg-accent-500" />
            </div>
            <div className="flex flex-col items-start leading-none">
              <div className="flex items-center gap-1.5">
                <span className="text-[15px] font-semibold tracking-tight text-ink">CareerPilot</span>
                <span className="rounded bg-accent-50 px-1 py-0.5 text-[9px] font-bold tracking-wide text-accent-600">
                  AI
                </span>
              </div>
              <span className="mt-1 text-[10px] tracking-wide text-slate-400">智能求职副驾驶</span>
            </div>
          </button>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-ink lg:hidden"
            aria-label="关闭导航"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 pt-4 scrollbar-thin">
          <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
            工作区
          </p>
          <div className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const active = view === item.key
              const Icon = item.icon
              return (
                <button
                  key={item.key}
                  onClick={() => go(item.key)}
                  className={cx(
                    'group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all duration-200',
                    active
                      ? 'bg-ink text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-ink',
                  )}
                >
                  <Icon
                    size={17}
                    strokeWidth={1.9}
                    className={cx(
                      'transition-colors',
                      active ? 'text-sky-300' : 'text-slate-400 group-hover:text-slate-600',
                    )}
                  />
                  <span className="flex-1 text-left">{item.label}</span>
                  {item.hint && (
                    <span
                      className={cx(
                        'flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[10px] font-semibold',
                        active ? 'bg-white/15 text-white' : 'bg-amber-50 text-amber-700',
                      )}
                    >
                      {item.hint}
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          <div className="mb-2 mt-7 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
            方法论
          </div>
          <div className="mx-1 rounded-xl border border-accent-100 bg-gradient-to-br from-accent-50/80 to-white p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-accent-700">
              <Sparkles size={13} />
              四条红线已内嵌
            </div>
            <ul className="mt-2 space-y-1.5 text-[11px] leading-4 text-slate-500">
              {['不编造技能与数字', '不给「录用概率」', '双视角独立评审', '四色证据审计'].map((text) => (
                <li key={text} className="flex items-start gap-1.5">
                  <Check size={11} className="mt-0.5 shrink-0 text-accent-500" />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        <div className="border-t border-line p-3">
          <button className="flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left transition-colors hover:bg-slate-50">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-accent-500 to-violet-500 text-xs font-semibold text-white">
              林
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-[12.5px] font-medium text-ink">林知遥</span>
                <span className="rounded bg-slate-100 px-1 py-px text-[9px] font-medium text-slate-500">2027 届</span>
              </div>
              <p className="truncate text-[10.5px] text-slate-400">AI 产品经理 · 求职中</p>
            </div>
            <MoreHorizontal size={15} className="text-slate-300" />
          </button>
          <div className="mt-1 flex items-center justify-between px-2.5 text-[10px] text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
              </span>
              AI 引擎就绪
            </span>
            <span className="flex items-center gap-0.5">
              本地演示 <ChevronDown size={10} />
            </span>
          </div>
        </div>
      </aside>
    </>
  )
}