// 21st.dev · Tilt Card (tom_ui), adaptado: escreve direto no estilo (sem re-render) e ignora toque.
import { useRef, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import { cn, reducedMotion } from '@/lib/utils'

interface TiltCardProps {
  tiltLimit?: number
  perspective?: number
  className?: string
  style?: CSSProperties
  children: ReactNode
}

export function TiltCard({ tiltLimit = 6, perspective = 1200, className, style, children }: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null)
  const spot = useRef<HTMLDivElement>(null)
  const move = (e: PointerEvent) => {
    const el = ref.current
    if (!el || e.pointerType !== 'mouse' || reducedMotion()) return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    el.style.transform = `perspective(${perspective}px) rotateX(${(0.5 - y) * tiltLimit * 2}deg) rotateY(${(x - 0.5) * tiltLimit * 2}deg)`
    spot.current!.style.opacity = '1'
    spot.current!.style.background = `radial-gradient(34rem circle at ${x * 100}% ${y * 100}%, rgb(255 255 255 / .22), transparent 55%)`
  }
  const leave = () => {
    if (!ref.current) return
    ref.current.style.transform = ''
    spot.current!.style.opacity = '0'
  }
  return (
    <div ref={ref} onPointerMove={move} onPointerLeave={leave} className={cn('relative overflow-hidden transition-transform duration-200 ease-out', className)} style={style}>
      {children}
      <div ref={spot} className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300" />
    </div>
  )
}
