import type { JdProfile, VocabItem } from '../types'
import { keywordHit } from '../lib/utils'

export const JD_PROFILES: JdProfile[] = [
  {
    id: 'jd-bytedance',
    company: '字节跳动',
    title: 'AI 产品经理（校招）',
    shortTitle: '字节 · AI 产品',
    logo: '字',
    logoClass: 'bg-[#325AB4] text-white',
    meta: {
      city: '北京 / 上海',
      type: '2027 届校招',
      deadline: '12 月 15 日',
      department: 'Flow · AI 应用',
    },
    jdText: `岗位职责
1. 负责 AI 产品的需求分析与产品设计，撰写高质量 PRD，推动跨团队协作落地；
2. 深入用户研究，结合数据分析与 SQL 洞察用户需求，持续优化产品体验；
3. 跟踪大模型（LLM）应用与 Prompt Engineering 前沿，探索 RAG 在内容场景的落地；
4. 设计 A/B 测试与埋点方案，建立模型评测与效果评估体系；
5. 输出英文文档，支持海外业务沟通。

任职要求
1. 2027 届本科及以上学历，专业不限；
2. 熟练使用 Figma、Axure 等原型工具，具备良好的英文读写能力；
3. 有 AI 产品实习经历、能独立完成竞品分析与需求分析者优先。`,
    highlights: ['AI 应用', '内容分发', '海外业务'],
  },
  {
    id: 'jd-meituan',
    company: '美团',
    title: '商业分析师（到店）',
    shortTitle: '美团 · 商业分析',
    logo: '美',
    logoClass: 'bg-[#FFC300] text-[#1F2937]',
    meta: {
      city: '北京',
      type: '2027 届校招',
      deadline: '12 月 20 日',
      department: '到店事业群 · 经营分析',
    },
    jdText: `岗位职责
1. 负责到店业务的数据分析与经营洞察：基于 SQL 提取数据，使用 Tableau 搭建业务看板；
2. 开展用户研究与竞品分析，设计问卷并完成用户访谈，输出经营分析报告；
3. 与产品、运营、算法跨团队协作，推动分析结论落地；
4. 需要良好的英文读写能力，能阅读海外行业报告。

任职要求
1. 2027 届硕士，统计、经济、商科相关专业优先；
2. 掌握 A/B 测试、因果推断、业务建模、Python 数据分析、财务分析中的至少两项。`,
    highlights: ['本地生活', '经营分析', '数据驱动'],
  },
  {
    id: 'jd-xhs',
    company: '小红书',
    title: '产品运营（社区）',
    shortTitle: '小红书 · 产品运营',
    logo: '小',
    logoClass: 'bg-[#FF2442] text-white',
    meta: {
      city: '上海',
      type: '2027 届校招',
      deadline: '12 月 08 日',
      department: '社区部 · 校园增长',
    },
    jdText: `岗位职责
1. 负责校园与泛生活社区的内容运营，完成活动策划与文案撰写；
2. 基于用户研究与数据分析制定运营策略，与产品、设计跨团队协作推动落地；
3. 维护社群运营 SOP，跟踪竞品动态，输出运营复盘。

任职要求
1. 2027 届本科及以上，有内容运营或社群运营实习经历；
2. 理解社区生态与创作者运营逻辑，具备增长模型意识者优先。`,
    highlights: ['社区生态', '校园增长', '内容策略'],
  },
]

