import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { motion, useMotionValueEvent, useScroll } from 'motion/react'
import { FILAMENTS, INSTAGRAM_DM } from '@/lib/shop'
import { cn } from '@/lib/utils'

const NAV = [
  ['Impressão', '#impressao'],
  ['Criações', '#criacoes'],
  ['Brilha no escuro', '#noite'],
  ['Seu chaveiro', '#chaveiro'],
  ['Como encomendar', '#encomendar'],
]

export function Insta({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={cn('size-5 shrink-0', className)} aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r=".6" fill="currentColor" />
    </svg>
  )
}

/** Seção que está no meio da tela, para marcar no menu. */
function useActive() {
  const [active, setActive] = useState('')
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive('#' + e.target.id)), { rootMargin: '-45% 0px -54%' })
    document.querySelectorAll('main > section[id]').forEach((s) => io.observe(s))
    return () => io.disconnect()
  }, [])
  return active
}

export function Header() {
  const [open, setOpen] = useState(false)
  const [solid, setSolid] = useState(false)
  const active = useActive()
  const toggle = useRef<HTMLButtonElement>(null)
  const { scrollY, scrollYProgress } = useScroll()
  useMotionValueEvent(scrollY, 'change', (y) => setSolid(y > 40))

  // Menu aberto: trava a rolagem, tira o resto da página do foco e fecha com Esc ou ao virar desktop.
  useEffect(() => {
    if (!open) return
    const root = document.documentElement
    const rest = document.querySelectorAll('main, footer')
    const desktop = matchMedia('(min-width: 1024px)')
    const close = () => setOpen(false)
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      close()
      toggle.current?.focus()
    }
    root.classList.add('menu-open')
    rest.forEach((el) => el.setAttribute('inert', ''))
    addEventListener('keydown', esc)
    desktop.addEventListener('change', close)
    return () => {
      root.classList.remove('menu-open')
      rest.forEach((el) => el.removeAttribute('inert'))
      removeEventListener('keydown', esc)
      desktop.removeEventListener('change', close)
    }
  }, [open])

  // A página já está na seção escolhida quando o menu termina de sair.
  const go = (e: MouseEvent, hash: string) => {
    if (!open) return
    e.preventDefault()
    setOpen(false)
    document.documentElement.classList.remove('menu-open')
    history.pushState(null, '', hash)
    document.querySelector(hash)?.scrollIntoView({ behavior: 'instant' })
    toggle.current?.focus({ preventScroll: true })
  }

  return (
    <>
      <header className={cn('fixed inset-x-0 top-0 z-50 pt-[env(safe-area-inset-top)]', solid && !open && 'bg-deep/90 backdrop-blur-md')}>
        <div className="gutter mx-auto flex h-16 max-w-[1500px] items-center justify-between gap-3 lg:h-18">
          <a href="#topo" aria-label="Universo da Imaginação 3D, início" onClick={(e) => go(e, '#topo')}>
            <img src="./img/logo-256.webp" alt="" width={56} height={56} className="size-12 transition-transform duration-500 hover:rotate-[20deg] lg:size-14" />
          </a>
          <nav className="hidden items-center gap-5 lg:flex xl:gap-7" aria-label="Principal">
            {NAV.map(([t, h]) => (
              <a key={h} href={h} aria-current={active === h ? 'location' : undefined} className="group relative py-2 font-semibold whitespace-nowrap text-white/85 hover:text-white aria-[current]:text-white">
                {t}
                <span className="absolute inset-x-0 bottom-0.5 h-[3px] origin-left scale-x-0 rounded bg-laranja transition-transform duration-300 group-hover:scale-x-100 group-aria-[current]:scale-x-100" />
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <a href={INSTAGRAM_DM} target="_blank" rel="noreferrer" aria-label="Encomendar no Instagram" className={cn('btn btn-ghost !min-h-12 !px-3.5 !py-2 text-sm sm:!px-4', open && 'max-lg:invisible')}>
              <Insta /> <span className="max-sm:hidden">Encomendar</span>
            </a>
            <button
              ref={toggle}
              type="button"
              className="relative grid size-12 place-items-center rounded-2xl bg-agua text-ink transition-transform active:scale-90 lg:hidden"
              aria-expanded={open}
              aria-controls="menu"
              aria-label={open ? 'Fechar menu' : 'Abrir menu'}
              onClick={() => setOpen(!open)}
            >
              {[-7, 0, 7].map((y) => (
                <span
                  key={y}
                  className="absolute h-[3px] w-6 rounded bg-current transition-[transform,opacity] duration-300"
                  style={{ transform: open ? `rotate(${Math.sign(y) * 45}deg)` : `translateY(${y}px)`, opacity: open && !y ? 0 : 1 }}
                />
              ))}
            </button>
          </div>
        </div>
        <motion.div className={cn('h-[3px] origin-left bg-gradient-to-r from-teal via-violeta to-laranja', open && 'invisible')} style={{ scaleX: scrollYProgress }} />
      </header>
      <div id="menu" className={cn('menu lg:hidden', open && 'open')} inert={!open}>
        <nav aria-label="Menu" className="gutter flex min-h-full flex-col pt-[calc(4.5rem+env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          <ul className="my-auto grid gap-1 short:grid-cols-2 short:gap-x-8 short:gap-y-0">
            {NAV.map(([t, h], i) => (
              <li key={h} style={{ transitionDelay: open ? `${0.12 + i * 0.05}s` : '0s' }}>
                <a
                  href={h}
                  onClick={(e) => go(e, h)}
                  aria-current={active === h ? 'location' : undefined}
                  className="flex min-h-14 items-center gap-4 py-1.5 font-display text-[clamp(1.35rem,min(7.2vw,5.4svh),2.75rem)] leading-tight font-extrabold tracking-[-0.03em] active:text-agua aria-[current]:text-agua short:min-h-12 short:text-xl"
                >
                  <span className="size-4 shrink-0 rounded-full" style={{ background: FILAMENTS[i].hex }} />
                  {t}
                </a>
              </li>
            ))}
          </ul>
          <a href={INSTAGRAM_DM} target="_blank" rel="noreferrer" onClick={() => setOpen(false)} className="btn btn-main mt-4 mb-1.5">
            <Insta /> Encomendar no Instagram
          </a>
        </nav>
      </div>
    </>
  )
}
