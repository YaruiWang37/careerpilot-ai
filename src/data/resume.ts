import type {
  AuditDimension,
  EvidenceItem,
  EvidenceLevel,
  ResumeVersion,
  RewriteSegment,
  Scorecard,
} from '../types'

export const PERSONA = {
  name: '林知遥',
  headline: 'AI 产品经理 · 2027 届校招',
  city: '上海',
  phone: '138-0000-0000',
  email: 'zhiyao.lin@example.com',
}

export const SAMPLE_RESUME_TEXT = `林知遥
求职意向：AI 产品经理（2027 届校招）｜上海｜138-0000-0000｜zhiyao.lin@example.com

教育背景
华东师范大学 · 新闻与传播学硕士 | 2024.09 – 2027.06（预计）
上海外国语大学 · 英语语言文学学士 | 2020.09 – 2024.06 | GPA 3.7/4.0（专业前 15%）

实习经历
字节跳动 · 番茄小说 · 产品运营实习生 | 2026.03 – 2026.08
负责 AI 推荐策略相关的用户增长活动，参与需求评审，输出竞品分析，优化 push 推送策略，提升 DAU。

智谱 AI · 大模型产品 · 产品经理助理（实习） | 2025.07 – 2025.09
参与大模型写作助手产品设计，撰写 PRD，协调研发与设计，完成 2 个版本迭代。

小红书 · 社区运营实习生 | 2025.01 – 2025.04
负责校园话题运营，策划活动，维护社群日常互动。

项目经历
「AI 面试陪练」小程序 · 产品负责人 | 2025.10 – 2026.01
组建 6 人团队，完成小程序从 0 到 1，累计 500+ 注册用户。

校园二手书交易平台 · 用户研究 | 2024.10 – 2024.12
设计并发放 200 份问卷，完成 8 场用户访谈，输出用户画像与需求优先级清单。

技能与证书
SQL（多表关联、窗口函数）、Tableau、Axure、Figma、Python（基础）
英语：CET-6 620 / 雅思 7.5；校一等奖学金 2 次；大广赛省级二等奖`

export const INITIAL_VERSIONS: ResumeVersion[] = [
  { id: 'ver-ai', name: 'AI 产品经理 · 主投版 v2.3', roleTag: 'ai-pm', updatedAt: '今天 14:22' },
  { id: 'ver-ba', name: '商业分析 · 备选版 v1.2', roleTag: 'ba', updatedAt: '11 月 18 日' },
  { id: 'ver-ops', name: '产品运营 · 兜底版 v1.0', roleTag: 'ops', updatedAt: '11 月 09 日' },
]

export const DEFAULT_DIMENSIONS: AuditDimension[] = [
  { label: '硬技能匹配', shortLabel: '硬技能', value: 62, benchmark: 78 },
  { label: '项目深度', shortLabel: '项目深度', value: 74, benchmark: 80 },
  { label: '量化成果', shortLabel: '量化成果', value: 46, benchmark: 75 },
  { label: '业务思维', shortLabel: '业务思维', value: 78, benchmark: 72 },
  { label: 'ATS 友好度', shortLabel: 'ATS', value: 63, benchmark: 85 },
]

export const RESUME_SUMMARY = {
  overall: 64,
  delta: 4,
  verdict: '中上游水准，量化证据是最大短板',
  description:
    '结构与岗位相关性已达标，但 3 段经历中只有 1 段提供了可验证结果。补齐 2 组实验数据后，预计可进入初筛快车道。',
  stats: [
    { label: '实习经历', value: '3 段' },
    { label: '项目经历', value: '2 个' },
    { label: '关键词缺口', value: '6 个' },
    { label: '高风险审计项', value: '1 项' },
  ],
}

