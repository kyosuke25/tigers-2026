import { squads, standings, playoff } from './season.js'
import { progress } from './games.js'
import { icon } from './icons.js'
import { jersey } from './jersey.js'
import './stats.css'

function source(link, title) {
  return `<a class="source" href="${link}" target="_blank" rel="noopener">${title} ${icon('external')}</a>`
}

function header(title, label, action) {
  return `<div class="stats-header">
    <h1><i class="slashes"></i><span>${title}</span><small>${label}</small></h1>
    ${action}
  </div>`
}

function playerCard(squad, player) {
  return `<span class="flip">
    <span class="card-face card-front">
      <span class="card-top"><i class="slashes"></i>HANSHIN TIGERS <b>2026</b></span>
      <span class="card-id">${String(player.no).padStart(2, '0')}</span>
      ${jersey(player)}
      <span class="card-bottom"><small>${player.roman}</small><strong>${player.name}</strong></span>
      <span class="flip-icon">${icon('rotate')}</span>
    </span>
    <span class="card-face card-back" aria-hidden="true">
      <span class="card-top"><i class="slashes"></i>2026 SEASON <b>#${player.no}</b></span>
      <strong>${player.name}</strong>
      <span class="card-data">
        ${squad.details.map((name, i) => `<span>${name}<b>${player.more[i]}</b></span>`).join('')}
      </span>
      <span class="flip-icon">${icon('rotate')}</span>
    </span>
  </span>`
}

export function playerStats(root) {
  let group = 0,
    selected = 0,
    metric = 0
  const tabs = `<div class="groups">${squads.map((s, i) => `<button data-group="${i}">${s.title}</button>`).join('')}</div>`
  root.innerHTML = `<div class="stats-inner">
    ${header('PLAYER STATS', '選手スタッツ', tabs)}
    <div class="player-layout">
      <div class="deck">
        <div class="perspective">
          <button class="card" aria-pressed="false"></button>
        </div>
        <div class="card-pager">
          <button data-step="-1" aria-label="前の選手">${icon('left')}</button>
          <button class="flip-label">カードを裏返す</button>
          <button data-step="1" aria-label="次の選手">${icon('right')}</button>
        </div>
      </div>
      <div class="player-info">
        <div class="bio" aria-live="polite"></div>
        <div class="metrics" aria-label="比較する項目"></div>
        <div class="comparison">
          <div class="compare-title"><h2></h2><small></small></div>
          <div class="bars"></div>
        </div>
        <div class="credit"></div>
      </div>
    </div>
  </div>`
  const find = (sel) => root.querySelector(sel)
  const card = find('.card')
  function flip(showBack) {
    const player = squads[group].players[selected]
    card.classList.toggle('flipped', showBack)
    card.setAttribute('aria-pressed', String(showBack))
    card.setAttribute('aria-label', `${player.name}の選手カードを${showBack ? '表' : '裏'}にする`)
    find('.card-front').setAttribute('aria-hidden', String(showBack))
    find('.card-back').setAttribute('aria-hidden', String(!showBack))
    find('.flip-label').textContent = showBack ? '表に戻す' : 'カードを裏返す'
  }
  card.addEventListener('click', () => flip(!card.classList.contains('flipped')))
  find('.flip-label').addEventListener('click', () => card.click())
  card.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const area = card.parentElement.getBoundingClientRect()
    const x = (event.clientX - area.left) / area.width - 0.5
    const y = (event.clientY - area.top) / area.height - 0.5
    card.style.setProperty('--rx', -y * 24 + 'deg')
    card.style.setProperty('--ry', x * 28 + 'deg')
    card.style.setProperty('--light', (x + 0.5) * 100 + '%')
  })
  card.addEventListener('pointerleave', () => {
    for (const prop of ['--rx', '--ry', '--light']) card.style.removeProperty(prop)
  })
  function refreshGraph() {
    const { metrics, players, title } = squads[group]
    const name = metrics[metric]
    for (const button of root.querySelectorAll('[data-metric]'))
      button.setAttribute('aria-pressed', String(+button.dataset.metric === metric))
    find('.compare-title h2').textContent = `${name}の比較`
    find('.compare-title small').textContent =
      name === '防御率' ? '数値が低いほど好成績' : `レギュラーシーズン / ${title}3人`
    const max = Math.max(...players.map((p) => Number(p.values[metric])))
    for (const [i, bar] of root.querySelectorAll('.bar').entries()) {
      const value = players[i].values[metric]
      bar.querySelector('b').textContent = value
      bar.querySelector('i').style.width = (Number(value) / max) * 100 + '%'
      bar.setAttribute('aria-pressed', String(selected === i))
    }
  }
  function choose(pos) {
    const squad = squads[group]
    selected = (pos + squad.players.length) % squad.players.length
    const p = squad.players[selected]
    card.innerHTML = playerCard(squad, p)
    flip(false)
    find('.bio').innerHTML =
      `<div class="player-meta"><b>#${p.no}</b><span>${p.role}</span><span>${p.games}試合</span></div>
       <h2>${p.name}</h2>
       <div class="award">${icon('trophy')}${p.award}</div>`
    find('.metrics').innerHTML = squad.metrics
      .map(
        (m, i) =>
          `<button data-metric="${i}" title="${m}を比較"><span>${m}</span><b>${p.values[i]}</b></button>`,
      )
      .join('')
    refreshGraph()
  }
  function changeGroup(index) {
    group = index
    metric = 0
    for (const button of root.querySelectorAll('[data-group]'))
      button.setAttribute('aria-pressed', String(+button.dataset.group === group))
    const squad = squads[group]
    find('.credit').innerHTML = source(squad.source, 'NPB公式記録')
    find('.bars').innerHTML = squad.players
      .map(
        (p, i) =>
          `<button class="bar" data-select="${i}"><span>${p.name}</span><span class="track"><i></i></span><b></b></button>`,
      )
      .join('')
    choose(0)
  }
  root.addEventListener('click', (event) => {
    const button = event.target.closest('button')
    if (!button) return
    const d = button.dataset
    if (d.step) choose(selected + Number(d.step))
    if (d.group) changeGroup(Number(d.group))
    if (d.select) choose(Number(d.select))
    if (d.metric) {
      metric = Number(d.metric)
      refreshGraph()
    }
  })
  changeGroup(0)
}

