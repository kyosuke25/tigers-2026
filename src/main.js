import '@fontsource/anton/latin-400.css'
import '@fontsource/barlow-condensed/latin-600.css'
import '@fontsource/barlow-condensed/latin-700.css'
import '@fontsource/barlow-condensed/latin-700-italic.css'
import '@fontsource/barlow-condensed/latin-800-italic.css'
import './style.css'
import './responsive.css'
import { chapters, runs } from './season.js'
import { icon } from './icons.js'
import { drawArtwork } from './ink.js'
import { createArena } from './park/arena.js'
import { playSeconds } from './park/players.js'
import { stadiumSound } from './audio.js'
import { playerStats, teamStats } from './stats.js'
import notices from './notices.txt?raw'

const $ = (query) => document.querySelector(query)
const all = (query) => [...document.querySelectorAll(query)]
$('#notices').textContent = notices
for (const el of all('[data-icon]')) el.innerHTML = icon(el.dataset.icon)
drawArtwork($('.ink'))
const sound = stadiumSound()
const overview = $('#story-copy').innerHTML
const last = chapters.length - 1
let index = 0
let playing = false
let elapsed = 0
let lastFrame
let expanded = false
let page = 'season'
let arena

function showView(name) {
  for (const button of all('[data-view]'))
    button.setAttribute('aria-pressed', String(button.dataset.view === name))
}

await document.fonts.load('900 16px "Season JP"', '阪神甲子園球場')
try {
  arena = createArena($('#stadium'), showView, () => sound.hit())
} catch (err) {
  console.error(err)
  $('.error').textContent = '3D球場を表示できません。WebGL 2が利用できるブラウザで開いてください。'
  $('.error').hidden = false
  $('.view-tip').hidden = true
  $('.camera-actions').hidden = true
}

function chapterHTML(data) {
  const { date, tag, title, away, home, lines, stadium, text, source } = data
  return `<article class="chapter">
    <div class="chapter-kicker"><i class="slashes"></i>${tag}</div>
    <div class="date">${date}</div>
    <h1>${title}</h1>
    <div class="match">${away}<b>${runs(lines[0])} – ${runs(lines[1])}</b>${home}<span class="venue">${icon('pin')}${stadium}</span></div>
    <p>${text}</p>
    <a class="source" href="${source}" target="_blank" rel="noopener">NPB公式記録 ${icon('external')}</a>
  </article>`
}

const nodes = chapters.map(({ date, label }, i) => {
  const item = document.createElement('li')
  item.innerHTML = `<button class="node"><b>${date}</b><i></i><span>${label}</span></button>`
  $('#nodes').append(item)
  const button = item.firstElementChild
  button.addEventListener('click', () => jump(i))
  return button
})

const rail = $('.rail')
function revealChapter(animate) {
  if (!rail.clientWidth) return
  const center = nodes[index].getBoundingClientRect().left + nodes[index].clientWidth / 2
  const offset = center - rail.getBoundingClientRect().left - rail.clientWidth / 2
  const smooth = animate && !matchMedia('(prefers-reduced-motion: reduce)').matches
  rail.scrollBy({ left: offset, behavior: smooth ? 'smooth' : 'instant' })
}
new ResizeObserver(() => revealChapter(false)).observe(rail)

function select(next) {
  index = next
  elapsed = 0
  const chapter = chapters[index]
  $('#story-copy').innerHTML = index === 0 ? overview : chapterHTML(chapter)
  $('#back').hidden = index === 0
  $('#count').innerHTML =
    `<b>${String(index + 1).padStart(2, '0')}</b><i></i>${String(nodes.length).padStart(2, '0')}`
  $('#nodes').style.setProperty('--progress', `${(100 * index) / last}%`)
  nodes.forEach((node, i) => {
    node.classList.toggle('current', i === index)
    node.classList.toggle('past', i < index)
    if (i === index) node.setAttribute('aria-current', 'step')
    else node.removeAttribute('aria-current')
  })
  revealChapter(true)
  arena?.select(index, chapter)
  if (index === 0) arena?.setView('wide')
}

function setPlaying(value) {
  playing = value
  arena?.setPlayback(value, !value && elapsed > 0)
  $('#play').innerHTML =
    `${icon(value ? 'pause' : 'play')}<span>${value ? '再生を一時停止' : elapsed ? '再生を再開' : 'ハイライトを再生'}</span><i></i>`
  $('#play').classList.toggle('playing', value)
  lastFrame = undefined
}

function jump(next) {
  sound.click()
  elapsed = 0
  setPlaying(false)
  select((next + nodes.length) % nodes.length)
}

