import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform, type PanInfo } from 'motion/react'
import { ArrowDown, Check, Copy, Menu, Rotate3d, X } from 'lucide-react'
import { CursorFilament, Loader, Printed, Rise, Stage3D, Swatches } from '@/components/bits'
import { VelocityScroll } from '@/components/ui/scroll-based-velocity'
import { TiltCard } from '@/components/ui/tilt-card'
import { badgeStage, heroStage, nightStage, printStage, productStage, tagStage, type PrintControl, type TagControl } from '@/three/stages'
import { FILAMENTS, INSTAGRAM_DM, INSTAGRAM_URL, INSTAGRAM_USER, PRODUCTS } from '@/lib/shop'
import { cn, reducedMotion } from '@/lib/utils'

const NAV = [
  ['Impressão', '#impressao'],
  ['Criações', '#criacoes'],
  ['Brilha no escuro', '#noite'],
  ['Seu chaveiro', '#chaveiro'],
  ['Como encomendar', '#encomendar'],
]

function Insta({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={cn('size-5 shrink-0', className)} aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r=".6" fill="currentColor" />
    </svg>
  )
}

function Header() {
  const [open, setOpen] = useState(false)
  const [solid, setSolid] = useState(false)
  const { scrollY, scrollYProgress } = useScroll()
  useMotionValueEvent(scrollY, 'change', (y) => setSolid(y > 40))
  useEffect(() => {
    if (!open) return
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    addEventListener('keydown', esc)
    return () => removeEventListener('keydown', esc)
  }, [open])
  return (
    <header className={cn('fixed inset-x-0 top-0 z-50 pt-[env(safe-area-inset-top)] transition-colors duration-300', (solid || open) && 'bg-deep/90 backdrop-blur-md')}>
      <div className="gutter mx-auto flex h-18 max-w-[1500px] items-center justify-between gap-4">
        <a href="#topo" aria-label="Universo da Imaginação 3D, início" onClick={() => setOpen(false)}>
          <img src="./img/logo-256.webp" alt="" width={56} height={56} className="size-14 transition-transform duration-500 hover:rotate-[20deg]" />
        </a>
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Principal">
          {NAV.map(([t, h]) => (
            <a key={h} href={h} className="group relative py-2 font-semibold text-white/85 hover:text-white">
              {t}
              <span className="absolute inset-x-0 bottom-0.5 h-[3px] origin-left scale-x-0 rounded bg-laranja transition-transform duration-300 group-hover:scale-x-100" />
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <a href={INSTAGRAM_DM} target="_blank" rel="noreferrer" className="btn btn-ghost hidden !min-h-11 !px-4 !py-2 text-sm sm:inline-flex">
            <Insta /> Encomendar
          </a>
          <button className="grid size-12 place-items-center rounded-xl lg:hidden" aria-expanded={open} aria-controls="menu" aria-label={open ? 'Fechar menu' : 'Abrir menu'} onClick={() => setOpen(!open)}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav id="menu" aria-label="Menu" initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden lg:hidden">
            <div className="gutter flex max-h-[80svh] flex-col overflow-y-auto pb-6">
              {NAV.map(([t, h]) => (
                <a key={h} href={h} onClick={() => setOpen(false)} className="border-b border-white/10 py-4 font-display text-xl font-bold">
                  {t}
                </a>
              ))}
              <a href={INSTAGRAM_DM} target="_blank" rel="noreferrer" className="btn btn-main mt-6">
                <Insta /> Encomendar no Instagram
              </a>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
      <motion.div className="h-[3px] origin-left bg-gradient-to-r from-teal via-violeta to-laranja" style={{ scaleX: scrollYProgress }} />
    </header>
  )
}

function Hero({ ready }: { ready: boolean }) {
  return (
    <section id="topo" className="relative isolate min-h-[100svh] overflow-hidden bg-[radial-gradient(70%_60%_at_74%_45%,#33139a_0%,#170f63_45%,transparent_75%),radial-gradient(50%_40%_at_10%_95%,#5c1173_0%,transparent_70%)]">
      <Stage3D make={heroStage} className="!absolute inset-0 -z-10" label="Logo Universo da Imaginação 3D cercada por carretéis de filamento, engrenagem, cubo e cristais em 3D" />
      <img src="./img/logo.webp" alt="" className="fallback absolute right-[6%] top-[18%] -z-10 w-[min(40vw,460px)] max-md:right-1/2 max-md:w-64 max-md:translate-x-1/2" />
      <div className="gutter pointer-events-none mx-auto flex min-h-[100svh] max-w-[1500px] flex-col justify-end pb-10 pt-[53svh] landscape:justify-center landscape:pb-16 landscape:pt-24 short:!pb-4 short:!pt-18 small:portrait:pb-6">
        <div className="max-w-2xl landscape:max-w-[50%]">
          <Printed as="h1" ready={ready} className="text-[clamp(2.5rem,min(6.1vw,11.5svh),6rem)] portrait:max-md:text-[clamp(2.2rem,10.4vw,4rem)] short:!text-[2rem] small:portrait:!text-[1.8rem]" lines={['Dando vida', 'à sua', 'imaginação', <span className="text-agua">em 3D.</span>]} />
          <p className="lead mt-5 landscape:mt-[min(1.75rem,3svh)] small:mt-2 small:text-base small:leading-snug">Peças criativas e personalizadas, com impressões cheias de detalhes. Encomendas abertas.</p>
          <div className="pointer-events-auto mt-6 flex flex-wrap gap-x-4 gap-y-5 small:mt-4">
            <a href={INSTAGRAM_DM} target="_blank" rel="noreferrer" className="btn btn-main max-sm:w-full">
              <Insta /> Encomendar no Instagram
            </a>
            <a href="#impressao" className="btn btn-ghost max-sm:hidden short:hidden">
              Ver imprimindo <ArrowDown className="drift size-5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

const MODELS = [
  ['cat', 'Gatinho'],
  ['octopus', 'Polvo'],
  ['monk', 'Monge'],
] as const
const LAYERS = 240

function PrintSection() {
  const ref = useRef<HTMLElement>(null)
  const [color, setColor] = useState(FILAMENTS[0])
  const [model, setModel] = useState<PrintControl['model']>('cat')
  const ctl = useRef<PrintControl>({ progress: 0, color: color.hex, model })
  ctl.current.color = color.hex
  ctl.current.model = model
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.3', 'end end'] })
  const p = useTransform(scrollYProgress, [0.04, 0.88], [0, 1])
  const [layer, setLayer] = useState(0)
  useMotionValueEvent(p, 'change', (v) => {
    ctl.current.progress = v
    setLayer(Math.round(v * LAYERS))
  })
  return (
    <section id="impressao" ref={ref} className="relative h-[300svh] !scroll-mt-0 bg-gradient-to-b from-ink via-[#160f5a] to-ink">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div className="gutter mx-auto grid h-full max-w-[1500px] grid-rows-[auto_minmax(0,1fr)_auto] gap-x-8 pb-5 pt-22 landscape:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] landscape:grid-rows-[1fr_auto_auto_1fr] landscape:pb-0 landscape:pt-18">
          <div className="landscape:col-start-1 landscape:row-start-2">
            <Printed className="h2 landscape:!text-[clamp(1.7rem,min(4.6vw,9svh),4.25rem)] short:!text-[1.5rem]" lines={['Role a página', 'e imprima.']} />
            <p className="lead mt-4 max-md:hidden short:hidden">Cada peça nasce assim, uma camada em cima da outra. Escolha o modelo e o filamento e veja sair da mesa.</p>
          </div>
          <div className="relative min-h-0 landscape:col-start-2 landscape:row-span-4 landscape:row-start-1">
            <Stage3D make={() => printStage(ctl.current)} className="h-full w-full" label="Impressora 3D imprimindo a peça escolhida camada por camada" />
          </div>
          <div className="flex flex-col gap-4 landscape:col-start-1 landscape:row-start-3 landscape:mt-6 landscape:gap-6 small:gap-3 short:!mt-3 short:!gap-3">
            <div className="flex items-baseline gap-3 font-display tabular-nums" aria-hidden>
              <span className="text-[clamp(2rem,min(4.4vw,9svh),4rem)] font-extrabold leading-none text-laranja">{String(layer).padStart(3, '0')}</span>
              <span className="font-semibold text-mist">
                {layer >= LAYERS ? 'camadas. Peça pronta!' : <>de {LAYERS} camadas<span className="max-[359px]:hidden"> de 0,2 mm</span></>}
              </span>
            </div>
            <div role="radiogroup" aria-label="Modelo" className="flex w-fit max-w-full gap-1 rounded-2xl bg-deep p-1.5">
              {MODELS.map(([id, t]) => (
                <button key={id} role="radio" aria-checked={model === id} onClick={() => setModel(id)} className={cn('relative min-h-11 rounded-xl px-4 font-display font-bold transition max-[359px]:px-2.5-colors', model === id ? 'text-ink' : 'text-mist hover:text-white')}>
                  {model === id && <motion.span layoutId="model" className="absolute inset-0 rounded-xl bg-agua" transition={{ type: 'spring', stiffness: 350, damping: 30 }} />}
                  <span className="relative">{t}</span>
                </button>
              ))}
            </div>
            <Swatches label="Filamento" value={color} onChange={setColor} />
          </div>
        </div>
      </div>
    </section>
  )
}

const SPAN = ['lg:col-span-7', 'lg:col-span-5', 'lg:col-span-5', 'lg:col-span-7', 'lg:col-span-7', 'lg:col-span-5']

function Products() {
  return (
    <section id="criacoes" className="gutter relative mx-auto max-w-[1500px] py-20 md:py-32">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <Printed className="h2" lines={['Gire, mexa,', <span className="text-agua">escolha a sua.</span>]} />
        <p className="lead flex items-center gap-3">
          <Rotate3d className="size-7 shrink-0 text-laranja" aria-hidden /> Arraste cada peça para ver por todos os lados.
        </p>
      </div>
      <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-12 lg:gap-6">
        {PRODUCTS.map((p, i) => (
          <Rise key={p.id} className={SPAN[i]} delay={(i % 2) * 0.1}>
            <TiltCard className="group h-full rounded-[1.75rem]" style={{ background: `radial-gradient(90% 75% at 50% 30%, ${p.color}, color-mix(in oklab, ${p.color} 38%, #0b0c38) 100%)` }}>
              <div className="lines flex h-full flex-col">
                <Stage3D make={() => productStage(p.id)} className="h-72 sm:h-64 md:h-80 xl:h-96" label={`${p.name} em 3D, arraste para girar`} />
                <div className="flex flex-1 flex-col px-6 pb-6 md:px-8 md:pb-8">
                  <p className="text-sm font-bold text-[#ffe9b8]">{p.tag}</p>
                  <h3 className="mt-1 text-[clamp(1.5rem,2.2vw,2.25rem)]">{p.name}</h3>
                  <p className="mt-3 max-w-md leading-relaxed text-white/90">{p.text}</p>
                  <a href={INSTAGRAM_DM} target="_blank" rel="noreferrer" aria-label={`Encomendar ${p.name} no Instagram`} className="mt-auto inline-flex min-h-11 w-fit items-center gap-2 pt-4 font-display font-bold underline decoration-2 underline-offset-[6px] transition-colors hover:text-[#ffe9b8]">
                    Encomendar <Insta />
                  </a>
                </div>
              </div>
            </TiltCard>
          </Rise>
        ))}
      </div>
      <Rise className="mt-10">
        <p className="lead !max-w-2xl">
          Não achou o que queria? Manda a foto ou a ideia no{' '}
          <a className="font-bold text-agua underline underline-offset-4" href={INSTAGRAM_URL} target="_blank" rel="noreferrer">
            @{INSTAGRAM_USER.replaceAll('_', '_​')}
          </a>
          . Também fazemos peças sob encomenda.
        </p>
      </Rise>
    </section>
  )
}

function Night() {
  const [night, setNight] = useState(false)
  const ctl = useRef({ night })
  ctl.current.night = night
  const pulled = useRef(false)
  const toggle = () => setNight((n) => !n)
  const end = (_: unknown, i: PanInfo) => {
    if (i.offset.y > 18) {
      pulled.current = true
      toggle()
      setTimeout(() => (pulled.current = false), 80)
    }
  }
  return (
    <section id="noite" className={cn('relative overflow-hidden transition-colors duration-700', night ? 'bg-[#020208] text-white' : 'bg-[#ded6ff] text-[#170f4d]')}>
      <div className={cn('pointer-events-none absolute inset-0 transition-opacity duration-700', night ? 'opacity-0' : 'opacity-100')} style={{ background: 'radial-gradient(60% 70% at 68% 0%, #fff6dc, transparent 70%)' }} />
      <div className="pointer-events-none absolute inset-0 transition-opacity duration-1000" style={{ opacity: night ? 1 : 0, background: 'radial-gradient(45% 40% at 60% 50%, #0d6b3540, transparent 70%), radial-gradient(40% 25% at 60% 82%, #0f5aa545, transparent 70%)' }} />
      <div className="gutter relative mx-auto grid max-w-[1500px] items-center gap-x-6 py-16 md:min-h-[min(100svh,60rem)] md:grid-cols-[minmax(0,4fr)_minmax(0,6fr)] md:py-0">
        <div className="relative z-10 max-md:pr-20">
          <Printed className="h2" lines={['De dia', 'ele é lindo.']} />
          <p className={cn('h2 mt-1 font-display font-extrabold leading-[1.02] tracking-[-0.035em] transition-all duration-700', night ? 'text-[#5dff9b] [text-shadow:0_0_34px_#1cff7299]' : 'text-[#170f4d]/25')}>À noite ele é mágico.</p>
          <p className={cn('lead mt-6', !night && '!text-[#3a2f80]')}>O filamento guarda a luz do dia e devolve quando tudo apaga. Puxe a cordinha e veja.</p>
        </div>
        <Stage3D make={() => nightStage(ctl.current)} className="h-[26rem] max-md:-mx-5 md:h-[min(88svh,48rem)]" label="Dragão articulado e gatinhos fantasmas que brilham no escuro" />
      </div>
      <motion.button
        type="button"
        aria-pressed={night}
        onClick={() => !pulled.current && toggle()}
        drag="y"
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.4 }}
        dragSnapToOrigin
        onDragEnd={end}
        whileTap={{ y: 14 }}
        className="absolute -top-28 right-4 z-20 flex w-20 cursor-grab touch-none flex-col items-center md:right-[5%]"
        aria-label={night ? 'Acender a luz' : 'Apagar a luz'}
      >
        <span className={cn('h-52 w-1 rounded', night ? 'bg-[#2c2a55]' : 'bg-[#8377c9]')} />
        <span className={cn('size-10 rounded-full transition-all duration-500', night ? 'bg-[#5dff9b] shadow-[0_0_34px_8px_#1cff7288]' : 'bg-laranja shadow-[0_5px_0_#b86a0f]')} />
        <span className="mt-3 text-center font-display text-sm font-bold leading-tight">{night ? 'Acender a luz' : 'Apagar a luz'}</span>
      </motion.button>
    </section>
  )
}

function TagMaker() {
  const [name, setName] = useState('Lucas')
  const [base, setBase] = useState(FILAMENTS[1])
  const [letters, setLetters] = useState(FILAMENTS[3])
  const [state, setState] = useState<'idle' | 'ok' | 'fail'>('idle')
  const ctl = useRef<TagControl>({ name, base: base.hex, letters: letters.hex })
  Object.assign(ctl.current, { name, base: base.hex, letters: letters.hex })
  const msg = `Oi! Quero encomendar um chaveiro com o nome "${name.trim()}", base ${base.name.toLowerCase()} e letras na cor ${letters.name.toLowerCase()}.`
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(msg)
      setState('ok')
    } catch {
      setState('fail')
    }
    setTimeout(() => setState('idle'), 4000)
  }
  return (
    <section id="chaveiro" className="relative overflow-hidden bg-[radial-gradient(60%_70%_at_30%_50%,#3a159f,transparent_75%)]">
      <div className="gutter mx-auto grid max-w-[1500px] items-center gap-8 py-20 md:py-28 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <Stage3D make={() => tagStage(ctl.current)} className="h-72 max-lg:order-2 max-lg:-mx-4 md:h-[28rem] lg:h-[36rem]" label={`Prévia em 3D do chaveiro com o nome ${name}`} />
        <div className="contents lg:block">
          <div className="max-lg:order-1">
            <Printed className="h2" lines={['Seu nome,', <span className="text-agua">seu chaveiro.</span>]} />
            <p className="lead mt-4">Escreva, escolha as cores e veja pronto antes de pedir.</p>
          </div>
          <div className="flex flex-col gap-6 max-lg:order-3 lg:mt-8">
            <div>
              <label htmlFor="nome" className="mb-2 block font-semibold">
                Nome no chaveiro
              </label>
              <input id="nome" value={name} maxLength={12} autoComplete="off" onChange={(e) => setName(e.target.value)} className="w-full rounded-2xl bg-deep px-5 py-4 font-display text-xl font-bold text-white ring-2 ring-violeta/70 outline-none focus:ring-agua" />
              <p className="mt-2 text-sm text-mist">Até 12 caracteres.</p>
            </div>
            <Swatches label="Base" value={base} onChange={setBase} />
            <Swatches label="Letras" value={letters} onChange={setLetters} />
            <div>
              <a href={INSTAGRAM_DM} target="_blank" rel="noreferrer" onClick={(e) => (name.trim() ? void copy() : (e.preventDefault(), document.getElementById('nome')?.focus()))} className="btn btn-main w-full">
                {state === 'ok' ? <Check className="size-5" /> : <Copy className="size-5" />}
                {state === 'ok' ? 'Pedido copiado' : 'Copiar pedido e abrir Instagram'}
              </a>
              <p className="mt-5 select-all leading-relaxed text-mist">{msg}</p>
              <p role="status" className="mt-2 min-h-6 text-sm font-semibold text-agua">
                {state === 'ok' && 'Agora é só colar na conversa.'}
                {state === 'fail' && 'Não deu para copiar. Selecione o texto acima e copie.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

const STEPS = [
  ['Conte a ideia', 'Mande foto, desenho, link ou só a descrição pelo Instagram.', '#35c9bd'],
  ['Combine os detalhes', 'Tamanho, cores e acabamento. Você recebe o valor e o prazo.', '#8f66ff'],
  ['A gente imprime', 'Camada por camada, com acabamento conferido na mão.', '#ee3f77'],
  ['Receba sua peça', 'Pronta para brincar, presentear ou exibir na estante.', '#ff9a26'],
]
function Steps() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.6'] })
  const full = reducedMotion()
  return (
    <section id="encomendar" className="gutter mx-auto max-w-[1500px] py-20 md:py-28">
      <Printed className="h2" lines={['Da sua cabeça', <span className="text-agua">para a sua mão.</span>]} />
      <div ref={ref} className="relative mt-12 lg:mt-16 lg:pt-44">
        <svg viewBox="0 0 1400 200" preserveAspectRatio="none" className="absolute inset-x-0 top-0 hidden h-40 w-full overflow-visible lg:block" aria-hidden>
          <defs>
            <linearGradient id="fil">
              {STEPS.map(([, , c], i) => (
                <stop key={c} offset={i / 3} stopColor={c} />
              ))}
            </linearGradient>
          </defs>
          {[0, 9, 18].map((o) => (
            <motion.path key={o} d={`M-60 ${120 + o} C 60 ${o - 20}, 190 ${-10 + o}, 300 ${110 + o} S 530 ${210 - o}, 640 ${100 + o} S 880 ${-20 + o}, 990 ${100 + o} S 1230 ${200 - o}, 1460 ${50 + o}`} fill="none" stroke="url(#fil)" strokeWidth="4" strokeLinecap="round" vectorEffect="non-scaling-stroke" style={full ? undefined : { pathLength: scrollYProgress }} />
          ))}
        </svg>
        <div className="absolute inset-y-2 left-[1.05rem] w-1 overflow-hidden rounded bg-white/10 lg:hidden">
          <motion.div className="h-full w-full origin-top bg-gradient-to-b from-teal via-violeta to-laranja" style={full ? undefined : { scaleY: scrollYProgress }} />
        </div>
        <ol className="grid gap-10 lg:grid-cols-4 lg:gap-8">
          {STEPS.map(([t, d, c], i) => (
            <li key={t} className="relative pl-16 lg:pl-0">
              <Rise delay={i * 0.12}>
                <span className="absolute left-0 top-0 grid size-10 place-items-center rounded-full font-display text-lg font-extrabold text-ink lg:static lg:mb-5 lg:size-14 lg:text-2xl" style={{ background: c }}>
                  {i + 1}
                </span>
                <h3 className="text-2xl xl:text-3xl">{t}</h3>
                <p className="mt-3 max-w-xs leading-relaxed text-mist">{d}</p>
              </Rise>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="relative overflow-hidden bg-[radial-gradient(70%_90%_at_75%_60%,#3a159f,transparent_70%)]">
      <div className="gutter mx-auto grid max-w-[1500px] items-center gap-6 pt-10 md:grid-cols-2">
        <div className="max-md:order-2 max-md:text-center">
          <Printed className="text-[clamp(2.3rem,5.6vw,5rem)]" lines={['Imaginou?', <span className="text-agua">A gente imprime.</span>]} />
          <p className="lead mt-5 max-md:mx-auto">Encomendas abertas. Chame no Instagram e conte o que você quer ver virar peça.</p>
          <a href={INSTAGRAM_DM} target="_blank" rel="noreferrer" className="btn btn-main mt-7 max-sm:w-full">
            <Insta /> Chamar no Instagram
          </a>
        </div>
        <div className="relative">
          <Stage3D make={badgeStage} className="h-[22rem] md:h-[36rem]" label="Logo Universo da Imaginação 3D girando, com carretéis em órbita" />
          <img src="./img/logo.webp" alt="" className="fallback absolute inset-0 m-auto w-64" />
        </div>
      </div>
      <div className="gutter mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-4 py-8 pb-[max(2rem,env(safe-area-inset-bottom))] text-mist">
        <p>Universo da Imaginação 3D</p>
        <p>
          Desenvolvido por{' '}
          <a href="https://cassidori.dev" target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center font-semibold text-agua underline decoration-2 underline-offset-4 hover:text-white">
            cassidori.dev
          </a>
        </p>
        <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 font-semibold hover:text-white">
          <Insta /> @{INSTAGRAM_USER}
        </a>
      </div>
    </footer>
  )
}

export default function App() {
  const [ready, setReady] = useState(reducedMotion)
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 1450)
    return () => clearTimeout(t)
  }, [])
  const sep = <i className="mx-[0.35em] inline-block size-[0.42em] rotate-45 rounded-[0.08em] bg-laranja align-middle" />
  return (
    <>
      <a href="#criacoes" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[110] focus:rounded-xl focus:bg-agua focus:p-4 focus:text-ink">
        Ir para as criações
      </a>
      <Loader done={ready} />
      <CursorFilament />
      <Header />
      <main>
        <Hero ready={ready} />
        <PrintSection />
        <div className="relative z-10 -rotate-2 scale-105 bg-violeta py-4 md:py-6">
          <VelocityScroll
            className="font-display text-[clamp(1.75rem,4.5vw,4rem)] font-extrabold leading-tight tracking-[-0.03em]"
            rows={[
              <>chaveiros{sep}dragões articulados{sep}gatinhos fantasmas{sep}</>,
              <span className="text-agua">canecas{sep}polvos{sep}decoração{sep}peças personalizadas{sep}</span>,
            ]}
          />
        </div>
        <Products />
        <Night />
        <TagMaker />
        <Steps />
      </main>
      <Footer />
    </>
  )
}
