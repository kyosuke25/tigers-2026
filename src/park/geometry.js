import * as THREE from 'three'

export const TAU = 2 * Math.PI
export const rad = Math.PI / 180
export const up = new THREE.Vector3(0, 1, 0)
export const vec = (x, y, z) => new THREE.Vector3(x, y, z)

export function randomSource(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

export function texture(width, height, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d'), width, height)
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 4
  return map
}

export function onCircle(angle, radius, elevation) {
  return vec(Math.sin(angle) * radius, elevation, -Math.cos(angle) * radius)
}

// 中堅を0度、本塁後方を180度として、15度ごとに内壁と外壁の半径を指定する。
const fence = [69, 69.3, 70, 72, 76.5, 78, 72, 61, 54, 52.5, 55, 62.5, 68]
const outside = [103, 104, 107, 111, 115, 117, 113, 106, 100, 96, 94, 97, 100]

function radius(profile, angle) {
  const t = Math.acos(THREE.MathUtils.clamp(Math.cos(angle), -1, 1)) / (15 * rad)
  const index = Math.min(Math.floor(t), 11)
  const u = t - index
  const a = profile[index],
    b = profile[index + 1]
  const da = index === 0 ? 0 : (b - profile[index - 1]) / 2
  const db = index === 11 ? 0 : (profile[index + 2] - a) / 2
  return a + u * (da + u * (3 * (b - a) - 2 * da - db + u * (2 * (a - b) + da + db)))
}

export function ring(angle, depth, height, margin = 0) {
  const r = THREE.MathUtils.lerp(radius(fence, angle), radius(outside, angle), depth)
  return onCircle(angle, r + margin, height)
}

// 固定された多数の部材を一つの頂点バッファにまとめる。
export class Surfaces {
  positions = []
  colors = []
  uvs = []
  tint = new THREE.Color()

  triangle(a, b, c, color, uvA, uvB, uvC) {
    this.positions.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z)
    const { r, g, b: blue } = this.tint.set(color)
    this.colors.push(r, g, blue, r, g, blue, r, g, blue)
    if (uvA) this.uvs.push(...uvA, ...uvB, ...uvC)
  }

  quad(a, b, c, d, color, uvA, uvB, uvC, uvD) {
    this.triangle(a, b, d, color, uvA, uvB, uvD)
    this.triangle(b, c, d, color, uvB, uvC, uvD)
  }

  band(start, end, inner, outer, color, segments = Math.ceil((end - start) / (2 * rad)), repeat = 0) {
    let a = inner(start),
      b = outer(start)
    for (let i = 1; i <= segments; i++) {
      const angle = start + ((end - start) * i) / segments
      const c = outer(angle),
        d = inner(angle)
      if (repeat) {
        const u = ((i - 1) * repeat) / segments,
          v = (i * repeat) / segments
        this.quad(a, b, c, d, color, [u, 0], [u, 1], [v, 1], [v, 0])
      } else {
        this.quad(a, b, c, d, color)
      }
      a = d
      b = c
    }
  }

  finish(group, options = {}) {
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(this.positions, 3))
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 3))
    if (this.uvs.length) geometry.setAttribute('uv', new THREE.Float32BufferAttribute(this.uvs, 2))
    geometry.computeVertexNormals()
    const { unlit, ...params } = options
    const Material = unlit ? THREE.MeshBasicMaterial : THREE.MeshLambertMaterial
    const mesh = new THREE.Mesh(
      geometry,
      new Material({ vertexColors: true, side: THREE.DoubleSide, ...params }),
    )
    group.add(mesh)
    return mesh
  }
}

const blockGeometry = new THREE.BoxGeometry()
const axis = vec(0, 1, 0)

export class Blocks {
  entries = []
  dummy = new THREE.Object3D()

  box(position, w, h, d, color, rotation = 0, tilt = 0) {
    this.dummy.position.copy(position)
    this.dummy.scale.set(w, h, d)
    this.dummy.rotation.set(tilt, rotation, 0, 'YXZ')
    this.store(color)
  }

  beam(from, to, width, color, depth = width) {
    const dir = to.clone().sub(from)
    this.dummy.position.lerpVectors(from, to, 0.5)
    this.dummy.scale.set(width, dir.length(), depth)
    this.dummy.quaternion.setFromUnitVectors(axis, dir.normalize())
    this.store(color)
  }

  store(color) {
    this.dummy.updateMatrix()
    this.entries.push([this.dummy.matrix.clone(), color])
  }

  finish(group, unlit = false, geometry = blockGeometry) {
    const material = unlit ? new THREE.MeshBasicMaterial() : new THREE.MeshLambertMaterial()
    const blocks = new THREE.InstancedMesh(geometry, material, this.entries.length)
    const tint = new THREE.Color()
    this.entries.forEach(([matrix, color], index) => {
      blocks.setMatrixAt(index, matrix)
      blocks.setColorAt(index, tint.set(color))
    })
    group.add(blocks)
    return blocks
  }
}

export function sign(group, map, x, y, z, width, height, rotation = 0) {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({ map, transparent: true }),
  )
  mesh.position.set(x, y, z)
  mesh.rotation.y = rotation
  group.add(mesh)
  return mesh
}

export function haloTexture() {
  return texture(128, 128, (ctx) => {
    const glow = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (const [stop, alpha] of [
      [0, 1],
      [0.12, 0.7],
      [0.3, 0.27],
      [0.6, 0.07],
      [1, 0],
    ])
      glow.addColorStop(stop, `rgba(255,255,255,${alpha})`)
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, 128, 128)
  })
}

export function glow(group, map, position, color, width, height, opacity) {
  const material = new THREE.SpriteMaterial({
    map,
    color,
    blending: THREE.AdditiveBlending,
    transparent: true,
    opacity,
    depthWrite: false,
  })
  const sprite = new THREE.Sprite(material)
  sprite.position.copy(position)
  sprite.scale.set(width, height, 1)
  group.add(sprite)
  return sprite
}
