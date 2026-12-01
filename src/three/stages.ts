import * as THREE from 'three'
import { FontLoader } from 'three/addons/loaders/FontLoader.js'
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import fontData from './montserrat.json'
import { getRenderer, type Stage } from './engine'
import * as M from './models'
import type { ProductId } from '@/lib/shop'

const lerp = THREE.MathUtils.lerp
const cam = (fov: number, z: number, y = 0) => {
  const c = new THREE.PerspectiveCamera(fov, 1, 0.1, 80)
  c.position.set(0, y, z)
  return c
}
function lights(scene: THREE.Scene, k = 1) {
  const add = (c: string, i: number, x: number, y: number, z: number) => {
    const l = new THREE.DirectionalLight(c, i * k)
    l.position.set(x, y, z)
    scene.add(l)
  }
  add('#ffffff', 1.25, 3, 5, 6)
  add('#8b5cff', 2.4, -6, 2, -4)
  add('#ff8a3d', 1.5, 6, -3, -2)
  scene.environmentIntensity = 0.5 * k
}
function glowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const x = c.getContext('2d')!
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.35, 'rgba(255,255,255,.35)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  x.fillStyle = g
  x.fillRect(0, 0, 64, 64)
  return new THREE.CanvasTexture(c)
}

/** Feixes de filamento, como as ondas da logo. */
function filaments(count: number, strands: number, span: number) {
  const N = 140
  const pos: number[] = []
  const data: number[] = []
  for (let b = 0; b < count; b++)
    for (let s = 0; s < strands; s++)
      for (let i = 0; i < N; i++)
        for (const j of [i, i + 1]) {
          pos.push((j / N - 0.5) * span, 0, 0)
          data.push(j / N, s / strands - 0.5, b)
        }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('d', new THREE.Float32BufferAttribute(data, 3))
  const m = new THREE.ShaderMaterial({
    uniforms: { t: { value: 0 } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec3 d;uniform float t;varying vec3 vC;varying float vA;
      void main(){vec3 p=position;float b=d.z;float w=p.x*.42+b*2.1;
      float tw=sin(d.x*7.+t*.35+b*1.7);
      p.y+=sin(w+t*.45)*1.5+(b-1.)*2.1+d.y*tw*1.5;
      p.z+=-3.5+cos(w*.8-t*.3)*1.3+d.y*cos(d.x*7.+t*.35)*1.2;
      vec3 a=vec3(.17,.83,.8),c=vec3(.55,.28,1.),e=vec3(1.,.3,.5),f=vec3(1.,.6,.15);
      float k=fract(d.x+b*.23)*3.;vC=k<1.?mix(a,c,k):k<2.?mix(c,e,k-1.):mix(e,f,k-2.);
      vA=smoothstep(0.,.15,d.x)*smoothstep(1.,.85,d.x)*(.2+.5*pow(.5+.5*sin(d.x*20.-t*1.8+d.y*3.+b),6.));
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader: 'varying vec3 vC;varying float vA;void main(){gl_FragColor=vec4(vC,vA);}',
  })
  const l = new THREE.LineSegments(g, m)
  l.frustumCulled = false
  return l
}
function dust(n: number, r: number) {
  const pos: number[] = []
  const col: number[] = []
  const pal = ['#a5eefb', '#7a4df0', '#ff9a26', '#ee3f77', '#35c9bd', '#ffffff'].map((c) => new THREE.Color(c))
  for (let i = 0; i < n; i++) {
    pos.push((Math.random() - 0.5) * r * 2, (Math.random() - 0.5) * r * 1.2, -Math.random() * 9 + 2)
    const c = pal[i % pal.length]
    col.push(c.r, c.g, c.b)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  return new THREE.Points(g, new THREE.PointsMaterial({ size: 0.11, map: glowTexture(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))
}

/** A logo original, sem retoque, como face de um medalhão. */
function medallion() {
  const g = new THREE.Group()
  const tex = new THREE.TextureLoader().load(import.meta.env.BASE_URL + 'img/logo.webp')
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = getRenderer()?.capabilities.getMaxAnisotropy() ?? 1
  const R = 2.02
  const a = new THREE.Mesh(new THREE.CircleGeometry(R, 96), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }))
  a.position.z = 0.15
  const b = a.clone()
  b.position.z = -0.15
  b.rotation.y = Math.PI
  const pts: THREE.Vector2[] = []
  for (let i = 0; i <= 60; i++) pts.push(new THREE.Vector2(R - 0.01 + Math.abs(Math.sin((i / 60) * Math.PI * 5)) * 0.04, -0.17 + (i / 60) * 0.34))
  const edge = new THREE.Mesh(new THREE.LatheGeometry(pts, 128), new THREE.MeshStandardMaterial({ color: '#5a3df0', roughness: 0.25, metalness: 0.55, side: THREE.DoubleSide }))
  edge.rotation.x = Math.PI / 2
  g.add(a, b, edge)
  return g
}

export function heroStage(): Stage {
  const scene = new THREE.Scene()
  const camera = cam(38, 11)
  lights(scene, 1.15)
  const root = new THREE.Group()
  const coin = medallion()
  root.add(coin)
  const fil = filaments(3, 16, 26)
  const pts = dust(170, 12)
  scene.add(fil, pts, root)
  const cube = M.logoCube()
  // objeto, raio, altura, fase, escala
  const items: [THREE.Object3D, number, number, number, number][] = [
    [M.spool('#35c9bd'), 3.05, 1.1, 0.1, 0.46],
    [M.spool('#7a4df0'), 3.25, -0.9, 1.0, 0.42],
    [M.spool('#ee3f77'), 3.0, -1.6, 2.2, 0.48],
    [M.spool('#ff9a26'), 3.2, 1.7, 3.0, 0.4],
    [M.gear(), 3.1, 0.6, 3.9, 0.46],
    [M.wireCube(), 2.8, 2.1, 4.8, 0.32],
    [M.starKey(), 3.2, -0.4, 5.4, 0.34],
    [cube, 2.7, -2.05, 4.4, 0.36],
    [M.crystal('#8a5cf5'), 2.6, -1.9, 0.5, 0.26],
    [M.crystal('#ff5c8a'), 2.7, 2.1, 1.6, 0.24],
    [M.crystal('#35c9bd'), 3.4, 0.1, 2.6, 0.28],
  ]
  items.forEach(([o, , , , s]) => {
    o.scale.multiplyScalar(s)
    root.add(o)
  })
  let boom = 0
  return {
    scene,
    camera,
    resize(w, h) {
      const wide = matchMedia('(orientation: landscape) and (min-width: 560px)').matches
      const halfH = Math.tan(19 * (Math.PI / 180)) * 11
      const halfW = halfH * (w / h)
      root.scale.setScalar(wide ? Math.min(1.05, (halfW * 0.47) / 3.1, halfH / 3) : Math.min(1, halfW / 2.75, (halfH * 0.5) / 2.6))
      root.position.set(wide ? halfW * 0.48 : 0, wide ? -0.1 : halfH * 0.43, 0)
    },
    tap() {
      boom = 1
    },
    update(t, dt, v) {
      ;(fil.material as THREE.ShaderMaterial).uniforms.t.value = t
      pts.rotation.z = t * 0.01
      const scroll = Math.min(1, scrollY / innerHeight)
      coin.rotation.y = v.spin + Math.sin(t * 0.6) * 0.16 + v.px * 0.25
      coin.rotation.x = v.py * 0.16 + scroll * 0.7
      boom *= Math.exp(-dt * 1.3)
      const spread = 1 + boom * 0.35 + scroll * 0.5
      const go = t ? dt : 0
      items.forEach(([o, r, y, p], i) => {
        const a = p + t * 0.16 + v.spin * 0.35
        o.position.set(Math.sin(a) * r * spread, y * spread + Math.sin(t * 0.9 + i) * 0.12, Math.cos(a) * 1.5)
        // quem passa na frente sobe ou desce para não cobrir o nome na logo
        const front = Math.max(0, Math.cos(a)) * Math.max(0, 1 - Math.abs(Math.sin(a)))
        o.position.y += (y >= 0.5 ? 1 : -1) * front * Math.max(0, 2 - Math.abs(y)) * 1.1
        o.rotation.x += go * (0.25 + i * 0.02 + boom * 4)
        o.rotation.y += go * (0.3 + boom * 5)
      })
      cube.children.forEach((c) => c.position.copy(c.userData.home).multiplyScalar(1 + Math.max(0, Math.sin(t * 1.3)) * 0.45 + boom))
      camera.position.x = v.px * 0.5
      camera.position.y = -v.py * 0.35
      camera.lookAt(0, 0, 0)
    },
  }
}

export interface PrintControl {
  progress: number
  color: string
  model: 'cat' | 'octopus' | 'monk'
}
export function printStage(ctl: PrintControl): Stage {
  const scene = new THREE.Scene()
  const camera = cam(34, 13, 3.6)
  lights(scene)
  const p = M.printer()
  scene.add(p.g)
  const plane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0)
  const mat = M.plastic(ctl.color, 24, { clippingPlanes: [plane] })
  const inner = new THREE.MeshBasicMaterial({ side: THREE.BackSide, clippingPlanes: [plane] })
  const spoolMat = (p.spool.children[2] as THREE.Mesh).material as THREE.MeshStandardMaterial
  const build = (g: THREE.Group, scale: number, y: number) => {
    const o = new THREE.Group()
    g.scale.setScalar(scale)
    g.position.y = y
    o.add(g)
    const list: THREE.Mesh[] = []
    g.traverse((m) => m instanceof THREE.Mesh && list.push(m))
    list.forEach((m) => {
      if (m.material === mat) m.add(new THREE.Mesh(m.geometry, inner))
      else (m.material as THREE.Material).clippingPlanes = [plane]
    })
    o.visible = false
    scene.add(o)
    return o
  }
  const models = {
    cat: { o: build(M.cat(mat, 1), 1.15, 0), h: 3.05, r: 0.75 },
    octopus: { o: build(M.octopus(mat), 0.95, 0.62), h: 2.15, r: 1.1 },
    monk: { o: build(M.monk(mat), 1.22, 0.96), h: 3.1, r: 0.75 },
  }
  const hot = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: '#ffb35c', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }))
  hot.scale.setScalar(0.7)
  scene.add(hot)
  const col = new THREE.Color()
  let shown = 0
  return {
    scene,
    camera,
    resize(w, h) {
      const a = w / h
      camera.position.z = a < 0.8 ? 19 : a < 1.1 ? 15.5 : 14
    },
    update(t, dt, v) {
      const ease = (k: number) => 1 - Math.exp(-dt * k)
      shown = lerp(shown, ctl.progress, ease(8))
      const m = models[ctl.model]
      for (const k of Object.values(models)) k.o.visible = k === m
      mat.color.lerp(col.set(ctl.color), ease(6))
      inner.color.copy(mat.color).multiplyScalar(0.75)
      spoolMat.color.copy(mat.color)
      const y = Math.max(0.001, shown * m.h)
      plane.constant = y
      const done = shown > 0.985
      const busy = shown > 0.002 && !done
      p.gantry.position.y = lerp(p.gantry.position.y, y + (done ? 0.75 : 0), ease(9))
      const r = m.r * (1 - shown * 0.5)
      p.carriage.position.x = lerp(p.carriage.position.x, busy ? Math.cos(t * 5) * r : done ? -1.6 : 0, ease(12))
      p.tool.position.z = lerp(p.tool.position.z, busy ? Math.sin(t * 3.7) * r * 0.55 : 0, ease(12))
      hot.position.set(p.carriage.position.x, p.gantry.position.y + 0.02, p.tool.position.z)
      hot.material.opacity = busy ? 0.75 + Math.sin(t * 30) * 0.15 : 0
      p.spool.rotation.x = -shown * 12
      scene.rotation.y = -0.42 + v.spin + v.px * 0.14
      camera.lookAt(0, 2.75, 0)
    },
  }
}