export const SCORECARDS: Scorecard[] = [
  {
    id: 'hr',
    title: 'HR 筛选视角',
    subtitle: 'ATS 解析 · 关键词 · 基础门槛',
    score: 70,
    items: [
      {
        label: '关键词覆盖',
        score: 58,
        note: 'JD 中 6 个核心词未出现：LLM 应用、RAG、Prompt、A/B 测试、埋点、模型评测。',
      },
      {
        label: '排版可读性',
        score: 84,
        note: '单栏结构、层级清晰；导出时请关闭双栏模板，避免 ATS 解析乱序。',
      },
      {
        label: '基础门槛',
        score: 78,
        note: '硕士学历与英语能力达标，专业不限；毕业时间符合 2027 届校招要求。',
      },
      {
        label: '经历连续性',
        score: 63,
        note: '三段实习时间线合理，但小红书经历与 AI 产品主线相关性偏弱。',
      },
    ],
    verdict: '可以通过初筛，但需要在 20 分钟内补齐关键词证据，否则容易止步 ATS。',
  },
  {
    id: 'manager',
    title: '用人经理视角',
    subtitle: '业务闭环 · 项目含金量 · 方法论',
    score: 66,
    items: [
      {
        label: '业务闭环',
        score: 72,
        note: '有「需求 → 评审 → 上线」链路，但缺少指标定义与上线后的复盘闭环。',
      },
      {
        label: '项目含金量',
        score: 68,
        note: 'AI 面试陪练与岗位强相关；商业化验证和留存数据缺失，含金量被低估。',
      },
      {
        label: '方法论深度',
        score: 58,
        note: '用户研究基本功扎实，但缺少 RAG、A/B 实验、评测体系等硬方法论证据。',
      },
      {
        label: '落地与复盘',
        score: 61,
        note: '结果描述以定性为主，「提升 DAU」无法证明量级，复盘沉淀不可见。',
      },
    ],
    verdict: '具备产品直觉，但证据密度还撑不起「独立负责」四个字，深挖两层会露怯。',
  },
]

export const EVIDENCE_META: Record<
  EvidenceLevel,
  {
    label: string
    short: string
    tone: 'green' | 'amber' | 'orange' | 'red'
    border: string
    badge: string
    dot: string
  }
> = {
  strong: {
    label: '🟢 证据充分',
    short: '推荐高亮',
    tone: 'green',
    border: 'border-l-emerald-500',
    badge: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    dot: 'bg-emerald-500',
  },
  quantify: {
    label: '🟡 需补充量化指标',
    short: '数字口径缺失',
    tone: 'amber',
    border: 'border-l-amber-500',
    badge: 'border-amber-200 bg-amber-50 text-amber-700',
    dot: 'bg-amber-500',
  },
  caution: {
    label: '🟠 谨慎表述',
    short: '防深挖翻车',
    tone: 'orange',
    border: 'border-l-orange-500',
    badge: 'border-orange-200 bg-orange-50 text-orange-700',
    dot: 'bg-orange-500',
  },
  unsupported: {
    label: '🔴 缺乏支撑',
    short: '建议删减',
    tone: 'red',
    border: 'border-l-red-500',
    badge: 'border-red-200 bg-red-50 text-red-700',
    dot: 'bg-red-500',
  },
}

export const EVIDENCE_ITEMS: EvidenceItem[] = [
  {
    id: 'ev-bytedance',
    org: '字节跳动 · 番茄小说',
    role: '产品运营实习生',
    period: '2026.03 – 2026.08',
    level: 'quantify',
    quote: '优化 push 推送策略，提升 DAU。',
    finding:
      '「提升 DAU」没有实验口径、基线或提升幅度，HR 无法判断成果量级；业务面第一轮就会追问数据来源。',
    suggestion:
      '补充实验组 / 对照组、样本量、观察周期与 7 日留存变化。若数据敏感，用「相对提升 x%」或「覆盖 N 万用户」的脱敏表述。',
    impact: '-9 分',
    rewriteId: 'seg-bytedance',
  },
  {
    id: 'ev-zhipu',
    org: '智谱 AI · 大模型产品',
    role: '产品经理助理（实习）',
    period: '2025.07 – 2025.09',
    level: 'caution',
    quote: '参与大模型写作助手产品设计，撰写 PRD，协调研发与设计，完成 2 个版本迭代。',
    finding:
      '「参与产品设计 + 协调研发设计」与实习职级不完全匹配，且 2 个版本没有可验证产出。被追问 PRD 决策依据时容易翻车。',
    suggestion:
      '改为「参与需求调研与 PRD 撰写」，明确独立负责的模块（如写作风格配置），准备可脱敏展示的文档作为证据。',
    impact: '-7 分',
    rewriteId: 'seg-zhipu',
  },
  {
    id: 'ev-xhs',
    org: '小红书 · 社区运营',
    role: '运营实习生',
    period: '2025.01 – 2025.04',
    level: 'unsupported',
    quote: '负责校园话题运营，策划活动，维护社群日常互动。',
    finding:
      '三个月短期实习只有职责描述，无活动数据与产出物；与 AI 产品目标相关度低，占据版面却拉低整体信噪比。',
    suggestion:
      '压缩为一行「内容运营基础经历」或直接删除，把版面让给 AI 项目。若保留，至少补 1 个可量化的活动结果。',
    impact: '-6 分',
  },
  {
    id: 'ev-project',
    org: 'AI 面试陪练 · 小程序',
    role: '产品负责人',
    period: '2025.10 – 2026.01',
    level: 'strong',
    quote: '组建 6 人团队，完成小程序从 0 到 1，累计 500+ 注册用户。',
    finding:
      '0→1 上线、6 人协作、500+ 注册用户均可验证，且与 AI 产品岗位高度相关，是简历里最强的差异化证据。',
    suggestion:
      '放在项目区首位并前置产品决策：为什么先做小程序、MVP 砍了什么、评分反馈如何设计，并准备后台截图。',
    impact: '+12 分',
    rewriteId: 'seg-project',
  },
  {
    id: 'ev-research',
    org: '校园二手书交易平台',
    role: '用户研究负责人',
    period: '2024.10 – 2024.12',
    level: 'strong',
    quote: '设计并发放 200 份问卷，完成 8 场用户访谈，输出用户画像与需求优先级清单。',
    finding:
      '调研方法与样本量清晰（200 份问卷 + 8 场访谈），能证明用户研究基本功，是跨专业求职的可信度锚点。',
    suggestion:
      '补充「调研结论如何影响产品决策」一句话，把它从课堂作业升级为产品判断证据。',
    impact: '+5 分',
  },
]