function tick(time) {
  if (playing && !document.hidden && !$('#guide').open) {
    if (lastFrame) elapsed += time - lastFrame
    lastFrame = time
    $('#play').style.setProperty('--time', `${Math.min(elapsed / (playSeconds * 10), 100)}%`)
    if (elapsed >= playSeconds * 1000) {
      if (index === last) {
        elapsed = 0
        setPlaying(false)
      } else {
        sound.click()
        select(index + 1)
      }
    }
  } else lastFrame = undefined
  if (!$('#guide').open) arena?.render(time, elapsed / 1000)
  requestAnimationFrame(tick)
}

$('#play').addEventListener('click', () => {
  sound.click()
  if (!playing && !elapsed && (index === 0 || index === last)) select(1)
  setPlaying(!playing)
})
$('#prev').addEventListener('click', () => jump(index - 1))
$('#next').addEventListener('click', () => jump(index + 1))
$('#back').addEventListener('click', () => jump(0))
document.addEventListener('visibilitychange', () => {
  lastFrame = undefined
})
$('#info').addEventListener('click', () => $('#guide').showModal())
$('#close-guide').addEventListener('click', () => $('#guide').close())
$('#guide').addEventListener('click', (event) => {
  const r = $('#guide').getBoundingClientRect()
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom)
    $('#guide').close()
})
$('#sound').addEventListener('click', async () => {
  const enabled = await sound.toggle()
  $('#sound').setAttribute('aria-pressed', String(enabled))
  $('#sound span').innerHTML = icon(enabled ? 'sound' : 'mute')
  $('#sound-state').textContent = enabled ? 'ON' : 'OFF'
})
function menu(open) {
  $('.camera-menu').hidden = !open
  $('#camera').setAttribute('aria-expanded', String(open))
}
$('#camera').addEventListener('click', () => {
  const open = $('.camera-menu').hidden
  menu(open)
  if (open) $('[data-view][aria-pressed=true]').focus({ preventScroll: true })
})
for (const button of all('[data-view]'))
  button.addEventListener('click', () => {
    arena.setView(button.dataset.view)
    menu(false)
    $('#camera').focus({ preventScroll: true })
  })
document.addEventListener('pointerdown', (event) => {
  if (!event.target.closest('.camera-actions')) menu(false)
})
$('#reset').addEventListener('click', () => {
  arena.setView('wide')
  menu(false)
})

function toggleExpanded() {
  menu(false)
  expanded = !expanded
  document.body.classList.toggle('expanded', expanded)
  const label = expanded ? '拡大表示を閉じる' : '球場を拡大表示'
  const button = $('#expand')
  button.setAttribute('aria-pressed', String(expanded))
  button.setAttribute('aria-label', label)
  button.title = label
  button.innerHTML = icon(expanded ? 'exit' : 'expand')
  for (const el of all('.topbar,.story,.timeline')) el.inert = expanded
}
$('#expand').addEventListener('click', toggleExpanded)

document.addEventListener('keydown', (event) => {
  if ($('#guide').open || page !== 'season' || event.altKey || event.ctrlKey || event.metaKey) return
  if (event.key === 'Escape') {
    if (!$('.camera-menu').hidden) {
      menu(false)
      $('#camera').focus()
    } else if (expanded) toggleExpanded()
  }
  if (expanded || !$('.camera-menu').hidden) return
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault()
    jump(index + (event.key === 'ArrowRight' ? 1 : -1))
    if (event.target.classList.contains('node')) nodes[index].focus({ preventScroll: true })
  }
})

function display(name) {
  page = name
  if (expanded) toggleExpanded()
  menu(false)
  if (playing) setPlaying(false)
  for (const link of all('nav a')) {
    const active = link.hash === '#' + name
    $(link.hash).hidden = !active
    if (active) link.setAttribute('aria-current', 'page')
    else link.removeAttribute('aria-current')
  }
  arena?.setActive(name === 'season')
  window.scrollTo(0, 0)
}

function route() {
  const hash = window.location.hash
  if (hash === '#players' || hash === '#team') display(hash.slice(1))
  else display('season')
}

for (const link of all('.topbar a')) {
  link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return
    event.preventDefault()
    if (location.hash !== link.hash) history.pushState(null, '', link.hash)
    route()
    if (link.classList.contains('brand')) jump(0)
  })
}
window.addEventListener('hashchange', route)
playerStats($('#players'))
teamStats($('#team'), () => {
  history.pushState(null, '', '#season')
  display('season')
  jump(last)
})
select(0)
route()
requestAnimationFrame(tick)
