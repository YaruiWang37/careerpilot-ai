import { useEffect, useRef, useState } from 'react'

export function useCountUp(target: number, duration = 900) {
  const [value, setValue] = useState(0)
  const previous = useRef(0)

  useEffect(() => {
    const start = previous.current
    const diff = target - start
    if (diff === 0) {
      setValue(target)
      return
    }
    let frame = 0
    const startTime = performance.now()
    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration)
      const eased = 1 - Math.pow(1 - progress, 3)
      setValue(Math.round(start + diff * eased))
      if (progress < 1) {
        frame = requestAnimationFrame(tick)
      } else {
        previous.current = target
      }
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [target, duration])

  return value
}