import { randomSource } from './park/geometry.js'

// 紙目を固定しておき、リサイズ時にも文字や背景のかすれを揃える。
function paper() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 420
  const ctx = canvas.getContext('2d')
  const rand = randomSource(1003)
  const grain = ctx.createImageData(420, 420)
  for (let i = 0; i < grain.data.length; i += 4) {
    const value = Math.floor(rand() * 255)
    grain.data[i] = grain.data[i + 1] = grain.data[i + 2] = value
    grain.data[i + 3] = 255
  }
  ctx.putImageData(grain, 0, 0)
  document.documentElement.style.setProperty('--grain', `url("${canvas.toDataURL('image/jpeg', 0.76)}")`)

  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, 420, 420)
  ctx.globalCompositeOperation = 'destination-out'
  for (let i = 0; i < 6300; i++) {
    const w = rand() ** 5 * 1.95 + 0.18
    ctx.globalAlpha = 0.12 + rand() * 0.65
    ctx.fillRect(rand() * 420, rand() * 420, w, rand() * 1.65)
  }
  for (let i = 0; i < 108; i++) {
    const x = rand() * 420,
      y = rand() * 420
    for (let j = 0; j < 23; j++) {
      ctx.globalAlpha = rand() * 0.84
      ctx.fillRect(x + rand() ** 2 * 10, y + rand() ** 2 * 6, rand() * 1.8, rand() * 1.55)
    }
  }
  document.documentElement.style.setProperty('--wear', `url("${canvas.toDataURL()}")`)
}

function streak(ctx, rand, x, y, length, thickness, angle, color) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  ctx.fillStyle = color
  for (let i = 0; i < 300; i++) {
    const v = rand() * 2 - 1
    const edge = 1 - v * v
    const start = length * (0.06 + rand() * 0.17 - edge * 0.14)
    const stop = length * (0.69 + rand() * 0.32 + edge * 0.05)
    const offset = v * thickness * 0.5
    const size = thickness * (rand() * 0.043 + 0.004)
    ctx.globalAlpha = 0.62 + rand() * 0.38
    ctx.beginPath()
    ctx.moveTo(start, offset)
    ctx.lineTo(stop, offset + (rand() - 0.5) * thickness * 0.17)
    ctx.lineTo(stop - length * 0.22, offset + size)
    ctx.lineTo(start + length * 0.15, offset + size * 0.61)
    ctx.fill()
  }
  for (let j = 0; j < 2100; j++) {
    const s = rand(),
      u = (rand() - 0.5) * thickness * (1 + rand() ** 2 * 1.34)
    const width = rand() ** 4 * length * 0.004 + 0.42
    ctx.globalAlpha = 0.2 + 0.78 * rand()
    ctx.fillRect(s * length, u, width, rand() * 2 + 0.4)
  }
  ctx.restore()
}

export function drawArtwork(canvas) {
  paper()
  const render = () => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    const scale = Math.min(1.65, devicePixelRatio)
    const rand = randomSource(2026)
    canvas.width = w * scale
    canvas.height = h * scale
    const ctx = canvas.getContext('2d')
    ctx.scale(scale, scale)
    const narrow = w / h < 1.08
    if (narrow) {
      ctx.translate(-0.6 * w, h - 0.92 * w)
      ctx.scale((1.6 * w) / 1440, (w * 0.92) / 660)
    } else ctx.scale(w / 1440, h / 660)
    const yellow = '#ffce07'
    streak(ctx, rand, 520, 521, 1370, 232, -0.535, yellow)
    streak(ctx, rand, 766, 604, 1160, 87, -0.57, yellow)
    streak(ctx, rand, 565, 337, 1202, 28, -0.48, yellow)
    streak(ctx, rand, 798, 535, 990, 50, -0.506, '#101113')
    streak(ctx, rand, 1034, 549, 705, 13, -0.527, yellow)
    streak(ctx, rand, 624, 382, 990, 25, -0.46, '#101113')
    for (let i = 0; i < 3550; i++) {
      const x = rand() * 1070 + 425
      const y = 573 - (x - 525) * 0.56 + (rand() - 0.5) * 630
      const s = rand() ** 7 * 2.5 + 0.31
      ctx.globalAlpha = 0.2 + rand() * 0.68
      ctx.fillStyle = rand() > 0.4 ? '#f3c116' : '#101113'
      ctx.beginPath()
      ctx.arc(x, y, s, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }
  new ResizeObserver(render).observe(canvas)
  render()
}