const rainbow = (k: number) => new THREE.Color().setHSL(lerp(0.64, 0.16, Math.min(1, Math.max(0, Math.sin(k * 9)) * 0.45 + k * 0.6)), 0.9, 0.45)
export function productStage(id: ProductId): Stage {
  const scene = new THREE.Scene()
  const camera = cam(32, 7.6, 1.2)
  lights(scene)
  let o: THREE.Object3D
  let base = 0
  if (id === 'cat') o = M.catTrio()
  else if (id === 'dragon') {
    o = M.dragon((k) => M.plastic(rainbow(k), 30, { metalness: 0.35, roughness: 0.28 }))
    o.scale.setScalar(0.54)
    base = 0.9
  } else if (id === 'octopus') o = M.octopus()
  else if (id === 'mug') {
    o = M.mug()
    o.position.set(-0.2, -0.1, 0)
    base = -0.45
  } else if (id === 'keys') {
    o = M.keys()
    o.position.y = -0.1
    o.scale.setScalar(0.66)
  } else {
    o = M.monk()
    o.position.y = -0.4
  }
  const holder = new THREE.Group()
  holder.add(o)
  const piv = new THREE.Group()
  piv.add(holder)
  if (id === 'dragon') piv.rotation.x = 0.45
  scene.add(piv)
  return {
    scene,
    camera,
    resize(w, h) {
      camera.position.z = w / h < 1.05 ? 8.2 : 6.7
    },
    update(t, _dt, v) {
      o.userData.tick?.(t)
      holder.rotation.y = base + v.spin + (id === 'mug' || id === 'octopus' ? t * 0.35 : Math.sin(t * 0.5) * 0.35)
      holder.position.y = Math.sin(t * 1.1) * 0.06
      camera.lookAt(0, 0, 0)
    },
  }
}

