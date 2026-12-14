import { test } from 'node:test'
import assert from 'node:assert/strict'
import { chapters, runs, standings, squads, playoff } from '../src/season.js'
import { games, progress } from '../src/games.js'

test('レギュラーシーズン143試合の全得失点と勝敗が最終成績と一致する', () => {
  assert.equal(games.length, 143)
  const totals = { wins: 0, losses: 0, draws: 0, scored: 0, allowed: 0 }
  let date = 0
  for (const [month, day, , scored, allowed] of games) {
    assert.ok(month * 100 + day > date)
    date = month * 100 + day
    totals.scored += scored
    totals.allowed += allowed
    if (scored > allowed) totals.wins++
    else if (scored < allowed) totals.losses++
    else totals.draws++
  }
  assert.deepEqual(totals, { wins: 79, losses: 62, draws: 2, scored: 518, allowed: 439 })
  assert.equal(progress.at(-1).balance, totals.wins - totals.losses)
  assert.deepEqual(standings[0].slice(1, 4), [totals.wins, totals.losses, totals.draws])
  for (const [, wins, losses, draws, pct] of standings) {
    assert.equal(wins + losses + draws, 143)
    assert.equal((wins / (wins + losses)).toFixed(3).slice(1), pct)
  }
})

test('タイムラインの各回の得点が143試合のグラフと一致する', () => {
  for (const chapter of chapters.slice(1, -1)) {
    const [m, d] = chapter.date.split('.').map(Number)
    const match = progress.find((g) => g.month === m && g.day === d)
    const battingFirst = chapter.away === '阪神'
    for (const line of chapter.lines) assert.match(line, /^[0-9]{8}[0-9x]$/)
    assert.equal(match.opponent, battingFirst ? chapter.home : chapter.away)
    assert.equal(match.scored, runs(chapter.lines[battingFirst ? 0 : 1]))
    assert.equal(match.allowed, runs(chapter.lines[battingFirst ? 1 : 0]))
  }
})

test('CSは実戦で4敗し、アドバンテージを含む通算で1勝4敗', () => {
  const wins = playoff.filter(([, t, b]) => t > b).length
  const losses = playoff.filter(([, t, b]) => t < b).length
  assert.deepEqual([wins + 1, losses], [1, 4])
  const game = chapters.at(-1)
  assert.deepEqual([game.date, runs(game.lines[1]), runs(game.lines[0])], playoff.at(-1))
})

test('カード、比較グラフ、詳細記録の項目数と三冠の数値が一致する', () => {
  assert.deepEqual(squads[0].players[0].values.slice(0, 3), ['.306', 39, 106])
  for (const squad of squads) {
    for (const p of squad.players) {
      assert.equal(p.values.length, squad.metrics.length)
      assert.equal(p.more.length, squad.details.length)
      assert.ok(p.values.every((v) => Number.isFinite(Number(v))))
    }
  }
  for (const p of squads[0].players) assert.equal((p.values[3] / p.more[0]).toFixed(3).slice(1), p.values[0])
})
