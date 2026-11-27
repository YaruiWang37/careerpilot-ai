import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { ResumeVersion, RoadmapPhase, ToastItem, Tone, ViewKey } from '../types'
import { JD_PROFILES } from '../data/jobs'
import { INITIAL_VERSIONS } from '../data/resume'
import { ROADMAP_PHASES } from '../data/roadmap'
import { uid } from '../lib/utils'

interface AppContextValue {
  view: ViewKey
  navigate: (view: ViewKey) => void
  jdId: string
  setJdId: (id: string) => void
  jd: (typeof JD_PROFILES)[number]
  versions: ResumeVersion[]
  activeVersionId: string
  setActiveVersionId: (id: string) => void
  activeVersion: ResumeVersion
  saveVersion: () => void
  roadmap: RoadmapPhase[]
  toggleTask: (phaseId: string, taskId: string) => void
  roadmapDone: number
  roadmapTotal: number
  interviewsDone: number
  incrementInterviews: () => void
  pendingIssues: number
  notify: (message: string, tone?: Tone) => void
  toasts: ToastItem[]
}

const AppContext = createContext<AppContextValue | null>(null)

const STORAGE_KEYS = {
  jd: 'careerpilot.jd',
  version: 'careerpilot.version',
  versions: 'careerpilot.versions',
  roadmap: 'careerpilot.roadmap',
  interviews: 'careerpilot.interviews',
}

function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function readStoredString(key: string, fallback: string) {
  try {
    return localStorage.getItem(key) ?? fallback
  } catch {
    return fallback
  }
}

const VIEW_KEYS: ViewKey[] = ['dashboard', 'audit', 'matcher', 'interview', 'advisor']

function readHashView(): ViewKey {
  const hash = window.location.hash.replace('#', '')
  return (VIEW_KEYS as string[]).includes(hash) ? (hash as ViewKey) : 'dashboard'
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [view, setView] = useState<ViewKey>(readHashView)
  const [jdId, setJdIdState] = useState(() => {
    const stored = readStoredString(STORAGE_KEYS.jd, JD_PROFILES[0].id)
    return JD_PROFILES.some((item) => item.id === stored) ? stored : JD_PROFILES[0].id
  })
  const [versions, setVersions] = useState<ResumeVersion[]>(() =>
    readStored<ResumeVersion[]>(STORAGE_KEYS.versions, INITIAL_VERSIONS),
  )
  const [activeVersionId, setActiveVersionIdState] = useState(() =>
    readStoredString(STORAGE_KEYS.version, INITIAL_VERSIONS[0].id),
  )
  const [roadmap, setRoadmap] = useState<RoadmapPhase[]>(() =>
    readStored<RoadmapPhase[]>(STORAGE_KEYS.roadmap, ROADMAP_PHASES),
  )
  const [interviewsDone, setInterviewsDone] = useState(() =>
    readStored<number>(STORAGE_KEYS.interviews, 2),
  )
  const [toasts, setToasts] = useState<ToastItem[]>([])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.jd, jdId)
    } catch {
      /* ignore */
    }
  }, [jdId])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.version, activeVersionId)
    } catch {
      /* ignore */
    }
  }, [activeVersionId])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.versions, JSON.stringify(versions))
    } catch {
      /* ignore */
    }
  }, [versions])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.roadmap, JSON.stringify(roadmap))
    } catch {
      /* ignore */
    }
  }, [roadmap])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.interviews, JSON.stringify(interviewsDone))
    } catch {
      /* ignore */
    }
  }, [interviewsDone])

  const notify = useCallback((message: string, tone: Tone = 'blue') => {
    const item: ToastItem = { id: uid('toast'), message, tone }
    setToasts((current) => [...current.slice(-2), item])
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== item.id))
    }, 3200)
  }, [])

  const navigate = useCallback((next: ViewKey) => {
    setView(next)
    if (window.location.hash !== `#${next}`) {
      window.history.pushState(null, '', `#${next}`)
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  useEffect(() => {
    const onHashChange = () => setView(readHashView())
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const setJdId = useCallback((id: string) => {
    setJdIdState(id)
  }, [])

  const setActiveVersionId = useCallback((id: string) => {
    setActiveVersionIdState(id)
  }, [])

  const saveVersion = useCallback(() => {
    const maxMinor = versions.reduce((max, item) => {
      const match = item.roleTag === 'ai-pm' ? item.name.match(/v2\.(\d+)/) : null
      return match ? Math.max(max, Number(match[1])) : max
    }, 2)
    const next: ResumeVersion = {
      id: uid('ver'),
      name: `AI 产品经理 · 定制版 v2.${maxMinor + 1}`,
      roleTag: 'ai-pm',
      updatedAt: '刚刚',
    }
    setVersions((current) => [next, ...current])
    setActiveVersionIdState(next.id)
    notify(`已保存新版本「${next.name}」，可在顶部版本切换器中查看`, 'green')
  }, [versions, notify])

  const toggleTask = useCallback((phaseId: string, taskId: string) => {
    setRoadmap((current) =>
      current.map((phase) =>
        phase.id === phaseId
          ? {
              ...phase,
              tasks: phase.tasks.map((task) =>
                task.id === taskId ? { ...task, done: !task.done } : task,
              ),
            }
          : phase,
      ),
    )
  }, [])

  const incrementInterviews = useCallback(() => {
    setInterviewsDone((current) => current + 1)
  }, [])

  const jd = useMemo(
    () => JD_PROFILES.find((item) => item.id === jdId) ?? JD_PROFILES[0],
    [jdId],
  )

  const activeVersion = useMemo(
    () => versions.find((item) => item.id === activeVersionId) ?? versions[0],
    [versions, activeVersionId],
  )

  const roadmapDone = useMemo(
    () => roadmap.reduce((sum, phase) => sum + phase.tasks.filter((task) => task.done).length, 0),
    [roadmap],
  )
  const roadmapTotal = useMemo(
    () => roadmap.reduce((sum, phase) => sum + phase.tasks.length, 0),
    [roadmap],
  )

  const value: AppContextValue = {
    view,
    navigate,
    jdId,
    setJdId,
    jd,
    versions,
    activeVersionId,
    setActiveVersionId,
    activeVersion,
    saveVersion,
    roadmap,
    toggleTask,
    roadmapDone,
    roadmapTotal,
    interviewsDone,
    incrementInterviews,
    pendingIssues: 7,
    notify,
    toasts,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp must be used within AppProvider')
  return context
}