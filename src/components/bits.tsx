import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { mount, type Stage } from '@/three/engine'
import { FILAMENTS, type Filament } from '@/lib/shop'
import { cn, reducedMotion } from '@/lib/utils'

/** Vitrine 3D. `make` é chamado uma vez, quando a vitrine chega perto da tela. */
export function Stage3D({ make, className, label }: { make: () => Stage; className?: string; label: string }) {
  const el = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    let off = () => {}
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        off = mount(el.current!, canvas.current!, make)
      },
      { rootMargin: '500px' },
    )
    io.observe(el.current!)
    return () => {
      io.disconnect()
      off()
    }
  }, [])
  return (
    <div ref={el} className={cn('stage', className)} role="img" aria-label={label}>
      <canvas ref={canvas} />
    </div>
  )
}

/** Título que se imprime camada por camada ao entrar na tela. */
export function Printed({ as: Tag = 'h2', lines, className, ready = true }: { as?: 'h1' | 'h2'; lines: ReactNode[]; className?: string; ready?: boolean }) {
  const ref = useRef<HTMLHeadingElement>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        setSeen(true)
        io.disconnect()
      },
      { threshold: 0.25 },
    )
    io.observe(ref.current!)
    return () => io.disconnect()
  }, [])
  return (
    <Tag ref={ref} className={cn(className, seen && ready && 'in')}>
      {lines.map((l, i) => (
        <span key={i} className="block">
          <span className="layer" style={{ '--d': `${i * 0.22}s` } as CSSProperties}>
            <span>{l}</span>
          </span>{' '}
        </span>
      ))}
    </Tag>
  )
}

export function Rise({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={className}
      initial={reducedMotion() ? false : { opacity: 0, y: 46 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -60px' }}
      transition={{ type: 'spring', stiffness: 90, damping: 18, delay }}
    >
      {children}
    </motion.div>
  )
}

export function Swatches({ label, value, onChange }: { label: string; value: Filament; onChange: (f: Filament) => void }) {
  return (
    <div role="radiogroup" aria-label={label}>
      <p className="mb-3 font-semibold small:mb-2">
        {label}: <span className="text-agua">{value.name}</span>
      </p>
      <div className="flex flex-wrap gap-x-2 gap-y-3 min-[360px]:gap-x-3">
        {FILAMENTS.map((f) => (
          <button key={f.name} type="button" role="radio" aria-checked={f === value} aria-label={f.name} className="swatch" style={{ '--c': f.hex } as CSSProperties} onClick={() => onChange(f)} />
        ))}
      </div>
    </div>
  )
}

/** Fio de filamento que o cursor vai deixando pela página (só com mouse). */
export function CursorFilament() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (!matchMedia('(pointer: fine)').matches || reducedMotion()) return
    const c = ref.current!
    const x = c.getContext('2d')!
    let pts: { x: number; y: number; t: number }[] = []
    let raf = 0
    const size = () => {
      c.width = innerWidth
      c.height = innerHeight
    }
    const draw = (now: number) => {
      pts = pts.filter((p) => now - p.t < 650)
      x.clearRect(0, 0, c.width, c.height)
      x.lineCap = 'round'
      for (let i = 1; i < pts.length; i++) {
        const k = Math.max(0, 1 - (now - pts[i].t) / 650)
        x.strokeStyle = `hsl(${(pts[i].t * 0.09) % 360} 95% 68% / ${k})`
        x.lineWidth = 1 + k * 4
        x.beginPath()
        x.moveTo(pts[i - 1].x, pts[i - 1].y)
        x.lineTo(pts[i].x, pts[i].y)
        x.stroke()
      }
      raf = pts.length ? requestAnimationFrame(draw) : 0
    }
    const move = (e: PointerEvent) => {
      pts.push({ x: e.clientX, y: e.clientY, t: performance.now() })
      if (!raf) raf = requestAnimationFrame(draw)
    }
    size()
    addEventListener('resize', size)
    addEventListener('pointermove', move, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('resize', size)
      removeEventListener('pointermove', move)
    }
  }, [])
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-40" />
}

/** Abertura: a própria logo é impressa antes do site entrar. */
export function Loader({ done }: { done: boolean }) {
  return (
    <div className={cn('loader', done && 'done')} aria-hidden>
      <div className="relative">
        <img src="./img/logo.webp" alt="" className="opacity-10" />
        <img src="./img/logo.webp" alt="" className="real absolute inset-0" />
        <div className="bar absolute inset-x-[-12%] h-[3px] rounded bg-laranja shadow-[0_0_22px_4px_#ff9a26]" />
      </div>
    </div>
  )
}
