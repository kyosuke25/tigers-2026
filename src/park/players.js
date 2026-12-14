import * as THREE from 'three'
import { vec, up, texture } from './geometry.js'
import { homeZ, moundZ } from './field.js'

const ink = 0x141920,
  gold = 0xffc005,
  white = 0xfffdf1,
  skin = 0xe7a175,
  leather = 0x933e1d
const glide = (t, start, end) => THREE.MathUtils.smoothstep(t, start, end)
const mix = THREE.MathUtils.lerp
const shift = (p, x, y, z) => vec(p.x + x, p.y + y, p.z + z)
export const playSeconds = 7.25
export const impactAt = 2.92

// 肘または膝の曲がる方向を、付け根と手先・足先を結ぶ線に直交させる。
function joint(root, tip, bend, length) {
  const axis = tip.clone().sub(root)
  const half = axis.length() * 0.5
  axis.normalize()
  bend.addScaledVector(axis, -axis.dot(bend)).normalize()
  return root
    .clone()
    .lerp(tip, 0.5)
    .addScaledVector(bend, Math.sqrt(Math.max(0, length * length - half * half)))
}

function shapes(group, geometry, count, map = null) {
  const material = new THREE.MeshStandardMaterial({ roughness: 0.7, map })
  const mesh = new THREE.InstancedMesh(geometry, material, count)
  const tint = new THREE.Color()
  const dummy = new THREE.Object3D()
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  mesh.frustumCulled = false
  group.add(mesh)
  let i = 0
  return {
    add(pos, w, h, d, color, axis) {
      dummy.position.copy(pos)
      dummy.scale.set(w, h, d)
      if (typeof axis === 'number') dummy.rotation.set(0, axis, 0)
      else dummy.quaternion.setFromUnitVectors(up, axis)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
      mesh.setColorAt(i, tint.set(color))
      i++
    },
    finish() {
      mesh.count = i
      mesh.instanceMatrix.needsUpdate = true
      mesh.instanceColor.needsUpdate = true
      i = 0
    },
  }
}

