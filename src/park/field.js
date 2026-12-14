import * as THREE from 'three'
import { TAU, rad, vec, ring, randomSource, Surfaces, texture } from './geometry.js'

export const homeZ = 49
export const moundZ = homeZ - 18.44
const baseX = 27.43 / Math.SQRT2
const texSize = 164
const dirt = '#765341'

function paintField(ctx, pixels) {
  const rand = randomSource(327)
  ctx.save()
  ctx.translate(pixels / 2, pixels / 2)
  ctx.scale(pixels / texSize, pixels / texSize)
  const disc = (x, z, r, color) => {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(x, z, r, 0, TAU)
    ctx.fill()
  }
  const line = (x1, z1, x2, z2) => {
    ctx.beginPath()
    ctx.moveTo(x1, z1)
    ctx.lineTo(x2, z2)
    ctx.stroke()
  }
  const grass = ctx.createRadialGradient(-8, 2, 3, 0, 2, 83)
  grass.addColorStop(0, '#76b64b')
  grass.addColorStop(0.5, '#499747')
  grass.addColorStop(0.85, '#2b7a3d')
  grass.addColorStop(1, '#145334')
  ctx.fillStyle = grass
  ctx.fillRect(-82, -82, 164, 164)
  ctx.save()
  ctx.rotate(-0.38)
  for (let i = -10; i < 10; i++) {
    ctx.fillStyle = i % 2 ? '#22472933' : '#ceec6514'
    ctx.fillRect(i * 11, -130, 11, 260)
  }
  ctx.rotate(Math.PI / 2)
  for (let i = -10; i < 10; i++) {
    ctx.fillStyle = i % 2 ? '#122e2314' : '#d6f35f0a'
    ctx.fillRect(i * 11, -130, 11, 260)
  }
  ctx.restore()

  const edge = new Path2D()
  for (let deg = 0; deg <= 360; deg++) {
    const p = ring(deg * rad, 0, 0)
    edge.lineTo(p.x, p.z)
  }
  edge.closePath()
  ctx.strokeStyle = '#254c34'
  ctx.lineWidth = 7.5
  ctx.stroke(edge)
  ctx.strokeStyle = '#132f26'
  ctx.lineWidth = 2.5
  ctx.stroke(edge)

  const clay = ctx.createRadialGradient(-6, 27, 1, 0, 31, 37)
  clay.addColorStop(0, '#8b6650')
  clay.addColorStop(0.8, dirt)
  clay.addColorStop(1, '#49342b')
  disc(0, moundZ, 33.3, clay)
  ctx.save()
  ctx.beginPath()
  ctx.arc(0, moundZ, 33.3, 0, TAU)
  ctx.clip()
  ctx.lineWidth = 0.08
  for (let i = 0; i < 115; i++) {
    ctx.strokeStyle = i % 3 ? '#cda38030' : '#38211936'
    ctx.beginPath()
    ctx.arc(0, moundZ, i * 0.3 + 0.12, 0, TAU)
    ctx.stroke()
  }
  ctx.restore()
  ctx.lineWidth = 2.1
  ctx.strokeStyle = '#c6926c66'
  for (const side of [-1, 1]) {
    line(0, homeZ, side * baseX, homeZ - baseX)
    line(side * baseX, homeZ - baseX, 0, homeZ - 2 * baseX)
    disc(side * baseX, homeZ - baseX, 2, '#ad805f77')
    disc(12 * side, 51, 2.7, '#633d32')
  }
  disc(0, homeZ - 2 * baseX, 2, '#b587696e')
  disc(0, moundZ, 3.35, '#4a302a88')
  disc(0, homeZ, 4.85, '#664737')
  disc(0, homeZ, 3.86, '#926e53')
  for (let i = 0; i < 32000; i++) {
    const r = Math.sqrt(rand()) * 33,
      a = TAU * rand()
    ctx.fillStyle = rand() > 0.48 ? '#27151040' : '#ffe4bd48'
    ctx.fillRect(Math.cos(a) * r, Math.sin(a) * r + moundZ, 0.16 * rand(), 0.06)
  }
  ctx.lineWidth = 0.26
  ctx.strokeStyle = '#fffde9'
  for (const side of [-1, 1]) {
    line(1.8 * side, homeZ - 1.8, side * 76, homeZ - 76)
    ctx.lineWidth = 0.14
    line(side * 11.4, homeZ - 9.9, side * 20.3, homeZ - 18.8)
    ctx.strokeRect(side * 0.5, homeZ - 1.35, side * 1.25, 2.7)
    ctx.beginPath()
    ctx.arc(12 * side, 51, 2.15, 0, TAU)
    ctx.stroke()
    ctx.lineWidth = 0.26
  }
  ctx.fillStyle = '#fffde9'
  ctx.beginPath()
  ctx.moveTo(-0.32, homeZ - 0.3)
  ctx.lineTo(0.32, homeZ - 0.3)
  ctx.lineTo(0.32, homeZ + 0.11)
  ctx.lineTo(0, homeZ + 0.38)
  ctx.lineTo(-0.32, homeZ + 0.11)
  ctx.fill()
  ctx.restore()
  const paint = ctx.getImageData(0, 0, pixels, pixels)
  for (let i = 0; i < paint.data.length; i += 4) {
    const grain = (rand() - 0.5) * 28
    paint.data[i] += grain
    paint.data[i + 1] += grain
    paint.data[i + 2] += grain
  }
  ctx.putImageData(paint, 0, 0)
}

export function buildField(group, blocks) {
  const ground = new Surfaces()
  const uv = (p) => [0.5 + p.x / texSize, 0.5 - p.z / texSize]
  const center = vec(0, 0, 0)
  for (let i = 0; i < 180; i++) {
    const a = ring(i * rad * 2, 0, 0)
    const b = ring((i + 1) * rad * 2, 0, 0)
    ground.triangle(center, b, a, 0xffffff, uv(center), uv(b), uv(a))
  }
  ground.finish(group, { map: texture(2048, 2048, paintField), unlit: true })
  const mound = new THREE.Mesh(
    new THREE.CylinderGeometry(1.35, 3.15, 0.45, 36),
    new THREE.MeshLambertMaterial({ color: 0xb17a54 }),
  )
  mound.position.set(0, 0.21, moundZ)
  group.add(mound)
  blocks.box(vec(0, 0.47, moundZ), 1.15, 0.11, 0.36, 0xfffbee)
  for (const [x, z] of [
    [baseX, homeZ - baseX],
    [-baseX, homeZ - baseX],
    [0, homeZ - baseX * 2],
  ]) {
    blocks.box(vec(x, 0.115, z), 1.16, 0.23, 1.16, 0xfffdf3, Math.PI / 4)
  }
  for (const side of [-1, 1]) {
    let angle = 72 * rad
    for (let i = 0; i < 14; i++) {
      const p = ring(angle, 0, 0)
      angle -= (p.x + p.z - homeZ) / 100
    }
    const p = ring(angle * side, 0, 12)
    blocks.box(p, 0.45, 24, 0.45, 0xffbc03)
    for (let i = 0; i < 9; i++) {
      blocks.box(p.clone().add(vec(-side * 0.92, i * 1.4, 0)), 1.8, 0.13, 0.12, 0xffcb25)
    }
    blocks.box(p.clone().add(vec(-side * 1.8, 5.6, 0)), 0.11, 11.3, 0.12, 0xffcb25)
  }
}
