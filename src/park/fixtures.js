import * as THREE from 'three'
import { TAU, rad, vec, ring, Blocks, texture, sign, glow } from './geometry.js'
import { runs } from '../season.js'

function makeLampMap() {
  return texture(1024, 428, (ctx, w, h) => {
    ctx.fillStyle = '#525d66'
    ctx.fillRect(0, 0, w, h)
    const spacing = w / 14
    for (let i = 0; i < 14; i++) {
      for (let j = 0; j < 6; j++) {
        const x = (i + 0.5) * spacing,
          y = ((j + 0.5) * h) / 6
        ctx.fillStyle = '#c4d8ed'
        ctx.fillRect(x - spacing * 0.47, y - 32, spacing * 0.94, 64)
        ctx.fillStyle = (i + j) % 3 === 0 ? '#eafaff' : '#fffef9'
        ctx.beginPath()
        ctx.arc(x, y, 31.5, 0, TAU)
        ctx.fill()
      }
    }
    ctx.fillStyle = '#698192'
    for (let i = 1; i <= 3; i++) ctx.fillRect((i * w) / 4 - 3, 0, 6, h)
    ctx.fillRect(0, h / 2 - 3, w, 6)
  })
}

export function lightTowers(group, halo) {
  const map = makeLampMap()
  for (const side of [-1, 1]) {
    for (const [angle, top] of [
      [39, 48],
      [83, 45],
      [124, 43],
    ]) {
      const tower = new THREE.Group()
      tower.position.copy(ring(angle * rad * side, 0.98, 0))
      tower.rotation.y = -angle * side * rad
      group.add(tower)
      const metal = new Blocks()
      for (const x of [-1, 1]) {
        for (const z of [-1, 1]) {
          metal.beam(vec(4.85 * x, 15, 2.45 * z), vec(3.2 * x, top - 4, 1.5 * z), 0.59, 0xb3bbb7)
        }
      }
      for (let i = 0; i < 4; i++) {
        const step = (top - 22) / 4,
          y = 18 + step * i
        const w = 4.7 - i * 0.35
        for (const s of [-1, 1]) {
          metal.beam(vec(w * s, y, 1.85), vec(-(w - 0.35) * s, y + step, 1.85), 0.29, 0x949d9d)
          metal.beam(vec(w * s, y, -2), vec((w - 0.35) * s, y + step, 2), 0.27, 0x5c6b69)
        }
        metal.box(vec(0, y, 0), w * 2 + 0.4, 0.32, 4.2, 0x657574)
      }
      metal.box(vec(0, top - 4.5, 0), 19.4, 0.58, 4.6, 0x8c968e)
      metal.box(vec(0, top, 0), 18.7, 8.28, 1.54, 0x7c8b8c, 0.0, 0.25)
      for (let x = -9; x <= 9; x += 3) {
        metal.box(vec(x, top, -1.1), 0.26, 8.56, 0.44, 0x3c5157, 0, 0.25)
        metal.beam(vec(x, top - 4, -2.35), vec(x + 2.93, top + 3.95, -0.24), 0.2, 0xc7cfca)
      }
      for (const s of [-1, 1]) {
        metal.box(vec(0, top + 4.03 * s, 1.01 * s), 19.35, 0.32, 2.14, 0xbbc6c5)
        metal.box(vec(s * 8.25, top + 4.76, 1.01), 0.16, 1.22, 0.16, 0xbbc6c5)
        glow(tower, halo, vec(s * 8.25, top + 5.4, 1.01), 0xff2411, 2.1, 2.1, 0.97)
      }
      metal.finish(tower)
      const face = sign(tower, map, 0, top, 1.01, 18.33, 7.8)
      face.rotation.x = 0.25
      for (let x = -6; x <= 6; x += 6) {
        glow(tower, halo, vec(x, top + 0.3, 2.35), 0xe1f2ff, 23, 24, 0.55)
        glow(tower, halo, vec(x, top + 0.35, 2.35), 0xd7eaff, 36, 9, 0.33)
      }
      glow(tower, halo, vec(0, top, 3.4), 0xa8cdff, 70, 52, 0.24)
    }
  }
}

function clockMap() {
  return texture(256, 256, (ctx) => {
    ctx.translate(128, 128)
    ctx.fillStyle = '#172724'
    ctx.beginPath()
    ctx.arc(0, 0, 127, 0, TAU)
    ctx.fill()
    ctx.strokeStyle = '#f8f2d9'
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.arc(0, 0, 118, 0, TAU)
    ctx.stroke()
    for (let i = 0; i < 60; i++) {
      ctx.rotate(TAU / 60)
      ctx.fillStyle = '#f3ead6'
      if (i % 5 === 0) ctx.fillRect(-4, -110, 8, 22)
      else ctx.fillRect(-1, -110, 2, 9)
    }
    ctx.lineWidth = 10
    ctx.beginPath()
    ctx.moveTo(-45, -36)
    ctx.lineTo(0, 0)
    ctx.lineTo(69, -45)
    ctx.stroke()
    ctx.fillStyle = '#ffbc21'
    ctx.beginPath()
    ctx.arc(0, 0, 10, 0, TAU)
    ctx.fill()
  })
}