function seasonGraph(el) {
  const min = Math.min(0, ...progress.map((g) => g.balance))
  const max = Math.max(...progress.map((g) => g.balance))
  const last = progress.length - 1
  const x = (i) => (1000 * i) / last
  const y = (n) => 173 - (152 * (n - min)) / (max - min)
  const line = progress.map(({ balance }, i) => `${x(i).toFixed(2)},${y(balance).toFixed(2)}`).join(' ')
  const months = progress
    .map(({ month }, i) => {
      if (!i || month === progress[i - 1].month) return ''
      return `<span style="left:${x(i) / 10}%">${month === 4 ? '3・4' : month}月</span>`
    })
    .join('')
  el.innerHTML = `<div class="balance-title"><h2>勝敗差の推移</h2><span>全143試合</span></div>
    <div class="chart">
      <svg viewBox="0 0 1000 194" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="area" x2="0" y2="1">
            <stop stop-color="#ffd113" stop-opacity=".29"/>
            <stop offset="1" stop-color="#ffd113" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <polyline points="0,194 ${line} 1000,194" fill="url(#area)"/>
        ${[0, 5, 10, 15, 20].map((value) => `<path d="M0 ${y(value)} H1000" stroke="#666" stroke-width="1" stroke-dasharray="5 6"/>`).join('')}
        <polyline points="${line}" fill="none" stroke="#ffd113" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>
      </svg>
      <div class="levels" aria-hidden="true">${[0, 5, 10, 15, 20].map((n) => `<span style="top:${(y(n) / 194) * 100}%">${n}</span>`).join('')}</div>
      <div class="indicator"><i></i></div>
      <input class="scrub" type="range" aria-label="勝敗差を試合ごとに確認" min="0" max="${last}" value="${last}"/>
      <div class="months">${months}</div>
    </div>
    <div class="game-result"></div>`
  const input = el.querySelector('input')
  function show(i) {
    const { month, day, scored, allowed, opponent, balance } = progress[i]
    const sign = balance > 0 ? '+' : ''
    el.style.setProperty('--pos', x(i) / 10 + '%')
    el.style.setProperty('--height', (y(balance) / 194) * 100 + '%')
    el.querySelector('.game-result').innerHTML =
      `<span>${month}月${day}日</span><span>阪神 <strong>${scored} – ${allowed}</strong> ${opponent}</span><span>勝敗差 <b>${sign}${balance}</b></span>`
    input.value = String(i)
    input.setAttribute('aria-valuetext', el.querySelector('.game-result').textContent)
  }
  input.addEventListener('input', () => show(input.valueAsNumber))
  input.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'mouse' && !event.buttons) {
      const r = input.getBoundingClientRect()
      show(Math.round(((event.clientX - r.left) / r.width) * last))
    }
  })
  show(last)
}

export function teamStats(root, openFinal) {
  const credit = source('https://npb.jp/bis/2026/stats/std_c.html', 'NPB公式記録')
  root.innerHTML = `<div class="stats-inner">
    ${header('TEAM RECORD', 'チーム成績', credit)}
    <div class="team-layout">
      <div class="league">
        <div class="pennant"><div>${icon('trophy')} 2年連続 8度目</div><strong>セ・リーグ優勝</strong></div>
        <table>
          <caption>セ・リーグ 最終順位</caption>
          <thead><tr>${['順位', 'チーム', '勝', '敗', '分', '勝率', 'ゲーム差'].map((t) => `<th>${t}</th>`).join('')}</tr></thead>
          <tbody>${standings.map((row, i) => `<tr><td>${i + 1}</td>${row.map((value) => `<td>${value}</td>`).join('')}</tr>`).join('')}</tbody>
        </table>
      </div>
      <div class="results">
        <div class="season-chart"></div>
        <section class="postseason">
          <div class="balance-title"><h2>CSファイナル</h2><span>対 DeNA / 甲子園</span></div>
          <div class="series-score"><b>1</b>勝<b>4</b>敗<span>アドバンテージ1勝を含む</span></div>
          <div class="games">${playoff.map(([date, tigers, baystars]) => `<span>${date}<strong>${tigers} – ${baystars}</strong></span>`).join('')}</div>
          <button class="revisit">最終戦を振り返る ${icon('arrow')}</button>
        </section>
      </div>
    </div>
  </div>`
  seasonGraph(root.querySelector('.season-chart'))
  root.querySelector('.revisit').addEventListener('click', openFinal)
}