function makePlayers(group) {
  const balls = shapes(group, new THREE.SphereGeometry(1, 14, 10), 320)
  const rods = shapes(group, new THREE.CylinderGeometry(0.91, 1, 1, 14), 300)
  const bat = shapes(group, new THREE.CylinderGeometry(1, 0.43, 1, 16), 1)
  const fabric = texture(512, 64, (ctx) => {
    ctx.fillStyle = '#fffff8'
    ctx.fillRect(0, 0, 512, 64)
    ctx.fillStyle = '#474446'
    for (let i = 0; i < 512; i += 32) ctx.fillRect(i, 0, 3.5, 64)
  })
  const jersey = shapes(group, new THREE.CylinderGeometry(1, 0.91, 1, 32), 1, fabric)
  const oval = (p, w, h, d, color, rotation = 0) => balls.add(p, w, h, d, color, rotation)
  const bar = (p, q, width, color, depth = width) => {
    const axis = q.clone().sub(p)
    rods.add(p.clone().lerp(q, 0.5), width, axis.length(), depth, color, axis.normalize())
  }

  function draw({ waist, chest, yaw, head, feet, hands, uniform = 0, glove = true, catching = false }) {
    const lateral = vec(Math.cos(yaw), 0, -Math.sin(yaw))
    const forward = vec(Math.sin(yaw), 0, Math.cos(yaw))
    const cloth = uniform === 0 ? white : 0xe2e7ed
    const trim = uniform === 0 ? ink : 0x13365c
    const socks = uniform === 0 ? gold : 0x2665aa
    const torso = chest.clone().sub(waist).normalize()
    const neck = chest.clone().addScaledVector(torso, 0.165)
    if (!glove) {
      jersey.add(waist.clone().lerp(chest, 0.56), 0.239, 0.496, 0.19, cloth, torso)
    } else bar(waist, chest, 0.239, cloth, 0.19)
    oval(chest, 0.285, 0.19, 0.195, cloth, yaw)
    oval(waist, 0.241, 0.159, 0.2, cloth, yaw)
    bar(waist, waist.clone().addScaledVector(torso, 0.067), 0.254, trim, 0.205)
    bar(chest, neck, 0.115, trim)
    const face = vec(Math.sin(head), 0, Math.cos(head))
    const across = vec(Math.cos(head), 0, -Math.sin(head))
    const center = shift(neck, 0, 0.205, 0).addScaledVector(face, 0.048)
    oval(center, 0.212, 0.235, 0.22, skin, head)
    oval(shift(center, 0, 0.14, 0), 0.246, 0.17, 0.248, trim, head)
    oval(shift(center, 0, 0.092, 0).addScaledVector(face, 0.23), 0.205, 0.028, 0.173, trim, head)
    oval(shift(center, 0, 0.184, 0).addScaledVector(face, 0.24), 0.049, 0.048, 0.013, socks, head)
    if (catching) {
      oval(shift(center, 0, 0.04, 0).addScaledVector(face, -0.072), 0.245, 0.234, 0.21, trim, head)
      oval(chest.clone().addScaledVector(forward, 0.155), 0.282, 0.235, 0.104, trim, yaw)
    }
    for (const side of [-1, 1]) {
      const i = side === 1 ? 0 : 1
      const ear = center.clone().addScaledVector(across, side * 0.204)
      oval(ear, 0.036, 0.065, 0.052, glove ? skin : trim, head)
      oval(
        shift(center, 0, 0.024, 0)
          .addScaledVector(face, 0.203)
          .addScaledVector(across, side * 0.083),
        0.019,
        0.033,
        0.012,
        ink,
        head,
      )
      const hip = waist.clone().addScaledVector(lateral, side * 0.125)
      const ankle = feet[i]
      const knee = joint(hip, ankle, forward.clone().addScaledVector(lateral, side * 0.7), 0.44)
      bar(hip, knee, 0.126, cloth)
      oval(knee, 0.109, 0.103, 0.116, cloth, yaw)
      const cuff = knee.clone().lerp(ankle, 0.48)
      bar(knee, cuff, 0.114, cloth)
      bar(cuff, ankle, 0.085, trim)
      bar(cuff, cuff.clone().lerp(ankle, 0.19), 0.089, socks)
      const shoe = ankle.clone().addScaledVector(forward, 0.067)
      oval(shoe, 0.104, 0.091, 0.205, trim, yaw)
      oval(shift(shoe, 0, -0.05, 0), 0.106, 0.035, 0.199, ink, yaw)
      const shoulder = chest.clone().addScaledVector(lateral, 0.227 * side)
      if (catching) {
        const strap = shoulder.clone().addScaledVector(forward, -0.11)
        const back = chest.clone().lerp(waist, 0.55).addScaledVector(forward, -0.217)
        bar(strap, back, 0.036, trim)
        bar(back, hip.clone().addScaledVector(forward, -0.18), 0.033, trim)
        oval(knee.clone().addScaledVector(forward, 0.05), 0.134, 0.151, 0.116, trim, yaw)
        bar(knee, ankle, 0.107, trim)
      }
      const hand = hands[i]
      const elbow = joint(
        shoulder,
        hand,
        vec(0, -1, 0)
          .addScaledVector(lateral, side * 1.14)
          .addScaledVector(forward, -0.38),
        0.339,
      )
      const sleeve = shoulder.clone().lerp(elbow, 0.67)
      const band = shoulder.clone().lerp(elbow, 0.53)
      oval(shoulder, 0.116, 0.128, 0.128, cloth, yaw)
      bar(shoulder, sleeve, 0.118, cloth)
      bar(band, sleeve, 0.119, trim)
      bar(band, band.clone().lerp(sleeve, 0.42), 0.121, socks)
      bar(sleeve, elbow, 0.084, trim)
      oval(elbow, 0.079, 0.086, 0.084, trim)
      bar(elbow, hand, 0.076, trim)
      const mitt = i === 0 && glove
      if (mitt) {
        oval(hand, 0.158, 0.178, 0.13, leather, yaw)
        oval(hand.clone().addScaledVector(forward, 0.086), 0.116, 0.135, 0.072, 0x582817, yaw)
      } else oval(hand, 0.084, 0.091, 0.081, glove ? skin : white)
    }
  }

  function swing(grip, axis) {
    const knob = grip.clone().addScaledVector(axis, -0.117)
    const tip = grip.clone().addScaledVector(axis, 0.81)
    const handle = grip.clone().addScaledVector(axis, 0.16)
    bar(knob, handle, 0.027, ink)
    oval(knob, 0.038, 0.038, 0.038, 0xc79858)
    bat.add(handle.clone().lerp(tip, 0.5), 0.049, 0.65, 0.049, 0xd69b52, axis)
    oval(tip, 0.048, 0.048, 0.048, 0xe0b374)
  }
  return {
    draw,
    swing,
    oval,
    finish() {
      balls.finish()
      rods.finish()
      bat.finish()
      jersey.finish()
    },
  }
}

