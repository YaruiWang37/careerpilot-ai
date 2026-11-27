export function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(' ')
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

export function uid(prefix = 'id') {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`
}

export function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat('zh-CN').format(value)
}

export function daysUntil(dateISO: string) {
  const target = new Date(`${dateISO}T23:59:59`)
  return Math.max(0, Math.ceil((target.getTime() - Date.now()) / 86_400_000))
}

export function todayLabel() {
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
  })
    .format(new Date())
    .replace(/\//g, '.')
}

export function greeting() {
  const hour = new Date().getHours()
  if (hour < 6) return '夜深了'
  if (hour < 11) return '早上好'
  if (hour < 14) return '中午好'
  if (hour < 18) return '下午好'
  return '晚上好'
}

export function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function keywordHit(text: string, keys: string[]) {
  const lower = text.toLowerCase()
  return keys.some((key) => lower.includes(key.toLowerCase()))
}

export function splitPlaceholders(text: string) {
  return text.split(/(\[[^\]]+\])/g).filter(Boolean)
}

export function countPlaceholders(text: string) {
  return (text.match(/\[[^\]]+\]/g) ?? []).length
}

export function scoreTone(score: number): 'green' | 'blue' | 'amber' | 'red' {
  if (score >= 80) return 'green'
  if (score >= 65) return 'blue'
  if (score >= 50) return 'amber'
  return 'red'
}

export function downloadText(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}

export async function copyText(content: string) {
  try {
    await navigator.clipboard.writeText(content)
    return true
  } catch {
    const textarea = document.createElement('textarea')
    textarea.value = content
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const ok = document.execCommand('copy')
    textarea.remove()
    return ok
  }
}