export function nightStage(ctl: { night: boolean }): Stage {
  const scene = new THREE.Scene()
  const camera = cam(34, 10.5, 3.4)
  const key = new THREE.DirectionalLight('#fff3dd', 2.4)
  key.position.set(2, 6, 5)
  const fill = new THREE.HemisphereLight('#ffffff', '#b79aff', 0.6)
  scene.add(key, fill)
  const tex = glowTexture()
  const glow: [THREE.MeshStandardMaterial, number][] = []
  const halos: THREE.SpriteMaterial[] = []
  const halo = (parent: THREE.Object3D, color: string, s: number, y = 0) => {
    const m = new THREE.SpriteMaterial({ map: tex, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 })
    const sp = new THREE.Sprite(m)
    sp.scale.setScalar(s)
    sp.position.y = y
    parent.add(sp)
    halos.push(m)
  }
  const dm = M.plastic('#e9f4e6', 30, { emissive: '#1cff72', emissiveIntensity: 0 })
  glow.push([dm, 0.58])
  const dr = M.dragon(() => dm, 34)
  ;(dr.userData.segs as THREE.Group[]).forEach((s, i) => i % 2 === 0 && halo(s, '#16d45c', 1.5))
  halo(dr.userData.head, '#16d45c', 1.8)
  dr.rotation.y = Math.PI / 2
  dr.position.set(0.3, 0.6, 0)
  const spin = new THREE.Group()
  spin.add(dr)
  const cats = new THREE.Group()
  ;[-2.3, -0.75, 0.75, 2.3].forEach((x, i) => {
    const m = M.plastic('#eef6ff', 22, { emissive: '#1fb4ff', emissiveIntensity: 0, side: THREE.DoubleSide })
    glow.push([m, 0.55])
    const c = M.cat(m, i % 2)
    c.scale.setScalar(0.45)
    c.position.set(x, -1.7, 1.7 - Math.abs(x) * 0.15)
    c.rotation.y = -x * 0.12
    halo(c, '#1f8fff', 3.6, 1.2)
    cats.add(c)
  })
  scene.add(spin, cats)
  let k = 0
  return {
    scene,
    camera,
    resize(w, h) {
      const s = Math.min(1, w / h / 1.2)
      spin.scale.setScalar(Math.max(0.5, s) * 0.8)
      cats.scale.setScalar(Math.max(0.62, s))
    },
    update(t, dt, v) {
      k = lerp(k, ctl.night ? 1 : 0, 1 - Math.exp(-dt * 4.5))
      key.intensity = lerp(1.5, 0, k)
      fill.intensity = lerp(0.5, 0.14, k)
      scene.environmentIntensity = lerp(0.5, 0.02, k)
      const pulse = 0.92 + Math.sin(t * 1.6) * 0.08
      glow.forEach(([m, g]) => (m.emissiveIntensity = k * g * pulse))
      halos.forEach((m) => (m.opacity = k * 0.2 * pulse))
      dr.userData.tick(t * 0.9)
      spin.rotation.y = v.spin + Math.sin(t * 0.3) * 0.12 + v.px * 0.15
      cats.children.forEach((c, i) => (c.position.y = -1.7 + Math.abs(Math.sin(t * 2 + i * 0.9)) * 0.1))
      camera.lookAt(0, -0.1, 0)
    },
  }
}