function batter(t, figures) {
  const wind = glide(t, 0.85, 2.2) - glide(t, 2.2, 2.9)
  const hit = glide(t, 2.58, impactAt)
  const follow = glide(t, impactAt, 3.43)
  const relax = glide(t, 4.42, 5.85)
  const jump = Math.sin(Math.PI * glide(t, 1.62, 2.67))
  const sx = -1.18,
    z = homeZ
  const mixPose = (a, b, c) => mix(mix(mix(a, b, hit), c, follow), a, relax)
  const turn = mixPose(1.49, 2.23, 3.27) - 0.44 * wind
  const waist = vec(sx, 0.9 + 0.015 * Math.cos(t * 4), z + mixPose(0, -0.16, -0.21) + 0.14 * wind)
  const chest = shift(waist, 0.075, 0.475, -0.044)
  const grip = vec(
    mixPose(-0.87, -0.635, -1.64),
    mixPose(1.61, 1.07, 1.62),
    z + mixPose(0.32, -0.44, -0.48) + 0.09 * wind,
  )
  const axis = vec(
    mixPose(-0.64, 1, -0.81),
    mixPose(1.19, -0.09, 0.81),
    mixPose(0.43, -0.07, 0.67),
  ).normalize()
  figures.draw({
    waist,
    chest,
    yaw: turn,
    head: mixPose(2.67, 2.55, 3.1),
    glove: false,
    feet: [vec(sx - 0.04, 0.095 + jump * 0.24, z - 0.49 + jump * 0.18), vec(sx - 0.02, 0.095, z + 0.45)],
    hands: [grip.clone().addScaledVector(axis, -0.045), grip.clone().addScaledVector(axis, 0.066)],
  })
  figures.swing(grip, axis)
}

function pitch(t, figures) {
  const k = Math.sin(glide(t, 0.38, 1.82) * Math.PI)
  const step = glide(t, 1.08, 2.0) - glide(t, 4.24, 5.8)
  const throwBall = glide(t, 1.8, 2.23)
  const follow = glide(t, 2.23, 2.82)
  const finish = glide(t, 4.2, 5.82)
  const z = moundZ
  const pos = (a, b, c, d) => mix(mix(mix(mix(a, b, step), c, throwBall), d, follow), a, finish)
  const waist = vec(-0.11 * k, 1.365 - 0.18 * step + 0.059 * k, z + 0.57 * step - 0.2 * k)
  const chest = shift(waist, 0, 0.476 - 0.16 * step, step * (0.14 + 0.18 * throwBall))
  const hand = shift(
    chest,
    pos(0, -0.6, -0.34, 0.36),
    pos(0.12, 0.11, 0.55, -0.48),
    pos(0.35, -0.45, 0.34, 0.36),
  )
  figures.draw({
    waist,
    chest,
    head: 0,
    uniform: 1,
    yaw: -k * 1.14 + pos(0, -0.86, 0.21, 1.18),
    feet: [
      vec(0.19, 0.539 + 0.66 * k, z + 0.19 + 0.94 * step),
      vec(-0.18, 0.539 + follow * (1 - finish) * 0.45, z - 0.12 + follow * (1 - finish) * 0.34),
    ],
    hands: [
      shift(
        chest,
        0.14 + 0.17 * step,
        0.08 - 0.27 * step,
        0.32 + 0.2 * step - 0.28 * throwBall * (1 - finish),
      ),
      hand,
    ],
  })
  return hand
}

