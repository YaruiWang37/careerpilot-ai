import type { NegotiationScript, Offer, Pitfall } from '../types'

export const PITFALLS: Pitfall[] = [
  {
    id: 'pitfall-ownership',
    title: '「负责」不是成果',
    tag: '简历',
    body: '面试官不关心你参加了什么会议，只关心你独立做了哪个判断、带来了什么可验证结果。职责句越多，可信度越低。',
    action: '自查：每段经历至少出现 1 个「我决定 / 我推动 / 我砍掉」的动作。',
  },
  {
    id: 'pitfall-ats',
    title: '别用关键词堆砌骗过 ATS',
    tag: 'ATS',
    body: '堆词能让你进入面试，但撑不过深挖。每个写进简历的关键词，都要准备一个能讲 5 分钟的真实故事。',
    action: '原则：不会的写「了解」，做过的才写「熟练」，拿不准的留占位符。',
  },
  {
    id: 'pitfall-salary',
    title: '谈薪时不要先自报底价',
    tag: '谈薪',
    body: '先让对方给出薪资结构（base / 奖金 / 期权 / 签字费），再给区间而不是一个点。编造竞争 Offer 是红线，背调可能穿帮。',
    action: '话术：先问总包结构，再说「结合岗位职责给一个合理区间」。',
  },
  {
    id: 'pitfall-timing',
    title: '补录窗口比想象中短',
    tag: '节奏',
    body: '12 月中旬后大部分校招 HC 进入收口阶段，1 月转向春招与补录。现在优先保证「可投状态」，而不是无限打磨。',
    action: '本周目标：完成 3 家内推投递 + 1 次模拟面试，先让反馈流动起来。',
  },
]

export const NEGOTIATION_SCRIPTS: NegotiationScript[] = [
  {
    id: 'script-expect',
    title: '被问「期望薪资」',
    situation: 'HR 初面 / 电话沟通，尚未进入谈薪阶段',
    script:
      '我了解到贵司 AI 产品校招的总包区间大约在 [X–Y] 万。结合我在大模型产品实习和 0→1 项目中的经验，我的期望是 [Y] 左右。不过我更看重团队在 LLM 应用上的投入，具体结构可以再聊。',
  },
  {
    id: 'script-lowball',
    title: '收到低于预期的 Offer',
    situation: '已有竞争 Offer，或想争取签字费 / 期权补齐',
    script:
      '感谢认可，我对岗位和团队都很感兴趣。目前我手上还有一个总包高约 [15%] 的机会，但贵司的业务方向是我的首选。如果 base 能调整到 [目标值]，或通过签字费 / 期权补齐差距，我可以尽快确认。',
  },
  {
    id: 'script-delay',
    title: '多个 Offer 争取时间',
    situation: '需要延期答复，或进行平行谈判',
    script:
      '我需要在 [具体日期] 前给出最终答复。如果贵司能在总包 / 职级上匹配到 [区间]，我会优先选择贵司，因为 [某个具体业务理由]。无论结果如何，我都会在约定时间内明确回复。',
  },
]

export const INITIAL_OFFERS: Offer[] = [
  {
    id: 'offer-bytedance',
    company: '字节跳动',
    role: 'AI 产品经理',
    city: '北京 / 上海',
    annual: 32,
    growth: 92,
    moat: 85,
    wlb: 35,
    note: '核心 AI 应用团队 · 签字费待谈',
  },
  {
    id: 'offer-zhipu',
    company: '智谱 AI',
    role: '产品经理',
    city: '北京',
    annual: 28,
    growth: 88,
    moat: 78,
    wlb: 55,
    note: '期权 4 年成熟 · 模型侧资源强',
  },
  {
    id: 'offer-bank',
    company: '某银行科技子公司',
    role: '产品经理',
    city: '上海',
    annual: 24,
    growth: 62,
    moat: 70,
    wlb: 88,
    note: '总行编制 · 落户友好 · 节奏稳定',
  },
]

export const WEIGHT_PRESETS = {
  balanced: { label: '均衡', salary: 40, growth: 25, moat: 20, wlb: 15 },
  growth: { label: '成长优先', salary: 20, growth: 45, moat: 25, wlb: 10 },
  life: { label: '生活优先', salary: 25, growth: 15, moat: 10, wlb: 50 },
}

export type WeightKey = 'salary' | 'growth' | 'moat' | 'wlb'