const font = new FontLoader().parse(fontData as never)
const glyphs = (fontData as unknown as { glyphs: Record<string, unknown> }).glyphs
/** Troca por letra sem acento o que a fonte 3D não tiver. */
const safe = (s: string) =>
  [...s].map((c) => {
    const plain = c.normalize('NFD')[0]
    return glyphs[c] ? c : glyphs[plain] ? plain : ''
  }).join('')

export interface TagControl {
  name: string
  base: string
  letters: string
}
export function tagStage(ctl: TagControl): Stage {
  const scene = new THREE.Scene()
  const camera = cam(32, 9)
  lights(scene, 1.1)
  const tag = new THREE.Group()
  const piv = new THREE.Group()
  piv.add(tag)
  scene.add(piv)
  const base = M.plastic(ctl.base, 30)
  const top = M.plastic(ctl.letters, 30)
  const rg = M.ring(3)
  rg.rotation.z = Math.PI / 2
  tag.add(rg)
  let parts: THREE.Mesh[] = []
  let cur = ''
  let half = 2
  let pop = 0
  let viewW = 3
  const c = new THREE.Color()
  const fit = () => tag.scale.setScalar(Math.min(1.3, viewW / (half + 0.85)))
  const rebuild = () => {
    cur = ctl.name
    parts.forEach((m) => {
      m.geometry.dispose()
      tag.remove(m)
    })
    const g = new TextGeometry(safe(cur).trim() || '3D', { font, size: 0.78, depth: 0.2, curveSegments: 6, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.03, bevelSegments: 2 })
    g.computeBoundingBox()
    const b = g.boundingBox!
    const w = b.max.x - b.min.x
    const h = b.max.y - b.min.y
    g.translate(-b.min.x - w / 2, -b.min.y - h / 2, 0.14)
    half = w / 2 + 0.5
    parts = [new THREE.Mesh(g, top), new THREE.Mesh(new RoundedBoxGeometry(half * 2, Math.max(1.25, h + 0.5), 0.3, 6, 0.14), base)]
    tag.add(...parts)
    rg.position.x = -half - 0.04
    pop = 1
    fit()
  }
  rebuild()
  return {
    scene,
    camera,
    resize(w, h) {
      viewW = Math.tan((16 * Math.PI) / 180) * 9 * (w / h) * 0.9
      fit()
    },
    update(t, dt, v) {
      if (ctl.name !== cur) rebuild()
      const k = 1 - Math.exp(-dt * 8)
      base.color.lerp(c.set(ctl.base), k)
      top.color.lerp(c.set(ctl.letters), k)
      pop *= Math.exp(-dt * 5)
      tag.position.x = 0.7 * tag.scale.x
      piv.rotation.set(0.12 + v.py * 0.15, v.spin + Math.sin(t * 0.7) * 0.35 + v.px * 0.15, Math.sin(t * 1.1) * 0.04)
      piv.scale.setScalar(1 - pop * 0.12)
      camera.lookAt(0, 0, 0)
    },
  }
}

export function badgeStage(): Stage {
  const scene = new THREE.Scene()
  lights(scene)
  const camera = cam(36, 8.8)
  const coin = medallion()
  scene.add(coin)
  const orb = ['#35c9bd', '#7a4df0', '#ee3f77', '#ff9a26', '#2fa8e6'].map((c) => {
    const s = M.spool(c)
    s.scale.setScalar(0.3)
    scene.add(s)
    return s
  })
  return {
    scene,
    camera,
    update(t, _dt, v) {
      coin.rotation.y = v.spin + Math.sin(t * 0.5) * 0.3
      coin.rotation.x = v.py * 0.15
      orb.forEach((s, i) => {
        const a = (i / orb.length) * Math.PI * 2 + t * 0.4
        s.position.set(Math.cos(a) * 2.4, Math.sin(a) * 2.4, Math.sin(a * 2) * 0.5)
        s.rotation.set(t + i, 0, t * 0.7)
      })
    },
  }
}