export const REWRITE_SEGMENTS: RewriteSegment[] = [
  {
    id: 'seg-summary',
    section: '个人优势',
    title: '一句话定位 · 从「有热情」到「可验证」',
    original:
      '新闻传播硕士，跨专业求职 AI 产品经理，有 3 段互联网实习经历，擅长用户研究和数据分析，对 AI 产品有热情。',
    optimized:
      '新闻传播学硕士（2027 届），3 段互联网与大模型产品实习经历，覆盖用户研究、需求分析与策略运营。作为产品负责人完成 AI 面试陪练小程序 0→1 上线（6 人团队，500+ 注册用户）；能独立完成访谈、PRD 与竞品分析，使用 SQL / Tableau 支撑决策。目标岗位：AI 产品经理。',
    changes: ['用可验证事实替换形容词', '前置与 AI 产品强相关的成果', '增加目标岗位锚点'],
    keywords: ['用户研究', 'SQL', 'AI 产品'],
  },
  {
    id: 'seg-bytedance',
    section: '实习经历',
    title: '字节跳动 · 番茄小说 · 产品运营实习生',
    original:
      '负责 AI 推荐策略相关的用户增长活动，参与需求评审，输出竞品分析，优化 push 推送策略，提升 DAU。',
    optimized:
      'S · 情境：番茄小说处于 AI 推荐策略迭代期，新用户留存承压（基线 [待补充：x%]）。\nT · 任务：参与 push 触达策略与增长活动落地，目标为提升新用户 7 日留存。\nA · 行动：复盘「触达 → 点击 → 阅读 → 留存」链路，结合竞品分析定位 [待补充：具体问题]；参与需求评审并推动优化上线，协同算法与运营完成 [待补充：策略名称]。\nR · 结果：DAU 提升 [待补充：x% 或覆盖用户量]（口径：[待补充：统计周期 / 对照方式]）；沉淀 1 份复盘文档，被复用于 [待补充：场景]。',
    changes: ['补齐 STAR 结构', '用占位符替代编造数字', '明确统计口径'],
    keywords: ['竞品分析', '数据分析', '需求评审'],
  },
  {
    id: 'seg-zhipu',
    section: '实习经历',
    title: '智谱 AI · 大模型产品 · 产品经理助理',
    original: '参与大模型写作助手产品设计，撰写 PRD，协调研发与设计，完成 2 个版本迭代。',
    optimized:
      '参与大模型写作助手 [待补充：产品 / 模块名] 的需求调研与方案讨论，撰写 PRD [待补充：份数]；协调研发与设计排期，跟进 2 个版本按期上线。\n独立负责模块：[待补充：你真正 own 的部分，如写作风格配置]，覆盖 [待补充：用户量级] 用户。\n上线后核心指标 [待补充：指标名] 变化 [待补充：数据]；版本复盘文档：[待补充：链接或附件]。',
    changes: ['划清个人贡献边界', '弱化不可证表述', '为深挖准备证据位'],
    keywords: ['PRD', '跨团队协作', '版本迭代'],
  },
  {
    id: 'seg-project',
    section: '项目经历',
    title: '「AI 面试陪练」小程序 · 产品负责人',
    original: '组建 6 人团队，完成小程序从 0 到 1，累计 500+ 注册用户。',
    optimized:
      'S · 情境：校园求职季，同学缺少低成本、可反复练习的模拟面试渠道。\nT · 任务：作为产品负责人，用 MVP 验证「即时反馈的 AI 模拟面试」需求。\nA · 行动：组建 6 人跨职能团队（产品 / 设计 / 研发 / 算法），访谈 [待补充：人数] 位求职者；砍掉语音模拟，先做文本版；定义 [待补充：场景数] 类面试场景与评分反馈规则。\nR · 结果：[待补充：周期] 内完成小程序 0→1 上线，累计 500+ 注册用户；7 日留存 [待补充：数据]，付费意愿验证 [待补充：结果]。',
    changes: ['突出 0→1 决策与取舍', '补充留存验证占位', '强化与 AI PM 的相关性'],
    keywords: ['0→1', '用户研究', 'MVP'],
  },
  {
    id: 'seg-skills',
    section: '技能证书',
    title: '技能栏 · 按「JD 相关性」重组',
    original:
      'SQL（多表关联、窗口函数）、Tableau、Axure、Figma、Python（基础）\n英语：CET-6 620 / 雅思 7.5；校一等奖学金 2 次；大广赛省级二等奖',
    optimized:
      '数据分析：SQL（多表关联、窗口函数）、Tableau（看板搭建）\n产品工具：Axure、Figma、飞书多维表格\nAI 应用：大模型写作助手实习经验；[待补充：RAG / Prompt 项目名称与产出链接（未完成前勿写入）]\n语言与荣誉：英语 CET-6 620 / 雅思 7.5，可读写英文文档；校一等奖学金 2 次',
    changes: ['按 JD 分类重组', '不虚构工具熟练度', '为关键缺口留出补强位'],
    keywords: ['SQL', 'Tableau', '英文读写'],
  },
]

