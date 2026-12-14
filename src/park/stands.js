import * as THREE from 'three'
import { TAU, rad, ring, randomSource, Surfaces, Blocks, texture, vec } from './geometry.js'

function sponsorStrip() {
  return texture(2048, 92, (ctx) => {
    ctx.textBaseline = 'middle'
    ctx.textAlign = 'center'
    const labels = [
      'HANSHIN',
      '甲子園',
      'Tigers',
      '阪神電車',
      'KOSHIEN',
      '阪神百貨店',
      'Tigers',
      '六甲おろし',
    ]
    labels.forEach((label, i) => {
      ctx.fillStyle = ['#123f36', '#134936', '#144736', '#104537'][i % 4]
      ctx.fillRect(i * 256, 0, 256, 92)
      ctx.fillStyle = i % 4 === 2 ? '#ffcf16' : '#f7ffe5'
      ctx.font = i % 4 === 2 ? 'italic 900 62px Georgia,serif' : '900 45px "Season JP",sans-serif'
      ctx.fillText(label, i * 256 + 128, 47, 216)
    })
  })
}

function ivyFacade() {
  const rand = randomSource(218)
  return texture(1024, 340, (ctx) => {
    const wall = ctx.createLinearGradient(0, 0, 0, 340)
    wall.addColorStop(0, '#122a28')
    wall.addColorStop(0.25, '#25503a')
    wall.addColorStop(0.8, '#264027')
    wall.addColorStop(1, '#102723')
    ctx.fillStyle = wall
    ctx.fillRect(0, 0, 1024, 340)
    const greens = ['#51703c', '#749049', '#3a602a', '#122e1e', '#315431', '#466c38']
    for (let i = 0; i < 8400; i++) {
      ctx.fillStyle = greens[Math.floor(rand() * greens.length)]
      ctx.fillRect(rand() * 1024, rand() * 340, 4 + rand() * 11, 2 + rand() * 9)
    }
    for (let i = 0; i < 4; i++) {
      const x = i * 256
      ctx.fillStyle = '#14281f'
      ctx.fillRect(x, 20, 236, 47)
      ctx.fillStyle = '#0c171c'
      ctx.fillRect(x + 26, 131, 180, 205)
      ctx.fillStyle = '#afaa92'
      ctx.fillRect(x + 26, 132, 180, 8)
      ctx.fillStyle = '#33433f'
      for (let j = 0; j < 6; j++) ctx.fillRect(x + 32 + j * 28, 160, 21, 140)
      ctx.fillStyle = '#101617'
      ctx.fillRect(x + 41, 220, 145, 120)
      ctx.fillStyle = '#e8ce8c'
      ctx.fillRect(x + 46, 220, 135, 5)
      ctx.fillStyle = '#ffce16'
      ctx.fillRect(x + 72, 162, 80, 38)
      ctx.fillStyle = '#101615'
      ctx.textAlign = 'center'
      ctx.font = 'bold 36px sans-serif'
      ctx.fillText(String(i + 1), x + 112, 194)
    }
  })
}

