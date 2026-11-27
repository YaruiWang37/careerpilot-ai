export type ViewKey = 'dashboard' | 'audit' | 'matcher' | 'interview' | 'advisor'

export type Tone = 'blue' | 'green' | 'amber' | 'orange' | 'red' | 'slate' | 'violet' | 'dark'

export type EvidenceLevel = 'strong' | 'quantify' | 'caution' | 'unsupported'

export interface ResumeVersion {
  id: string
  name: string
  roleTag: string
  updatedAt: string
}

export interface AuditDimension {
  label: string
  shortLabel: string
  value: number
  benchmark: number
}

export interface ScoreItem {
  label: string
  score: number
  note: string
}

export interface Scorecard {
  id: 'hr' | 'manager'
  title: string
  subtitle: string
  score: number
  items: ScoreItem[]
  verdict: string
}

export interface EvidenceItem {
  id: string
  org: string
  role: string
  period: string
  level: EvidenceLevel
  quote: string
  finding: string
  suggestion: string
  impact: string
  rewriteId?: string
}

export interface RewriteSegment {
  id: string
  section: string
  title: string
  original: string
  optimized: string
  changes: string[]
  keywords: string[]
}

export interface JdMeta {
  city: string
  type: string
  deadline: string
  department: string
}

export interface JdProfile {
  id: string
  company: string
  title: string
  shortTitle: string
  logo: string
  logoClass: string
  meta: JdMeta
  jdText: string
  highlights: string[]
}

export interface VocabItem {
  term: string
  keys: string[]
  inResume: boolean
  hint: string
}

export interface RoadmapTask {
  id: string
  label: string
  done: boolean
  highPriority?: boolean
}

export interface RoadmapPhase {
  id: string
  title: string
  window: string
  focus: string
  status: string
  tone: Tone
  tasks: RoadmapTask[]
}

export interface StrategySplit {
  label: string
  pct: number
  color: string
  desc: string
  detail: string
}

export interface FunnelStep {
  label: string
  value: number
}

export interface Insight {
  tag: string
  title: string
  body: string
}

export type InterviewMode = 'hr' | 'business' | 'project'

export interface InterviewQuestion {
  id: string
  text: string
  focus: string
  modelAnswer: string
  coach: string[]
  sample: string
}

export interface InterviewModeInfo {
  id: InterviewMode
  title: string
  tagline: string
  description: string
  duration: string
  difficulty: string
  interviewer: { name: string; role: string; initials: string }
  intro: string
  weaknesses: string[]
  sampleQuestions: string[]
}

export interface AnswerCheck {
  label: string
  pass: boolean
  hint: string
}

export interface AnswerEvaluation {
  score: number
  checks: AnswerCheck[]
  issues: string[]
  summary: string
}

export interface ChatMessage {
  id: string
  role: 'ai' | 'user' | 'feedback'
  text?: string
  focus?: string
  typing?: boolean
  evaluation?: AnswerEvaluation
  questionIndex?: number
  final?: boolean
}

export interface Pitfall {
  id: string
  title: string
  tag: string
  body: string
  action: string
}

export interface NegotiationScript {
  id: string
  title: string
  situation: string
  script: string
}

export interface Offer {
  id: string
  company: string
  role: string
  city: string
  annual: number
  growth: number
  moat: number
  wlb: number
  note: string
  custom?: boolean
}

export interface ToastItem {
  id: string
  message: string
  tone: Tone
}