export const AUDIT_SCAN_STEPS = [
  '解析简历结构与时间线',
  '校验职责与职级的一致性',
  '比对目标 JD 核心关键词',
  '审计每段经历的证据强度',
  '生成双视角评估结论',
]

export function adjustDimensions(text: string): AuditDimension[] {
  if (text.trim() === SAMPLE_RESUME_TEXT.trim()) return DEFAULT_DIMENSIONS
  const numbers = (text.match(/\d+(\.\d+)?%?/g) ?? []).length
  const keywords = ['SQL', 'PRD', '用户研究', '数据分析', '竞品', 'A/B', 'RAG', 'Prompt', 'LLM', 'Figma']
  const keywordCount = keywords.filter((key) => text.toLowerCase().includes(key.toLowerCase())).length
  const quant = Math.min(88, 32 + numbers * 1.6)
  const ats = Math.min(90, 42 + keywordCount * 4)
  const depth = Math.min(88, 48 + Math.min(24, text.length / 180))
  const skill = Math.min(88, 45 + keywordCount * 3)
  const business = Math.min(90, 48 + numbers * 1.2 + keywordCount * 1.5)
  return [
    { label: '硬技能匹配', shortLabel: '硬技能', value: Math.round(skill), benchmark: 78 },
    { label: '项目深度', shortLabel: '项目深度', value: Math.round(depth), benchmark: 80 },
    { label: '量化成果', shortLabel: '量化成果', value: Math.round(quant), benchmark: 75 },
    { label: '业务思维', shortLabel: '业务思维', value: Math.round(business), benchmark: 72 },
    { label: 'ATS 友好度', shortLabel: 'ATS', value: Math.round(ats), benchmark: 85 },
  ]
}

export function overallFromDimensions(dimensions: AuditDimension[]) {
  const weights = [0.2, 0.2, 0.25, 0.2, 0.15]
  return Math.round(dimensions.reduce((sum, item, index) => sum + item.value * weights[index], 0))
}