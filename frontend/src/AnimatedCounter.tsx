
import { useEffect, useState } from 'react'

interface AnimatedCounterProps {
  value: number
  suffix?: string
}

function AnimatedCounter({
  value,
  suffix = '',
}: AnimatedCounterProps) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    let frameId = 0
    const duration = 1000
    const startTime = performance.now()

    const animate = (currentTime: number) => {
      const progress = Math.min(
        (currentTime - startTime) / duration,
        1,
      )

      const easedProgress = 1 - Math.pow(1 - progress, 3)

      setCount(Math.round(easedProgress * value))

      if (progress < 1) {
        frameId = requestAnimationFrame(animate)
      }
    }

    frameId = requestAnimationFrame(animate)

    return () => cancelAnimationFrame(frameId)
  }, [value])

  return (
    <span>
      {count.toLocaleString()}
      {suffix}
    </span>
  )
}

export default AnimatedCounter
