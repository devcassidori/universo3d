import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

type V3 = [number, number, number]
const TAU = Math.PI * 2

/** Plástico impresso: material padrão com as linhas de camada do FDM no relevo. */
export function plastic(color: THREE.ColorRepresentation, lines = 34, o: THREE.MeshStandardMaterialParameters = {}) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.02, ...o })
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vLay;varying vec3 vUpV;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLay=position.y;vUpV=normalize(normalMatrix*vec3(0.,1.,0.));')
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vLay;varying vec3 vUpV;')
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        float lay=vLay*${(lines * TAU).toFixed(1)};
        float layFade=1.-smoothstep(.9,2.6,fwidth(lay));
        normal=normalize(normal+vUpV*sin(lay)*.17*layFade);`,
      )
  }
  m.customProgramCacheKey = () => 'pl' + lines
  return m
}
const mesh = (g: THREE.BufferGeometry, m: THREE.Material, p: V3 = [0, 0, 0], s: V3 | number = 1, r: V3 = [0, 0, 0]) => {
  const o = new THREE.Mesh(g, m)
  o.position.set(...p)
  if (typeof s === 'number') o.scale.setScalar(s)
  else o.scale.set(...s)
  o.rotation.set(...r)
  return o
}
const group = (...c: THREE.Object3D[]) => {
  const g = new THREE.Group()
  if (c.length) g.add(...c)
  return g
}
const vec2 = (a: number[][]) => a.map(([x, y]) => new THREE.Vector2(x, y))
const curve = (a: number[][]) => new THREE.CatmullRomCurve3(a.map(([x, y, z]) => new THREE.Vector3(x, y, z)))
const ball = () => new THREE.SphereGeometry(1, 36, 26)
const black = () => new THREE.MeshStandardMaterial({ color: '#12102a', roughness: 0.25 })
const steel = () => new THREE.MeshStandardMaterial({ color: '#cfd6ea', roughness: 0.22, metalness: 0.95 })

export function spool(color: string, side = '#e9e4f2') {
  const s = new THREE.MeshStandardMaterial({ color: side, roughness: 0.5, side: THREE.DoubleSide })
  const flange = new THREE.LatheGeometry(vec2([[0.24, -0.045], [0.98, -0.045], [1, -0.02], [1, 0.02], [0.98, 0.045], [0.24, 0.045], [0.24, -0.045]]), 48)
  const wind: number[][] = []
  for (let i = 0; i <= 120; i++) wind.push([0.78 + Math.abs(Math.sin((i / 120) * Math.PI * 15)) * 0.055, -0.5 + i / 120])
  const g = group(
    mesh(flange, s, [0, 0.53, 0]),
    mesh(flange, s, [0, -0.53, 0]),
    mesh(new THREE.LatheGeometry(vec2(wind), 56), new THREE.MeshStandardMaterial({ color, roughness: 0.42, side: THREE.DoubleSide })),
    mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.1, 32, 1, true), new THREE.MeshStandardMaterial({ color: '#8a6a55', roughness: 0.8, side: THREE.DoubleSide })),
  )
  return g
}

export function gear(color = '#c2419a') {
  const s = new THREE.Shape()
  const n = 9
  for (let i = 0; i < n; i++)
    [[0, 0.76], [0.2, 0.78], [0.27, 1], [0.6, 1], [0.67, 0.78], [0.87, 0.76]].forEach(([f, r], j) => {
      const a = ((i + f) / n) * TAU
      if (i + j === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r)
      else s.lineTo(Math.cos(a) * r, Math.sin(a) * r)
    })
  const h = new THREE.Path()
  h.absarc(0, 0, 0.44, 0, TAU, true)
  s.holes.push(h)
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.32, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.05, bevelSegments: 3, curveSegments: 24 })
  g.center()
  const m = plastic(color)
  return group(mesh(g, m), mesh(new THREE.TorusGeometry(0.26, 0.09, 14, 36), m))
}

export function wireCube(color = '#ffae1f') {
  const m = plastic(color)
  const g = new THREE.Group()
  const bar = new RoundedBoxGeometry(1.72, 0.24, 0.24, 3, 0.04)
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      g.add(mesh(bar, m, [0, a * 0.74, b * 0.74]))
      g.add(mesh(bar, m, [a * 0.74, b * 0.74, 0], 1, [0, Math.PI / 2, 0]))
      g.add(mesh(bar, m, [a * 0.74, 0, b * 0.74], 1, [0, 0, Math.PI / 2]))
    }
  return g
}

/** O cubo 2×2×2 da logo. */
export function logoCube() {
  const g = new THREE.Group()
  const cols = ['#5b4bea', '#33b8d6', '#f4a650', '#4c6cf0', '#a9c6ff', '#57dcea', '#3d3fd1', '#ffb066']
  const geo = new RoundedBoxGeometry(0.92, 0.92, 0.92, 4, 0.09)
  let i = 0
  for (const x of [-1, 1])
    for (const y of [-1, 1])
      for (const z of [-1, 1]) {
        const c = mesh(geo, new THREE.MeshStandardMaterial({ color: cols[i++], roughness: 0.25, metalness: 0.25 }), [x * 0.5, y * 0.5, z * 0.5])
        c.userData.home = c.position.clone()
        g.add(c)
      }
  return g
}

export const crystal = (color: string) =>
  mesh(new THREE.OctahedronGeometry(1), new THREE.MeshStandardMaterial({ color, roughness: 0.18, metalness: 0.3, flatShading: true }), [0, 0, 0], [0.8, 1.15, 0.8])

/** Bico com a ponta em y≈-0.05. */
export function nozzle() {
  const brass = new THREE.MeshStandardMaterial({ color: '#e5b65a', roughness: 0.28, metalness: 0.9 })
  const st = steel()
  const fin = new THREE.CylinderGeometry(0.46, 0.46, 0.09, 36)
  const g = group(mesh(new THREE.CylinderGeometry(0.2, 0.2, 1.1, 24), st, [0, 0.95, 0]))
  for (let i = 0; i < 5; i++) g.add(mesh(fin, st, [0, 0.7 + i * 0.18, 0]))
  g.add(mesh(new RoundedBoxGeometry(0.72, 0.36, 0.6, 3, 0.05), new THREE.MeshStandardMaterial({ color: '#e8467c', roughness: 0.4, metalness: 0.3 }), [0, 0.43, 0]))
  g.add(mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 6), brass, [0, 0.19, 0]))
  g.add(mesh(new THREE.ConeGeometry(0.17, 0.18, 24), brass, [0, 0.04, 0], 1, [Math.PI, 0, 0]))
  return g
}

const poly = (pts: number[][]) => new THREE.Shape(vec2(pts))
const star = (n = 5, R = 1, r = 0.5) =>
  poly(Array.from({ length: n * 2 }, (_, i) => {
    const a = (i / (n * 2)) * TAU + Math.PI / 2
    const k = i % 2 ? r : R
    return [Math.cos(a) * k, Math.sin(a) * k]
  }))
const ext = (s: THREE.Shape, depth = 0.22, bevel = 0.05) => {
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 24 })
  g.translate(0, 0, -depth / 2)
  return g
}

export function ring(len = 2) {
  const st = steel()
  const g = group(mesh(new THREE.TorusGeometry(0.5, 0.06, 14, 48), st, [0, len * 0.19 + 0.42, 0]))
  for (let i = 0; i < len; i++) g.add(mesh(new THREE.TorusGeometry(0.13, 0.035, 10, 20), st, [0, i * 0.19, 0], 1, [0, i % 2 ? 0 : Math.PI / 2, 0]))
  return g
}

export function starKey(color = '#ff7a35') {
  const m = plastic(color)
  const blade = poly([[-0.15, -0.5], [-0.15, -2], [0.05, -2.2], [0.15, -2.1], [0.15, -1.95], [0.36, -1.9], [0.36, -1.7], [0.2, -1.65], [0.36, -1.5], [0.36, -1.3], [0.15, -1.2], [0.15, -0.5]])
  const r = ring(2)
  r.position.y = 1.02
  return group(mesh(ext(star(5, 0.95, 0.5)), m), mesh(ext(blade, 0.18, 0.03), m), r)
}

export function ufoKey() {
  const dome = new THREE.MeshStandardMaterial({ color: '#bff4ff', roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.75 })
  const yellow = plastic('#ffd84d')
  const r = ring(2)
  r.position.y = 0.88
  const g = group(
    mesh(ball(), plastic('#35c9bd'), [0, 0, 0], [1.15, 0.28, 0.5]),
    mesh(ball(), dome, [0, 0.2, 0], [0.5, 0.55, 0.36]),
    mesh(ext(poly([[-0.45, -0.2], [-0.95, -1.5], [0.95, -1.5], [0.45, -0.2]]), 0.12, 0.04), plastic('#b69cff')),
    mesh(ext(star(5, 0.34, 0.16), 0.1, 0.05), yellow, [0, -0.95, 0.14]),
    r,
  )
  for (let i = -2; i <= 2; i++) g.add(mesh(ball(), yellow, [i * 0.42, -0.02, 0.46 - Math.abs(i) * 0.06], 0.08))
  return g
}

export function keys() {
  const a = starKey()
  a.position.set(-1.1, 0.3, 0)
  const b = ufoKey()
  b.position.set(1.0, 0, 0)
  const g = group(a, b)
  g.scale.setScalar(0.74)
  g.userData.tick = (t: number) => {
    a.rotation.z = Math.sin(t * 1.7) * 0.12
    b.rotation.z = Math.sin(t * 1.4 + 1) * 0.12
  }
  return g
}

export function cat(mat: THREE.Material, pose = 0) {
  const pts: number[][] = []
  for (let i = 0; i <= 40; i++) {
    const k = i / 40
    pts.push([0.84 - 0.36 * Math.pow(k, 1.2) + Math.pow(1 - k, 6) * 0.1, k * 1.5])
  }
  const body = new THREE.LatheGeometry(vec2(pts), 72)
  const p = body.attributes.position
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getZ(i), p.getX(i))
    const w = 1 + Math.sin(a * 8) * 0.085 * Math.pow(Math.max(0, 1 - p.getY(i) / 1.4), 1.6)
    p.setX(i, p.getX(i) * w)
    p.setZ(i, p.getZ(i) * w)
  }
  body.computeVertexNormals()
  const ear = new THREE.ConeGeometry(0.28, 0.5, 24, 1)
  const tail = new THREE.TubeGeometry(curve([[0.5, 0.25, -0.35], [1.05, 0.25, -0.4], [1.3, 0.7, -0.3], [1.1, 1.15, -0.25], [1.32, 1.4, -0.2]]), 40, 0.13, 14)
  const b = black()
  return group(
    mesh(new THREE.CircleGeometry(0.9, 48), mat, [0, 0.005, 0], 1, [Math.PI / 2, 0, 0]),
    mesh(body, mat),
    mesh(ball(), mat, [0, 1.72, 0.04], [0.82, 0.7, 0.72]),
    mesh(ear, mat, [-0.48, 2.34, 0], [1, 1, 0.65], [0, 0, 0.28]),
    mesh(ear, mat, [0.48, 2.34, 0], [1, 1, 0.65], [0, 0, -0.28]),
    mesh(tail, mat),
    mesh(ball(), mat, [1.32, 1.4, -0.2], 0.135),
    mesh(ball(), mat, [-0.3, 0.95, 0.56], [0.17, 0.26, 0.17], [-0.6, 0, 0]),
    mesh(ball(), mat, [0.3, 0.95 + pose * 0.22, 0.56], [0.17, 0.26, 0.17], [-0.6 - pose * 0.9, 0, 0]),
    mesh(ball(), b, [-0.27, 1.75, 0.69], [0.1, 0.15, 0.06]),
    mesh(ball(), b, [0.27, 1.75, 0.69], [0.1, 0.15, 0.06]),
    mesh(ball(), b, [0, 1.58, 0.75], [0.055, 0.04, 0.04]),
  )
}

export function catTrio() {
  const g = new THREE.Group()
  ;[[-1.4, 0.6, 0.3], [0, 0.8, 0], [1.35, 0.6, -0.3]].forEach(([x, s, r], i) => {
    const c = cat(plastic(['#6fd0ff', '#b4ecff', '#86c4ff'][i], 22, { emissive: '#1b8fd6', emissiveIntensity: 0.28, side: THREE.DoubleSide }), i % 2)
    c.position.set(x, -1, i === 1 ? 0.25 : -0.2)
    c.scale.setScalar(s)
    c.rotation.y = r
    g.add(c)
  })
  g.userData.tick = (t: number) => g.children.forEach((c, i) => (c.position.y = -1 + Math.abs(Math.sin(t * 1.8 + i)) * 0.12))
  return g
}

const up = new THREE.Vector3(0, 1, 0)
const mt = new THREE.Matrix4()
/** Vira o +z local do objeto de a para b, no espaço do pai. */
const aim = (o: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3) => o.quaternion.setFromRotationMatrix(mt.lookAt(b, a, up))

export function dragon(colorAt: (k: number) => THREE.MeshStandardMaterial, n = 30) {
  const g = new THREE.Group()
  const segs: THREE.Group[] = []
  const sg = new THREE.SphereGeometry(1, 22, 16)
  const spike = new THREE.ConeGeometry(0.11, 0.42, 4)
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1)
    const m = colorAt(k)
    const s = 0.3 * (i < 4 ? 0.75 + i * 0.07 : 1.02 - Math.pow(k, 1.5) * 0.82)
    const q = s / 0.26
    const seg = group(
      mesh(sg, m, [0, 0, 0], [s, s * 0.88, s * 0.72]),
      mesh(spike, m, [0, s * 0.98, -0.03], q, [-0.45, 0.78, 0]),
      mesh(spike, m, [s * 0.85, s * 0.25, -0.02], q * 0.6, [-0.4, 0.5, -1.2]),
      mesh(spike, m, [-s * 0.85, s * 0.25, -0.02], q * 0.6, [-0.4, 0.5, 1.2]),
    )
    segs.push(seg)
    g.add(seg)
    if (i === 6 || i === 16)
      for (const d of [-1, 1]) {
        seg.add(mesh(sg, m, [d * 0.36, -0.12, 0], [0.22, 0.13, 0.15]), mesh(sg, m, [d * 0.5, -0.26, 0.12], [0.12, 0.1, 0.2]))
        for (const c of [-1, 0, 1]) seg.add(mesh(spike, m, [d * 0.5 + c * 0.08, -0.29, 0.32], 0.36, [1.5, 0, 0]))
      }
  }
  const hm = colorAt(0)
  const eye = black()
  const horn = new THREE.ConeGeometry(0.085, 0.62, 10)
  const head = group(
    mesh(sg, hm, [0, 0.02, 0.02], [0.33, 0.28, 0.36]),
    mesh(new RoundedBoxGeometry(0.36, 0.16, 0.5, 4, 0.07), hm, [0, -0.01, 0.4]),
    mesh(new RoundedBoxGeometry(0.3, 0.1, 0.42, 4, 0.045), hm, [0, -0.17, 0.34], 1, [0.16, 0, 0]),
  )
  for (const d of [-1, 1])
    head.add(
      mesh(horn, hm, [d * 0.17, 0.32, -0.24], 1, [-1, 0, -d * 0.22]),
      mesh(spike, hm, [d * 0.34, 0.02, -0.16], 0.9, [-1.3, 0, -d * 0.8]),
      mesh(sg, hm, [d * 0.1, 0.08, 0.6], 0.06),
      mesh(sg, eye, [d * 0.21, 0.13, 0.25], [0.06, 0.07, 0.07]),
    )
  head.scale.setScalar(1.15)
  g.add(head)
  const a = new THREE.Vector3()
  const b = new THREE.Vector3()
  const pos = (i: number, t: number, o: THREE.Vector3) => {
    const s = i * 0.232
    return o.set(Math.sin(s * 1.15 - t * 1.1) * (1.0 + (i / n) * 0.2), Math.sin(s * 0.9 - t * 1.5) * 0.14, 3.1 - s * 0.9)
  }
  g.userData.segs = segs
  g.userData.head = head
  g.userData.tick = (t: number) => {
    segs.forEach((s, i) => {
      s.position.copy(pos(i, t, a))
      aim(s, a, pos(i - 1, t, b))
    })
    head.position.copy(pos(-1.5, t, a))
    aim(head, a, pos(-3, t, b))
  }
  g.userData.tick(0)
  return g
}

export function octopus(mat: THREE.Material = plastic('#7d55f0', 24)) {
  const g = group(mesh(ball(), mat, [0, 0.55, 0], [0.88, 0.98, 0.86]), mesh(ball(), mat, [0, -0.1, 0], [0.8, 0.42, 0.8]))
  const w = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3 })
  const b = black()
  for (const d of [-1, 1]) {
    g.add(mesh(ball(), w, [d * 0.36, 0.62, 0.7], [0.27, 0.27, 0.16]))
    g.add(mesh(ball(), b, [d * 0.33, 0.58, 0.84], [0.13, 0.13, 0.06]))
  }
  const sg = new THREE.SphereGeometry(1, 22, 16)
  const arms: THREE.Group[][] = []
  for (let a = 0; a < 8; a++) {
    let parent: THREE.Group = group()
    parent.rotation.y = (a / 8) * TAU + 0.39
    parent.position.set(Math.sin(parent.rotation.y) * 0.6, -0.22, Math.cos(parent.rotation.y) * 0.6)
    g.add(parent)
    const chain: THREE.Group[] = []
    for (let i = 0; i < 6; i++) {
      const s = 0.27 - i * 0.026
      const j = group(mesh(sg, mat, [0, 0, 0], [s, s * 0.86, s * 0.92]))
      j.position.z = i ? 0.31 - i * 0.014 : 0.12
      parent.add(j)
      parent = j
      chain.push(j)
    }
    arms.push(chain)
  }
  g.userData.tick = (t: number) =>
    arms.forEach((ch, a) =>
      ch.forEach((j, i) => {
        j.rotation.x = i ? 0.06 - (i > 3 ? 0.35 : 0) + Math.sin(t * 2 + a * 1.4 - i * 0.6) * 0.13 : 0.18
        j.rotation.y = Math.sin(t * 1.5 + a - i * 0.5) * 0.14
      }),
    )
  g.userData.tick(0)
  return g
}

export function mug(color = '#ee3f77') {
  const m = plastic(color, 26, { side: THREE.DoubleSide })
  const dark = plastic('#2a2270', 26)
  const al = steel()
  const g = group(
    mesh(new THREE.LatheGeometry(vec2([[0, -1.25], [0.82, -1.25], [0.88, -1.18], [0.88, 1.1], [0.8, 1.1], [0.8, -1]]), 64), m),
    mesh(new THREE.TubeGeometry(curve([[0.8, 0.75, 0], [1.35, 0.78, 0], [1.6, 0.45, 0], [1.6, -0.5, 0], [1.35, -0.82, 0], [0.8, -0.8, 0]]), 48, 0.15, 16), dark),
    mesh(new THREE.TorusGeometry(0.86, 0.11, 16, 64), dark, [0, 1.06, 0], 1, [Math.PI / 2, 0, 0]),
    mesh(new THREE.TorusGeometry(0.82, 0.1, 16, 64), dark, [0, -1.16, 0], 1, [Math.PI / 2, 0, 0]),
    mesh(new THREE.LatheGeometry(vec2([[0.77, -1], [0.77, 1.2], [0.7, 1.4], [0.67, 1.48], [0.62, 1.48], [0.6, 1.42], [0, 1.42]]), 64), al),
    mesh(new THREE.TorusGeometry(0.14, 0.03, 8, 24), al, [0, 1.46, 0.18], [1, 1.3, 1], [Math.PI / 2, 0, 0]),
  )
  const deco = ext(star(5, 0.36, 0.17), 0.04, 0.03)
  const y = plastic('#ffd84d')
  ;[[0, 0.15, 1], [0.75, -0.4, 0.55], [-0.75, -0.35, 0.65], [2.6, 0.2, 0.9], [3.5, -0.3, 0.6]].forEach(([a, h, s]) =>
    g.add(mesh(deco, y, [Math.sin(a) * 0.89, h, Math.cos(a) * 0.89], s, [0, a, 0.2])),
  )
  return g
}

export function monk(m: THREE.Material = plastic('#efc7a2', 30)) {
  const dk = new THREE.MeshStandardMaterial({ color: '#7d4f3a', roughness: 0.6 })
  const arc = new THREE.TorusGeometry(0.13, 0.024, 8, 20, Math.PI)
  const s = ball()
  const g = group(
    mesh(s, m, [0, 0.98, 0], [0.8, 0.76, 0.74]),
    mesh(s, m, [0, -0.05, 0], [0.64, 0.62, 0.55]),
    mesh(s, m, [0, -0.2, 0.16], [0.58, 0.48, 0.5]),
    mesh(s, m, [0, 0.88, 0.72], [0.09, 0.07, 0.07]),
    mesh(arc, dk, [0, 0.74, 0.7], [0.9, 0.6, 1], [0.25, 0, Math.PI]),
  )
  for (const d of [-1, 1])
    g.add(
      mesh(s, m, [d * 0.82, 0.92, 0], [0.12, 0.26, 0.17]),
      mesh(s, m, [d * 0.55, -0.58, 0.28], [0.58, 0.24, 0.36], [0, -d * 0.45, 0]),
      mesh(s, m, [d * 0.18, -0.61, 0.64], [0.28, 0.16, 0.17]),
      mesh(s, m, [d * 0.6, 0, 0.12], [0.18, 0.44, 0.2], [-0.25, 0, d * 0.3]),
      mesh(s, m, [d * 0.7, -0.34, 0.42], [0.17, 0.13, 0.22], [0, -d * 0.2, 0]),
      mesh(arc, dk, [d * 0.3, 1.0, 0.685], 1, [0, d * 0.4, Math.PI]),
    )
  return g
}

/** Impressora cartesiana: base, mesa, pórtico e cabeçote. */
export function printer() {
  const dark = new THREE.MeshStandardMaterial({ color: '#3a30a0', roughness: 0.4, metalness: 0.45 })
  const rail = new THREE.MeshStandardMaterial({ color: '#9a9ce0', roughness: 0.3, metalness: 0.7 })
  const orange = new THREE.MeshStandardMaterial({ color: '#ff9a26', roughness: 0.4 })
  const g = group(
    mesh(new RoundedBoxGeometry(5.4, 0.42, 4, 4, 0.12), dark, [0, -0.45, 0]),
    mesh(new RoundedBoxGeometry(3.7, 0.12, 3.5, 3, 0.05), new THREE.MeshStandardMaterial({ color: '#191544', roughness: 0.35, metalness: 0.3 }), [0, -0.06, 0]),
    mesh(new RoundedBoxGeometry(5, 0.3, 0.36, 3, 0.06), rail, [0, 5.1, -0.95]),
  )
  const grid = new THREE.GridHelper(3.4, 14, '#57d8ee', '#4a45b0')
  grid.position.y = 0.006
  g.add(grid)
  const gantry = group(mesh(new RoundedBoxGeometry(4.7, 0.2, 0.24, 3, 0.05), rail, [0, 0.95, -0.95]))
  for (const d of [-1, 1]) {
    g.add(mesh(new RoundedBoxGeometry(0.3, 5.6, 0.36, 3, 0.06), rail, [d * 2.35, 2.3, -0.95]))
    gantry.add(mesh(new RoundedBoxGeometry(0.46, 0.7, 0.55, 3, 0.08), orange, [d * 2.35, 0.95, -0.95]))
  }
  const noz = nozzle()
  noz.scale.setScalar(0.8)
  noz.position.y = 0.04
  const tool = group(noz, mesh(new RoundedBoxGeometry(0.16, 0.2, 1.1, 2, 0.04), rail, [0, 0.95, -0.5]))
  const carriage = group(mesh(new RoundedBoxGeometry(0.7, 0.7, 0.4, 4, 0.1), dark, [0, 0.95, -0.85]), tool)
  gantry.add(carriage)
  g.add(gantry)
  const s = spool('#35c9bd')
  s.rotation.z = Math.PI / 2
  s.position.set(1.15, 6, -0.95)
  s.scale.setScalar(0.72)
  g.add(s)
  return { g, gantry, carriage, tool, spool: s }
}