function paintScreen(ctx, chapter) {
  const width = 1536
  ctx.fillStyle = '#071412'
  ctx.fillRect(0, 0, width, 512)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const gold = '#ffcf12',
    ivory = '#f1f3e2'
  ctx.font = 'bold 43px sans-serif'
  ctx.fillStyle = ivory
  ctx.fillText('KOSHIEN', 193, 58)
  ctx.fillText('2026', 1340, 58)
  ctx.fillStyle = '#293a33'
  ctx.fillRect(16, 105, 1504, 6)
  if (!chapter.lines) {
    ctx.save()
    ctx.translate(width / 2, 259)
    ctx.rotate(-0.065)
    ctx.fillStyle = gold
    ctx.font = 'italic 900 251px Georgia,serif'
    ctx.fillText('Tigers', 0, 5)
    ctx.beginPath()
    ctx.moveTo(-355, 108)
    ctx.quadraticCurveTo(10, 72, 360, 93)
    ctx.lineTo(385, 111)
    ctx.quadraticCurveTo(150, 91, -355, 125)
    ctx.fill()
    ctx.restore()
    ctx.fillStyle = ivory
    ctx.font = '900 43px sans-serif'
    ctx.fillText('CENTRAL LEAGUE CHAMPIONS', width / 2, 461)
    for (const x of [176, 1360]) {
      ctx.fillStyle = gold
      ctx.font = '900 115px sans-serif'
      ctx.fillText('★', x, 263)
      for (let i = 0; i < 3; i++) ctx.fillRect(x - 60, 342 + i * 15, 120, 6)
    }
  } else {
    ctx.font = 'bold 52px sans-serif'
    ctx.fillStyle = gold
    ctx.fillText(chapter.date.replace('.', ' / '), width / 2, 61)
    const line = (name, values, total, y, color) => {
      ctx.fillStyle = color
      ctx.font = '900 64px "Season JP",sans-serif'
      ctx.fillText(name, 171, y, 310)
      ctx.font = 'bold 82px sans-serif'
      for (let i = 0; i < 9; i++) ctx.fillText(values[i], 378 + i * 114, y)
      ctx.fillStyle = gold
      ctx.fillText(total, 1407, y)
    }
    line('TEAM', '123456789', 'R', 178, '#c3d2c5')
    line(chapter.away, chapter.lines[0], runs(chapter.lines[0]), 307, ivory)
    line(chapter.home, chapter.lines[1], runs(chapter.lines[1]), 433, ivory)
    ctx.fillStyle = '#49645a'
    for (const x of [309, 1340]) ctx.fillRect(x, 112, 4, 392)
    for (const y of [234, 366]) ctx.fillRect(12, y, width - 24, 5)
  }
  ctx.fillStyle = 'rgba(0,10,10,.19)'
  for (let y = 4; y < 512; y += 8) ctx.fillRect(0, y, width, 1.8)
}

function pennant(group, x, y, z, height, kind, metal) {
  metal.box(vec(x, y + height / 2, z), 0.17, height, 0.17, 0xd9ded1)
  const map = texture(256, 164, (ctx, w, h) => {
    ctx.fillStyle = kind === 0 ? '#f9f6e8' : kind === 1 ? '#ffce1c' : '#1b2427'
    ctx.fillRect(0, 0, w, h)
    if (kind === 0) {
      ctx.fillStyle = '#dc392b'
      ctx.beginPath()
      ctx.arc(w / 2, h / 2, 48, 0, TAU)
      ctx.fill()
    } else {
      ctx.fillStyle = kind === 1 ? '#111819' : '#ffcf19'
      ctx.font = 'italic 900 125px Georgia,serif'
      ctx.textAlign = 'center'
      ctx.fillText('T', w / 2, 125)
      ctx.fillRect(0, 0, w, 14)
      ctx.fillRect(0, h - 14, w, 14)
    }
  })
  const fabric = new THREE.PlaneGeometry(6.7, 4.35, 10, 2)
  fabric.translate(3.35, -2.18, 0)
  const flag = new THREE.Mesh(fabric, new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide }))
  flag.position.set(x, y + height - 0.22, z)
  group.add(flag)
  const p = fabric.attributes.position
  return (time) => {
    for (let i = 0; i < p.count; i++) {
      const distance = p.getX(i)
      p.setZ(i, Math.sin(distance * 1.6 - time * 4.6 + x) * distance * 0.134)
    }
    p.needsUpdate = true
  }
}

export function scoreboard(group, metal) {
  const back = -88.4
  for (const x of [-20, -14, -8, 0, 8, 14, 20]) {
    metal.box(vec(x, 13, back), 1.14, 23, 2.44, 0x223a35)
  }
  metal.box(vec(0, 23, back), 47, 18, 3.1, 0x1a2f28)
  metal.box(vec(0, 33.15, back), 9, 6.55, 3.1, 0x172b22)
  for (const d of [-1, 1]) {
    metal.box(vec(d * 23.27, 23, back), 0.54, 18.4, 3.6, 0x42504b)
    metal.box(vec(d * 14, 32.2, back), 19.35, 0.41, 3.45, 0x79837a)
  }
  metal.box(vec(0, 14, back), 47.5, 0.55, 3.92, 0x526257)
  metal.box(vec(0, 36.41, back), 9.42, 0.4, 3.75, 0x84928b)
  const map = texture(1536, 512, () => {})
  sign(group, map, 0, 23.17, back + 1.6, 45.45, 15.3)
  sign(group, clockMap(), 0, 33.1, back + 1.88, 6.3, 6.3)
  const flags = [-18, -10, 0, 10, 18].map((x, i) =>
    pennant(group, x, 32, back, i === 2 ? 13 : 8.8, i === 2 ? 0 : 1 + (i % 2), metal),
  )
  for (const side of [-1, 1]) {
    for (const [i, degrees] of [21, 28, 52, 61, 70, 98, 107, 115].entries()) {
      const p = ring(side * degrees * rad, 0.985, 19.6)
      flags.push(pennant(group, p.x, p.y, p.z, 7.6, (i % 2) + 1, metal))
    }
  }
  return {
    update(chapter) {
      paintScreen(map.image.getContext('2d'), chapter)
      map.needsUpdate = true
    },
    wave(time) {
      for (const flag of flags) flag(time)
    },
  }
}
