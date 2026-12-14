import * as THREE from 'three'
import { Blocks, haloTexture, rad, randomSource, vec, TAU } from './geometry.js'
import { buildField } from './field.js'
import { buildStands } from './stands.js'
import { scoreboard, lightTowers } from './fixtures.js'
import { animateGame, playSeconds, impactAt } from './players.js'

const views = {
  wide: { yaw: 0.21, pitch: 34 * rad, y: 11.2, z: 0, distance: 630, height: 177, width: 249 },
  diamond: { yaw: -0.47, pitch: 48 * rad, y: 1, z: 28, distance: 116, height: 62, width: 68 },
  plate: { yaw: -0.142, pitch: 10 * rad, y: 0.84, z: 45, distance: 11.8, height: 8.9, width: 10.6 },
  mound: { yaw: -0.6, pitch: 6.5 * rad, y: 1.56, z: 31, distance: 10.6, height: 5.2, width: 7.8 },
  score: { yaw: 0.04, pitch: 6 * rad, y: 24, z: -86, distance: 51, height: 46.5, width: 62 },
}
const shots = ['wide', 'plate', 'diamond', 'mound', 'plate', 'wide', 'diamond', 'score']
const clamp = THREE.MathUtils.clamp
const reduced = matchMedia('(prefers-reduced-motion: reduce)')

function championshipConfetti(scene) {
  const rand = randomSource(20261003)
  const pieces = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(1, 2.24),
    new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }),
    330,
  )
  const data = Array.from({ length: pieces.count }, (_, i) => {
    pieces.setColorAt(i, new THREE.Color(i % 4 === 0 ? 0xfff8cc : 0xffcc00))
    return { angle: TAU * rand(), radius: 39 + rand() * 71, phase: rand(), speed: 0.07 + 0.09 * rand() }
  })
  pieces.frustumCulled = false
  scene.add(pieces)
  const paper = new THREE.Object3D()
  return (time, visible) => {
    pieces.visible = visible
    if (!visible) return
    for (const [i, { angle, radius, phase, speed }] of data.entries()) {
      const t = time * speed + phase
      const twist = TAU * t
      paper.position.set(
        Math.cos(angle) * radius + 4 * Math.sin(twist),
        58 - (t % 1) * 52,
        Math.sin(angle) * radius,
      )
      paper.rotation.set(twist * 4, twist * 2, angle + twist)
      paper.updateMatrix()
      pieces.setMatrixAt(i, paper.matrix)
    }
    pieces.instanceMatrix.needsUpdate = true
  }
}

function controls(canvas, move, zoom, reset) {
  const contacts = new Map()
  const gap = () => {
    const [a, b] = contacts.values()
    return a.distanceTo(b)
  }
  canvas.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return
    canvas.setPointerCapture(event.pointerId)
    contacts.set(event.pointerId, new THREE.Vector2(event.clientX, event.clientY))
    canvas.classList.add('moving')
  })
  canvas.addEventListener('pointermove', (event) => {
    const p = contacts.get(event.pointerId)
    if (!p) return
    const { clientX: x, clientY: y } = event
    if (contacts.size === 1) move((p.x - x) * 0.007, (y - p.y) * 0.005)
    const previousGap = contacts.size === 2 ? gap() : 0
    p.set(x, y)
    if (previousGap > 1) zoom(gap() / previousGap)
  })
  canvas.addEventListener('lostpointercapture', (event) => {
    contacts.delete(event.pointerId)
    if (!contacts.size) canvas.classList.remove('moving')
  })
  canvas.addEventListener(
    'wheel',
    (event) => {
      if (event.ctrlKey) return
      event.preventDefault()
      zoom(Math.exp(-clamp(event.deltaY, -130, 130) * 0.0019))
    },
    { passive: false },
  )
  canvas.addEventListener('keydown', (event) => {
    const actions = {
      ArrowLeft: () => move(-0.16, 0),
      ArrowRight: () => move(0.16, 0),
      ArrowUp: () => move(0, 0.08),
      ArrowDown: () => move(0, -0.08),
      '+': () => zoom(1.16),
      '=': () => zoom(1.16),
      '-': () => zoom(1 / 1.16),
      Home: reset,
    }
    if (!Object.hasOwn(actions, event.key)) return
    event.stopPropagation()
    event.preventDefault()
    actions[event.key]()
  })
}

