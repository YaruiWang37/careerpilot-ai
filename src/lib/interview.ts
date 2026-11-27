import type { AnswerEvaluation, InterviewQuestion } from '../types'
import { clamp } from './utils'

export function evaluateAnswer(_question: InterviewQuestion, answer: string): AnswerEvaluation {
  const text = answer.trim()
  const length = text.length
  const hasStructure =
    length >= 50 && /(背景|情境|任务|行动|结果|首先|其次|最后|因为|所以|第一|第二|S[:：]|T[:：]|A[:：]|R[:：])/.test(text)
  const hasNumbers = /\d/.test(text)
  const hasOwnership = /(我负责|我主导|我推动|我拆解|我设计|我判断|我砍掉|我协调|我提出|我的动作|我参与)/.test(text)
  const hasHonesty = /(记不清|没有统计|不确定|待确认|没有埋点|没做过|不了解)/.test(text)
  const relevant = length >= 50

  const checks = [
    {
      label: '使用了 STAR / 结构化表达',
      pass: hasStructure,
      hint: '先交代背景与目标，再讲你的动作和结果，让面试官能跟着你的逻辑走。',
    },
    {
      label: '包含可验证的结果或口径',
      pass: hasNumbers || hasHonesty,
      hint: '有数字就讲清口径；没有数据就说明边界与获取方式，避免编造。',
    },
    {
      label: '个人贡献边界清晰',
      pass: hasOwnership,
      hint: '减少「我们」，明确你独立负责的模块与关键决策。',
    },
    {
      label: '回答充分回应了问题',
      pass: relevant,
      hint: '当前回答信息密度不足，建议至少覆盖「问题 → 动作 → 结果 → 反思」。',
    },
  ]

  let score = 50
  if (hasStructure) score += 12
  if (hasNumbers) score += 13
  if (hasHonesty) score += 4
  if (hasOwnership) score += 10
  if (relevant) score += 8
  if (length >= 140) score += 4
  if (length < 35) score -= 8
  if (hasHonesty && !hasNumbers) score += 2
  score = clamp(score, 42, 94)

  const issues: string[] = []
  if (!relevant) issues.push('回答偏短，面试官会认为你在回避问题，压力面会继续追问两层。')
  if (!hasStructure) issues.push('叙述偏流水账，缺少「情境 → 任务 → 行动 → 结果」的分层，贡献被埋没了。')
  if (!hasNumbers && !hasHonesty)
    issues.push('没有可验证的数字或口径，成果量级无法判断；没有数据时应主动说明边界。')
  if (!hasNumbers && hasHonesty)
    issues.push('你坦诚了数据缺口，这比编造安全；补一句「后续如何补齐衡量」会更完整。')
  if (!hasOwnership) issues.push('「我们」出现较多，个人贡献边界模糊，面试官无法判断你真实做了什么。')
  if (issues.length === 0)
    issues.push('结构与证据都达标，可以继续准备一层追问：为什么这么做、如果重来会改什么。')

  const summary =
    score >= 82
      ? '回答具备可追问的骨架，把数字口径再压实，就能进入高分区间。'
      : score >= 68
        ? '方向是对的，但证据密度不足。补一个关键数字或贡献边界，可信度会明显提升。'
        : '这段回答目前撑不住深挖，建议按「背景 → 我的决策 → 结果 → 反思」重写一遍再练。'

  return { score, checks, issues, summary }
}

export function interviewerReaction(evaluation: AnswerEvaluation, nextQuestion: InterviewQuestion) {
  const prefix =
    evaluation.score >= 82
      ? '这题结构清楚。我追问一层：'
      : evaluation.score >= 68
        ? '嗯，我大概理解了，但证据还不够扎实。我们继续：'
        : '这个回答我先记下，后面可能需要你补充细节。'
  return `${prefix}${nextQuestion.text}`
}