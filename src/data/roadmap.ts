import type { FunnelStep, Insight, RoadmapPhase, StrategySplit } from '../types'

export const ROADMAP_PHASES: RoadmapPhase[] = [
  {
    id: 'phase-polish',
    title: '简历打磨期',
    window: '11.23 – 12.06',
    focus: '把「参与」改写成证据，锁定 AI PM 主线',
    status: '进行中',
    tone: 'blue',
    tasks: [
      {
        id: 'task-data',
        label: '补齐字节实习 push 实验的对照组数据与口径',
        done: false,
        highPriority: true,
      },
      {
        id: 'task-boundary',
        label: '将「主导」降级为可证表述，删减小红书短期经历',
        done: false,
        highPriority: true,
      },
      {
        id: 'task-ats',
        label: '输出 AI 产品经理 v2.3，完成 ATS 兼容性复检',
        done: true,
      },
      {
        id: 'task-portfolio',
        label: '建立作品集链接：PRD 脱敏版 + 项目复盘',
        done: false,
      },
    ],
  },
  {
    id: 'phase-apply',
    title: '精准投递期',
    window: '12.07 – 12.27',
    focus: '按 30 / 50 / 20 配比投递，用内推换面试',
    status: '待启动',
    tone: 'violet',
    tasks: [
      {
        id: 'task-pool',
        label: '锁定 20 家目标公司：冲刺 6 / 稳妥 10 / 保底 4',
        done: false,
        highPriority: true,
      },
      {
        id: 'task-referral',
        label: '每周二、四定向内推投递 5 家并跟进反馈',
        done: false,
      },
      {
        id: 'task-tracker',
        label: '维护投递追踪表，回复率低于 15% 时迭代简历',
        done: false,
      },
    ],
  },
  {
    id: 'phase-interview',
    title: '面试冲刺期',
    window: '12.28 – 01.24',
    focus: '用压力面暴露问题，沉淀 STAR 故事库',
    status: '待启动',
    tone: 'green',
    tasks: [
      {
        id: 'task-mock',
        label: '完成 3 场业务压力面模拟，逐题复盘诊断',
        done: false,
        highPriority: true,
      },
      {
        id: 'task-stories',
        label: '准备 8 个 STAR 故事：冲突 / 失败 / 数据 / 协作',
        done: false,
      },
      {
        id: 'task-negotiation',
        label: '薪资谈判预演，完成 Offer 多维对比决策',
        done: false,
      },
    ],
  },
]

export const STRATEGY_SPLITS: StrategySplit[] = [
  {
    label: '冲刺岗',
    pct: 30,
    color: '#2563EB',
    desc: '字节 / 智谱等一线 AI 产品岗',
    detail: '要求 2 个以上高匹配证据 + 内推；失败不影响主线。',
  },
  {
    label: '稳妥岗',
    pct: 50,
    color: '#38BDF8',
    desc: '中型 AI 公司 / 大厂产品运营转岗',
    detail: '匹配度 60–75%，用 AI 项目补足行业经验。',
  },
  {
    label: '保底岗',
    pct: 20,
    color: '#94A3B8',
    desc: '国企数字化 / 外企管培 / 商业分析',
    detail: '流程长、节奏稳，用来对冲周期风险。',
  },
]

export const CHANNELS = [
  { label: '内推', pct: 45 },
  { label: '官网直投', pct: 30 },
  { label: '社群 / 猎头', pct: 15 },
  { label: '校招平台', pct: 10 },
]

export const FUNNEL: FunnelStep[] = [
  { label: '已投递', value: 24 },
  { label: '简历通过', value: 11 },
  { label: '进入面试', value: 5 },
  { label: 'Offer', value: 1 },
]

export const INSIGHTS: Insight[] = [
  {
    tag: '本周优先级',
    title: '先补证据，再改措辞',
    body: '最大失分点是量化成果（46 / 100）。优先向字节 mentor 要到 push 实验的对照组口径，再回来改简历，避免只做文字润色。',
  },
  {
    tag: '投递节奏',
    title: '12 月 8 日前完成第一波精准投递',
    body: '小红书与美团岗位分别在 12.08 / 12.20 截止。建议本周完成简历 v2.3，下周一集中投递 5 家，把「改简历」和「投递」拆成两件事。',
  },
  {
    tag: '面试预警',
    title: '你的 RAG 缺口会被业务面追问',
    body: '3 份目标 JD 都出现了 LLM / RAG 关键词，而简历没有对应证据。面试前至少跑通一个最小 RAG 项目，并准备 100 条评测集的思路。',
  },
]

export const WEEKLY_FOCUS = [
  { label: '周一', text: '补齐字节 push 数据口径' },
  { label: '周三', text: '完成 AI PM v2.3 定稿' },
  { label: '周五', text: '投递 3 家 + 1 场压力面模拟' },
]