export function createArena(canvas, onView, onCrack) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setClearColor(0x000000, 0)
  const camera = new THREE.PerspectiveCamera(25, 1, 0.16, 1700)
  const scene = new THREE.Scene()
  const sky = new THREE.HemisphereLight(0xfffcf3, 0xabbcd7, 1.59)
  const key = new THREE.DirectionalLight(0xfff4d8, 2.34)
  key.position.set(-85, 145, 50)
  const rim = new THREE.DirectionalLight(0xc6e6ff, 1.3)
  rim.position.set(64, 50, -108)
  scene.add(sky, key, rim)
  const metal = new Blocks()
  const halo = haloTexture()
  buildField(scene, metal)
  buildStands(scene, metal)
  const board = scoreboard(scene, metal)
  lightTowers(scene, halo)
  metal.finish(scene)
  const updateGame = animateGame(scene, halo)
  const confetti = championshipConfetti(scene)

  const current = { ...views.wide, zoom: 1 }
  let target = { ...current }
  let preset = 'wide',
    active = true,
    changed = true,
    elapsed = 0,
    last = 0
  let chapter = 0,
    playing = false,
    paused = false,
    chapterTime = 0,
    manual = false
  const params = Object.keys(current)
  const center = vec(0, 0, 0)

  function setView(name, automatic = false) {
    if (!Object.hasOwn(views, name)) throw new Error('指定されたカメラ視点がありません。')
    manual = !automatic
    preset = name
    target = { ...views[name], zoom: 1 }
    current.yaw =
      target.yaw + Math.atan2(Math.sin(current.yaw - target.yaw), Math.cos(current.yaw - target.yaw))
    changed = true
    onView(preset)
  }

  function resize() {
    const width = canvas.clientWidth,
      height = canvas.clientHeight
    if (!width || !height) return
    camera.aspect = width / height
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    renderer.setSize(width, height, false)
    changed = true
  }
  new ResizeObserver(resize).observe(canvas)
  resize()

  controls(
    canvas,
    (dx, dy) => {
      manual = true
      const close = preset === 'plate' || preset === 'score' || preset === 'mound'
      target.yaw = close ? clamp(target.yaw + dx, -0.82, 0.82) : target.yaw + dx
      target.pitch = clamp(target.pitch + dy, close ? 0.023 : 0.22, close ? 0.82 : 1.5)
      changed = true
    },
    (factor) => {
      manual = true
      target.zoom = clamp(target.zoom * factor, 0.68, preset === 'wide' ? 4.35 : 2.4)
      changed = true
    },
    () => setView('wide'),
  )

  function render(time, progress) {
    if (!active || document.hidden) return
    const dt = last ? Math.min(0.15, (time - last) / 1000) : 0
    if (last && dt < 1 / 62 && !changed) return
    if ((reduced.matches || paused) && !playing && !changed) return
    last = time
    changed = false
    const advance = (!reduced.matches && !paused) || playing
    if (advance) {
      elapsed += dt
      const next = playing ? progress : chapterTime + dt
      if (
        chapterTime % playSeconds < impactAt &&
        next % playSeconds >= impactAt &&
        chapter !== 3 &&
        preset !== 'score'
      )
        onCrack()
      chapterTime = next
    }
    const response = reduced.matches ? 1 : 1 - Math.exp(-dt * 7.8)
    for (const key of params) {
      current[key] = THREE.MathUtils.lerp(current[key], target[key], response)
      if (Math.abs(target[key] - current[key]) > 0.0001) changed = true
    }
    const { yaw, pitch, y, z, distance, height, width, zoom } = current
    center.set(0, y, z)
    const radius = distance * Math.cos(pitch)
    camera.position.set(radius * Math.sin(yaw), y + distance * Math.sin(pitch), z + radius * Math.cos(yaw))
    camera.lookAt(center)
    const clearance = preset === 'wide' ? Math.max(0, (pitch - 34 * rad) * 94) : 0
    const span = Math.max(height + clearance, width / camera.aspect) / zoom
    // 全景で電光掲示板の表示面と背板を分離できるように深度の精度を保つ。
    camera.near = Math.max(0.12, distance - 220)
    camera.far = distance + 280
    canvas.parentElement.classList.toggle('close-view', preset !== 'wide' || zoom > 1.11)
    camera.fov = (2 * Math.atan(span / (2 * distance))) / rad
    camera.updateProjectionMatrix()
    board.wave(elapsed)
    confetti(chapterTime, (chapter === 5 || chapter === 6) && preset === 'wide' && zoom < 1.4)
    updateGame(chapterTime, chapter !== 3)
    renderer.render(scene, camera)
  }
  return {
    setView,
    render,
    setActive(value) {
      active = value
      changed = true
      last = 0
      if (active) resize()
    },
    select(index, data) {
      chapter = index
      chapterTime = 0
      board.update(data)
      if (playing && !manual) setView(shots[index], true)
      if (preset === 'wide' && !(playing && manual)) {
        target.yaw = [0.21, -0.29, 0.33, 0.03, -0.37, 0.1, 0.32, -0.18][index]
      }
      changed = true
    },
    setPlayback(value, hold) {
      if (value && !paused) setView(shots[chapter], true)
      playing = value
      paused = hold
      changed = true
    },
  }
}
