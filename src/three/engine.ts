import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { reducedMotion } from '@/lib/utils'

/** Um único contexto WebGL desenha todas as vitrines e copia o resultado para canvases 2D. */
export interface View {
  el: HTMLElement
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
  stage: Stage
  w: number
  h: number
  visible: boolean
  px: number
  py: number
  spin: number
  vel: number
  dragging: boolean
  drawn: boolean
}
export interface Stage {
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  resize?(w: number, h: number): void
  update(t: number, dt: number, v: View): void
  tap?(): void
}

const pointer = { x: 0, y: 0 }
const views = new Set<View>()
let renderer: THREE.WebGLRenderer | null = null
let env: THREE.Texture | null = null
let failed = false
let bufW = 0
let bufH = 0
let quality = 1
let slow = 0
let last = 0
let time = 0

export function getRenderer() {
  if (renderer || failed) return renderer
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
  } catch {
    failed = true
    document.documentElement.classList.add('no-webgl')
    return null
  }
  const pm = new THREE.PMREMGenerator(renderer)
  env = pm.fromScene(new RoomEnvironment(), 0.04).texture
  pm.dispose()
  renderer.setPixelRatio(1)
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.toneMappingExposure = 0.9
  renderer.localClippingEnabled = true
  renderer.setScissorTest(true)
  renderer.setClearColor(0, 0)
  addEventListener(
    'pointermove',
    (e) => {
      pointer.x = (e.clientX / innerWidth) * 2 - 1
      pointer.y = (e.clientY / innerHeight) * 2 - 1
    },
    { passive: true },
  )
  requestAnimationFrame(frame)
  return renderer
}

const io = new IntersectionObserver(
  (es) => es.forEach((e) => views.forEach((v) => v.el === e.target && (v.visible = e.isIntersecting))),
  { rootMargin: '80px' },
)
const ro = new ResizeObserver((es) => es.forEach((e) => views.forEach((v) => v.el === e.target && measure(v))))

function measure(v: View) {
  const dpr = Math.min(devicePixelRatio || 1, innerWidth < 768 ? 1.75 : 1.6) * quality
  v.w = Math.max(1, Math.round(v.el.clientWidth * dpr))
  v.h = Math.max(1, Math.round(v.el.clientHeight * dpr))
  v.canvas.width = v.w
  v.canvas.height = v.h
  v.stage.camera.aspect = v.w / v.h
  v.stage.resize?.(v.el.clientWidth, v.el.clientHeight)
  v.stage.camera.updateProjectionMatrix()
}

export function mount(el: HTMLElement, canvas: HTMLCanvasElement, make: () => Stage) {
  if (!getRenderer()) return () => {}
  const stage = make()
  stage.scene.environment = env
  const v: View = { el, canvas, ctx: canvas.getContext('2d')!, stage, w: 1, h: 1, visible: false, px: 0, py: 0, spin: 0, vel: 0, dragging: false, drawn: false }
  views.add(v)
  io.observe(el)
  ro.observe(el)
  measure(v)

  let lx = 0
  let moved = 0
  const down = (e: PointerEvent) => {
    v.dragging = true
    lx = e.clientX
    moved = 0
  }
  const move = (e: PointerEvent) => {
    if (!v.dragging) return
    const d = e.clientX - lx
    moved += Math.abs(d)
    lx = e.clientX
    v.spin += d * 0.011
    v.vel = d * 0.5
  }
  const up = (e: PointerEvent) => {
    if (v.dragging && moved < 6 && e.type === 'pointerup') stage.tap?.()
    v.dragging = false
  }
  el.addEventListener('pointerdown', down)
  addEventListener('pointermove', move, { passive: true })
  addEventListener('pointerup', up)
  addEventListener('pointercancel', up)

  return () => {
    views.delete(v)
    io.unobserve(el)
    ro.unobserve(el)
    el.removeEventListener('pointerdown', down)
    removeEventListener('pointermove', move)
    removeEventListener('pointerup', up)
    removeEventListener('pointercancel', up)
    stage.scene.traverse((o) => {
      const m = o as THREE.Mesh
      m.geometry?.dispose()
      const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : []
      mats.forEach((x) => x.dispose())
    })
  }
}

function frame(now: number) {
  requestAnimationFrame(frame)
  const raw = (now - last) / 1000
  last = now
  const dt = Math.min(raw, 0.05)
  const calm = reducedMotion()
  if (!calm) time += dt
  // reduz a resolução sozinho se o aparelho não acompanhar
  if (raw < 0.2) slow = Math.max(0, slow + (raw > 0.03 ? 1 : -0.5))
  if (slow > 45 && quality > 0.55) {
    quality *= 0.8
    slow = 0
    views.forEach(measure)
  }
  const r = renderer!
  const live = [...views].filter((v) => v.visible)
  const mw = Math.max(bufW, ...live.map((v) => v.w))
  const mh = Math.max(bufH, ...live.map((v) => v.h))
  if (mw !== bufW || mh !== bufH) {
    bufW = mw
    bufH = mh
    r.setSize(bufW, bufH, false)
  }
  for (const v of live) {
    const k = 1 - Math.exp(-dt * 5)
    if (!calm) {
      v.px += (pointer.x - v.px) * k
      v.py += (pointer.y - v.py) * k
    }
    if (!v.dragging) v.spin += v.vel * dt
    v.vel *= Math.exp(-dt * (v.dragging ? 6 : 2.2))
    v.stage.update(time, dt, v)
    r.setViewport(0, 0, v.w, v.h)
    r.setScissor(0, 0, v.w, v.h)
    r.clear()
    r.render(v.stage.scene, v.stage.camera)
    v.ctx.globalCompositeOperation = 'copy'
    v.ctx.drawImage(r.domElement, 0, bufH - v.h, v.w, v.h, 0, 0, v.w, v.h)
    if (!v.drawn) {
      v.drawn = true
      v.el.dataset.ready = ''
    }
  }
}