export const VOCAB: VocabItem[] = [
  {
    term: '用户研究',
    keys: ['用户研究'],
    inResume: true,
    hint: '已在简历中体现，建议把 200 份问卷 + 8 场访谈的结论如何影响决策讲清楚。',
  },
  {
    term: '数据分析',
    keys: ['数据分析'],
    inResume: true,
    hint: '关键词已命中，但需要补一个「分析 → 决策」的完整案例。',
  },
  {
    term: 'SQL',
    keys: ['sql'],
    inResume: true,
    hint: '技能栏已列出，建议在实习描述中写一次真实取数场景。',
  },
  {
    term: 'PRD',
    keys: ['prd'],
    inResume: true,
    hint: '已在智谱实习体现，补上 PRD 份数与独立负责模块。',
  },
  {
    term: '竞品分析',
    keys: ['竞品'],
    inResume: true,
    hint: '关键词已命中，建议补一句竞品结论如何影响你的方案。',
  },
  {
    term: '跨团队协作',
    keys: ['跨团队'],
    inResume: true,
    hint: '建议用 6 人团队 0→1 项目佐证协作能力。',
  },
  {
    term: '需求分析',
    keys: ['需求分析'],
    inResume: true,
    hint: '关键词已覆盖。',
  },
  {
    term: '产品设计',
    keys: ['产品设计'],
    inResume: true,
    hint: '关键词已覆盖，注意区分「参与」与「主导」。',
  },
  {
    term: 'Figma',
    keys: ['figma'],
    inResume: true,
    hint: '关键词已覆盖。',
  },
  {
    term: '英文读写',
    keys: ['英文'],
    inResume: true,
    hint: '雅思 7.5 可支撑，补充一句英文文档 / 会议的实际使用场景。',
  },
  {
    term: 'Tableau',
    keys: ['tableau'],
    inResume: true,
    hint: '关键词已覆盖。',
  },
  {
    term: '用户访谈',
    keys: ['用户访谈', '访谈'],
    inResume: true,
    hint: '已有 8 场访谈，建议补充访谈对象分层与关键洞察。',
  },
  {
    term: '问卷设计',
    keys: ['问卷'],
    inResume: true,
    hint: '已有 200 份问卷，建议补样本构成与回收率。',
  },
  {
    term: '活动策划',
    keys: ['活动策划', '策划活动'],
    inResume: true,
    hint: '关键词已覆盖，建议补活动结果数据。',
  },
  {
    term: '内容运营',
    keys: ['内容运营'],
    inResume: true,
    hint: '关键词已覆盖。',
  },
  {
    term: '社群运营',
    keys: ['社群运营'],
    inResume: true,
    hint: '关键词已覆盖，建议补社群规模与活跃数据。',
  },
  {
    term: '文案撰写',
    keys: ['文案'],
    inResume: true,
    hint: '关键词已覆盖。',
  },
  {
    term: 'LLM 应用',
    keys: ['llm', '大模型应用'],
    inResume: false,
    hint: '把「大模型写作助手」改写为「LLM 能力选型 → Prompt 方案 → 版本效果对比」，补 1 个决策证据。',
  },
  {
    term: 'Prompt Engineering',
    keys: ['prompt'],
    inResume: false,
    hint: '补充一次真实 Prompt 设计与迭代的案例，写清评测方式；没有就先做一个最小项目。',
  },
  {
    term: 'RAG',
    keys: ['rag'],
    inResume: false,
    hint: '用一个最小项目跑通「文档切分 → 检索 → 重排 → 生成」，把 GitHub 链接写进简历。',
  },
  {
    term: 'A/B 测试',
    keys: ['a/b'],
    inResume: false,
    hint: '把 push 优化写成实验设计：分流、样本量、核心指标、显著性；没有真实数据就用占位符待补。',
  },
  {
    term: '埋点设计',
    keys: ['埋点'],
    inResume: false,
    hint: '补一张你设计过的埋点表（事件、属性、上报时机），脱敏后可作为作品集附件。',
  },
  {
    term: '模型评测',
    keys: ['模型评测'],
    inResume: false,
    hint: '说明你如何定义「生成得好」：评测集、人工打分 rubric、一致性校验。',
  },
  {
    term: '业务建模',
    keys: ['业务建模'],
    inResume: false,
    hint: '参与一次经营分析：拆解 GMV = 用户 × 频次 × 客单价，指出你的分析贡献。',
  },
  {
    term: '因果推断',
    keys: ['因果推断'],
    inResume: false,
    hint: '学习 DID / PSM 基础并在课程项目中实践，面试讲清适用条件与局限。',
  },
  {
    term: 'Python 数据分析',
    keys: ['python'],
    inResume: false,
    hint: '把「Python 基础」升级为可展示的 pandas 分析 notebook，面试可现场讲代码。',
  },
  {
    term: '财务分析',
    keys: ['财务分析'],
    inResume: false,
    hint: '补充财务 / 会计课程或审计实习中的报表分析证据，并说明业务结论。',
  },
  {
    term: '社区生态',
    keys: ['社区生态'],
    inResume: false,
    hint: '补充对社区双边生态的理解：创作者 — 内容 — 消费者如何形成正循环。',
  },
  {
    term: '创作者运营',
    keys: ['创作者'],
    inResume: false,
    hint: '补充创作者分层与激励案例，哪怕是校园社群运营，也要写出机制。',
  },
  {
    term: '增长模型',
    keys: ['增长模型'],
    inResume: false,
    hint: '用 AARRR 或留存曲线复述你做过的校园拉新项目，说明漏斗卡点与动作。',
  },
]

export const GAP_HINTS: Record<string, string> = Object.fromEntries(
  VOCAB.filter((item) => !item.inResume).map((item) => [item.term, item.hint]),
)

export function matchRate(hits: string[], gaps: string[]) {
  const total = hits.length + gaps.length
  return total === 0 ? 0 : Math.round((hits.length / total) * 100)
}

export function analyzeJdText(text: string) {
  const detected = VOCAB.filter((item) => keywordHit(text, item.keys))
  if (detected.length < 3) return null
  return {
    hits: detected.filter((item) => item.inResume).map((item) => item.term),
    gaps: detected.filter((item) => !item.inResume).map((item) => item.term),
  }
}

export function keywordsForProfile(profile: JdProfile) {
  const detected = VOCAB.filter((item) => keywordHit(profile.jdText, item.keys))
  return {
    hits: detected.filter((item) => item.inResume).map((item) => item.term),
    gaps: detected.filter((item) => !item.inResume).map((item) => item.term),
  }
}