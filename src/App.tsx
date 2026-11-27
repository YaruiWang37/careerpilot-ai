import { useState } from 'react'
import { AppProvider, useApp } from './context/AppContext'
import { Sidebar } from './components/layout/Sidebar'
import { Topbar } from './components/layout/Topbar'
import { Toasts } from './components/ui/Toasts'
import { Dashboard } from './pages/Dashboard'
import { ResumeAudit } from './pages/ResumeAudit'
import { JdMatcher } from './pages/JdMatcher'
import { MockInterview } from './pages/MockInterview'
import { Advisor } from './pages/Advisor'

function Shell() {
  const { view } = useApp()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-canvas">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="flex min-h-screen flex-col lg:pl-[248px]">
        <Topbar onMenu={() => setMenuOpen(true)} />
        <main className="mx-auto w-full max-w-[1420px] flex-1 px-4 py-6 lg:px-8 lg:py-7">
          {view === 'dashboard' && <Dashboard />}
          {view === 'audit' && <ResumeAudit />}
          {view === 'matcher' && <JdMatcher />}
          {view === 'interview' && <MockInterview />}
          {view === 'advisor' && <Advisor />}
        </main>
        <footer className="mx-auto flex w-full max-w-[1420px] flex-col items-start justify-between gap-1.5 border-t border-line px-4 py-4 text-[10px] text-slate-400 sm:flex-row sm:items-center lg:px-8">
          <span>CareerPilot AI · 智能求职副驾驶 · 本地演示版</span>
          <span>不编造技能与数字 · 不输出录用概率 · 数据仅保存在你的浏览器</span>
        </footer>
      </div>
      <Toasts />
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  )
}