const defenders = [
  [-45, -23],
  [0, -41],
  [45, -23],
  [-21, 26],
  [-11, 10],
  [11, 10],
  [21, 26],
  [0, homeZ + 2.18],
]

export function animateGame(group, shadowMap) {
  const figures = makePlayers(group)
  const shadowGeo = new THREE.PlaneGeometry(2.5, 2.22)
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowMap,
    color: 0x161311,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  })
  for (const [x, z, y] of [...defenders, [-1.1, homeZ], [0, moundZ, 0.459]]) {
    const shadow = new THREE.Mesh(shadowGeo, shadowMat)
    shadow.rotation.x = -Math.PI / 2
    shadow.position.set(x, y ?? 0.025, z)
    group.add(shadow)
  }
  return function update(time, flies) {
    const t = time % playSeconds
    const hand = pitch(t, figures)
    batter(t, figures)
    const ready = glide(t, 1.3, 2.31) - glide(t, 3.25, 4.63)
    for (const [i, [x, z]] of defenders.entries()) {
      const catching = i === defenders.length - 1
      const yaw = catching ? Math.PI : Math.atan2(-x, homeZ - z)
      const bend = catching ? 1 : ready * 0.52
      const forward = vec(Math.sin(yaw), 0, Math.cos(yaw))
      const across = vec(Math.cos(yaw), 0, -Math.sin(yaw))
      const waist = vec(x, 0.93 - 0.44 * bend + 0.027 * Math.sin(time * 2 + i), z)
      const chest = shift(waist, 0, 0.45 - 0.1 * bend, 0).addScaledVector(forward, 0.12 + 0.23 * bend)
      const foot = vec(x, 0.09, z)
      figures.draw({
        waist,
        chest,
        yaw,
        head: yaw,
        uniform: 1,
        catching,
        feet: [foot.clone().addScaledVector(across, 0.33), foot.clone().addScaledVector(across, -0.33)],
        hands: [
          shift(chest, 0, catching ? 0.07 : -0.4, 0).addScaledVector(forward, 0.48),
          shift(chest, 0, -0.43, 0).addScaledVector(across, -0.34),
        ],
      })
    }
    let ball = shift(hand, 0, 0.04, 0.08)
    const crossHeight = flies ? 1.01 : 1.19
    if (t >= 2.23 && t < impactAt) {
      const p = (t - 2.23) / (impactAt - 2.23)
      ball = vec(
        -0.34 * (1 - p),
        mix(2.09, crossHeight, p) + p * (1 - p) * 0.72,
        mix(moundZ + 1.31, homeZ - 0.5, p),
      )
    } else if (t >= impactAt) {
      const dt = t - impactAt
      ball = flies
        ? vec(12.5 * dt, 1.01 + 20.5 * dt - 4.905 * dt * dt, homeZ - 0.5 - 31 * dt)
        : vec(0, crossHeight - 3.54 * dt, homeZ - 0.5 + 25 * dt)
    }
    if (t < (flies ? 6.24 : impactAt + 0.075)) figures.oval(ball, 0.067, 0.067, 0.067, 0xfffdf0)
    figures.finish()
  }
}