function createCrowd(group) {
  const rand = randomSource(4816)
  const rows = new Surfaces(),
    spectators = new Blocks(),
    headsMesh = new Blocks()
  const jerseys = [
    0xffd112, 0xffcf03, 0xfdc21c, 0xffed6c, 0xefeee4, 0xfffff5, 0xf2f0d9, 0xd3d8cf, 0x1e2527, 0x1a2525,
    0x5b6c65,
  ]
  const heads = [0xf3caa3, 0x3f342b, 0x1d2022, 0x1b282c, 0xfde9b1]
  const addTier = (start, end, y0, y1, count) => {
    for (let i = 0; i < count; i++) {
      const row = start + ((end - start) * i) / count
      const next = row + (end - start) / count
      const y = y0 + ((y1 - y0) * i) / count
      const nextY = y0 + ((y1 - y0) * (i + 1)) / count
      rows.band(
        0,
        TAU,
        (a) => ring(a, row, y),
        (a) => ring(a, next, y),
        i % 2 === 0 ? 0x125345 : 0x155d51,
      )
      rows.band(
        0,
        TAU,
        (a) => ring(a, next, y),
        (a) => ring(a, next, nextY),
        0x092f2f,
      )
      for (let block = 0; block < 32; block++) {
        const center = ((block + 0.5) * TAU) / 32
        const radius = ring(center, row, 0).length()
        const seats = Math.floor((radius * 0.168) / 1.23)
        const entry = i < 3 && block % 2 === 0
        const yellow = block < 10 || block > 22
        for (let j = 0; j < seats; j++) {
          if (entry && Math.abs(j - seats / 2) < 1.85) continue
          if (rand() < 0.095) continue
          const angle = center + 0.17 * ((j + 0.5) / seats - 0.5)
          const offset = rand() * 0.25
          const pos = ring(angle, (row + next) / 2, y + 0.44 + offset)
          const color =
            yellow && rand() < 0.38
              ? jerseys[Math.floor(rand() * 4)]
              : jerseys[Math.floor(rand() * jerseys.length)]
          spectators.box(pos, 0.86, 0.91 + offset, 0.71, color, -angle)
          pos.y += 0.65 + offset * 0.5
          headsMesh.box(pos, 0.52, 0.57, 0.52, heads[Math.floor(rand() * heads.length)], -angle)
        }
      }
    }
    for (let block = 0; block < 32; block++) {
      const a = (block * TAU) / 32
      rows.band(
        a - 0.012,
        a + 0.012,
        (t) => ring(t, start, y0 + 0.16),
        (t) => ring(t, end, y1 + 0.16),
        0x92988b,
        1,
      )
      if (block % 2) continue
      rows.band(
        a + 0.066,
        a + 0.13,
        (t) => ring(t, start, y0 + 0.28),
        (t) => ring(t, start + ((end - start) * 3) / count, y0 + (3 * (y1 - y0)) / count + 0.28),
        0x131e22,
        2,
      )
    }
  }
  addTier(0.032, 0.43, 3.7, 9.3, 10)
  addTier(0.5, 0.955, 10.25, 18.4, 13)
  rows.finish(group)
  spectators.finish(group, false, new THREE.CylinderGeometry(0.53, 0.46, 1, 6))
  headsMesh.finish(group, false, new THREE.IcosahedronGeometry(0.59, 0))
}

function buildCanopy(walls, metal) {
  const start = 120 * rad,
    end = 240 * rad
  const top = (angle, depth) => ring(angle, depth, 22.65 - (depth - 0.64) * 4.2)
  const edge = (a) => top(a, 0.64)
  const back = (a) => top(a, 1.027)
  walls.band(start, end, (a) => ring(a, 0.64, 21.52), edge, 0x525d5e)
  walls.band(start, end, (a) => ring(a, 1.027, 19.82), back, 0x57656a)
  walls.band(
    start,
    end,
    (a) => ring(a, 0.64, 21.52),
    (a) => ring(a, 1.027, 19.82),
    0x30383d,
  )
  for (let i = 0; i < 60; i++) {
    const t = start + ((end - start) * i) / 60
    const u = t + (end - start) / 60
    walls.band(t, u, edge, back, i % 3 === 1 ? 0xb2b9b8 : 0xc9cccb, 2)
    walls.band(
      t + 0.0008,
      u - 0.0008,
      (a) => top(a, 0.73).add(vec(0, 0.07, 0)),
      (a) => top(a, 0.98).add(vec(0, 0.07, 0)),
      0x788788,
      2,
    )
    for (let j = 0; j < 3; j++) {
      const a = t + ((u - t) * j) / 3
      metal.beam(edge(a), back(a), j === 0 ? 0.24 : 0.1, j === 0 ? 0xf1f0e3 : 0xafb6b0)
    }
    if (i % 4 === 0) {
      metal.beam(ring(t, 0.91, 16), top(t, 0.91), 0.41, 0x474f51)
      metal.beam(ring(t, 0.91, 17.5), edge(t), 0.24, 0x777e79)
    }
  }
  for (const d of [0.735, 0.79, 0.86, 0.925, 0.98]) {
    walls.band(
      start,
      end,
      (a) => top(a, d).add(vec(0, 0.1, 0)),
      (a) => top(a, d + 0.005).add(vec(0, 0.1, 0)),
      0xc1c5bc,
      120,
    )
  }
  for (const t of [start, end]) {
    walls.quad(edge(t), back(t), ring(t, 1.027, 19.82), ring(t, 0.64, 21.52), 0xafb3ae)
  }
}

