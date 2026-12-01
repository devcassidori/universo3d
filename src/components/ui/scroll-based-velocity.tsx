// 21st.dev · Scroll Based Velocity (dillionverma), adaptado: componente interno extraído,
// pausa fora da tela e respeito a prefers-reduced-motion.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { motion, useAnimationFrame, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from 'motion/react'
import { cn } from '@/lib/utils'

const wrap = (min: number, max: number, v: number) => {
  const range = max - min
  return ((((v - min) % range) + range) % range) + min
}

function ParallaxText({ children, baseVelocity, className }: { children: ReactNode; baseVelocity: number; className?: string }) {
  const baseX = useMotionValue(0)
  const { scrollY } = useScroll()
  const smooth = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 })
  const factor = useTransform(smooth, [0, 1000], [0, 4], { clamp: false })
  const [reps, setReps] = useState(2)
  const box = useRef<HTMLDivElement>(null)
  const text = useRef<HTMLSpanElement>(null)
  const dir = useRef(1)
  const inView = useInView(box)
  const calm = useReducedMotion()

  useEffect(() => {
    const calc = () => box.current && text.current && setReps(Math.ceil(box.current.offsetWidth / text.current.offsetWidth) + 2)
    calc()
    document.fonts?.ready.then(calc)
    addEventListener('resize', calc)
    return () => removeEventListener('resize', calc)
  }, [])

  const x = useTransform(baseX, (v) => `${wrap(-100 / reps, 0, v)}%`)
  useAnimationFrame((_, delta) => {
    if (!inView || calm) return
    const f = factor.get()
    if (f) dir.current = f < 0 ? -1 : 1
    let move = dir.current * baseVelocity * (Math.min(delta, 50) / 1000)
    move += move * Math.abs(f)
    baseX.set(baseX.get() + move)
  })

  return (
    <div ref={box} className="w-full overflow-hidden whitespace-nowrap">
      <motion.div className={cn('inline-block', className)} style={{ x }}>
        {Array.from({ length: reps }, (_, i) => (
          <span key={i} ref={i ? null : text} aria-hidden={i > 0}>
            {children}
          </span>
        ))}
      </motion.div>
    </div>
  )
}

export function VelocityScroll({ rows, velocity = 2, className }: { rows: ReactNode[]; velocity?: number; className?: string }) {
  return rows.map((r, i) => (
    <ParallaxText key={i} baseVelocity={i % 2 ? -velocity : velocity} className={className}>
      {r}
    </ParallaxText>
  ))
}