export function buildStands(group, metal) {
  const walls = new Surfaces()
  const band = (startDepth, y, endDepth, h, color, offset = 0, offset2 = 0) => {
    walls.band(
      0,
      TAU,
      (a) => ring(a, startDepth, y, offset),
      (a) => ring(a, endDepth, h, offset2),
      color,
    )
  }
  band(0, -0.8, 1, -0.8, 0x171e1b)
  band(0, 0.01, 0, 3.7, 0x084332)
  band(0, 3.7, 0.032, 3.7, 0x376350)
  band(0, 3.7, 0, 3.86, 0xf4bd19, -0.08, -0.08)
  band(0.43, 9.3, 0.5, 9.3, 0x869182)
  band(0.5, 9.3, 0.5, 10.27, 0x123225)
  band(0.434, 9.3, 0.434, 10.1, 0x235146)
  band(0.43, 10.1, 0.445, 10.1, 0xe6e2cf)
  band(0.955, 18.4, 1, 18.4, 0x858d85)
  band(0.967, 18.4, 0.967, 19.8, 0x215341)
  band(0.96, 19.8, 1.005, 19.8, 0xc2c4ac)
  band(1, 17.55, 1.005, 19.8, 0x57625d)
  band(1, -1, 1, 18.4, 0x29382c)
  band(1, -1, 1, -1, 0x515651, 0, 2.5)
  band(1, -1, 1, -2.2, 0x1c2725, 2.5, 2.5)
  band(1, -2.2, 1, -2.7, 0x14191a, 2.5, 1.3)
  band(1, 1, 1, 1.45, 0x536056, 0.65, 0.65)
  for (const height of [8.1, 14.6, 17.25]) {
    band(1, height, 1, height + 0.52, 0xa5ab9a, 0.98, 0.98)
    band(1, height + 0.52, 1, height + 0.52, 0x778073, 0, 0.98)
    band(1, height - 0.6, 1, height, 0x172722, 0.55, 0.55)
  }
  const signs = new Surfaces()
  signs.band(
    0,
    TAU,
    (a) => ring(a, 0, 0.4, -0.12),
    (a) => ring(a, 0, 3.52, -0.12),
    0xffffff,
    240,
    6,
  )
  const map = sponsorStrip()
  map.wrapS = THREE.RepeatWrapping
  signs.finish(group, { map, unlit: true })
  const ivy = new Surfaces()
  ivy.band(
    0,
    TAU,
    (a) => ring(a, 1, 1.5, 0.15),
    (a) => ring(a, 1, 17.4, 0.15),
    0xffffff,
    288,
    12,
  )
  const facade = ivyFacade()
  facade.wrapS = THREE.RepeatWrapping
  ivy.finish(group, { map: facade })

  for (let i = 0; i < 96; i++) {
    const a = (TAU * i) / 96
    metal.box(ring(a, 1, 9.5, 0.53), 0.82, 16.4, 1.28, 0xadb5a6, -a)
    if (i % 2 === 0) {
      metal.box(ring(a, 1, 6.1, 0.79), 0.44, 10.3, 1.35, 0x485348, -a)
      metal.box(ring(a, 1, 2.8, 1.26), 1.8, 3.6, 1.38, 0x54594e, -a)
    }
    metal.box(ring(a, 0.975, 20.38), 0.14, 1.45, 0.14, 0x747e77, -a)
  }
  band(0.975, 20.9, 0.975, 21.06, 0x909999)
  for (const side of [-1, 1]) {
    const a = side * 135 * rad
    walls.band(
      a - 0.18,
      a + 0.18,
      (t) => ring(t, 0, 0.22, -1.2),
      (t) => ring(t, 0, 3.5, -1.2),
      0x0c1a1b,
      8,
    )
    walls.band(
      a - 0.18,
      a + 0.18,
      (t) => ring(t, 0, 3.6, -1.48),
      (t) => ring(t, 0, 3.72, 2.7),
      0x255743,
      8,
    )
    for (let i = -4; i <= 4; i++)
      metal.box(ring(a + i * 0.041, 0, 1.89, -1.3), 0.12, 3.42, 0.12, 0xb2b7a3, -a)
  }

  buildCanopy(walls, metal)
  walls.finish(group)
  createCrowd(group)

  const front = new Surfaces()
  front.band(
    Math.PI - 0.326,
    Math.PI + 0.326,
    (a) => ring(a, 1, 8.54, 1.74),
    (a) => ring(a, 1, 15.95, 1.74),
    0xffffff,
    40,
    1,
  )
  const name = texture(1536, 180, (ctx, w, h) => {
    ctx.fillStyle = '#112d27'
    ctx.fillRect(0, 0, w, h)
    ctx.translate(w, 0)
    ctx.scale(-1, 1)
    ctx.fillStyle = '#e1e0ca'
    ctx.fillRect(0, 0, w, 7)
    ctx.fillRect(0, h - 7, w, 7)
    ctx.textAlign = 'center'
    ctx.font = '900 106px "Season JP",sans-serif'
    ctx.fillStyle = '#fffde1'
    ctx.fillText('阪 神 甲 子 園 球 場', w / 2, 120, 1320)
    for (const x of [92, w - 92]) {
      ctx.fillStyle = '#fcce1b'
      ctx.fillRect(x - 36, 81, 72, 10)
    }
  })
  front.finish(group, { map: name, unlit: true })
}
