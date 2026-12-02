#!/usr/bin/env bun
/**
 * bowling.ts: log games and work out the stats in the bowling score log.
 *
 * Usage:
 *   bun Tools/bowling.ts add 2026-11-30 142 156 131 [--note "text"]
 *   bun Tools/bowling.ts stats        (after editing the table by hand)
 *
 * Set BOWLING_LOG to use a different file.
 */
import { readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"

const LOG =
  process.env.BOWLING_LOG ??
  join(import.meta.dir, "..", "content", "off-watch", "bowling", "score-log.md")

type Game = { date: string; game: number; score: number; notes: string }

const HEADER = "| Date | Game | Score | Notes |\n| ---- | ---- | ----- | ----- |"
const START = "<!-- stats:start -->"
const END = "<!-- stats:end -->"

function fail(msg: string): never {
  console.error(msg)
  process.exit(1)
}

function check(g: Game): Game {
  const d = new Date(`${g.date}T00:00:00Z`)
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(g.date) ||
    isNaN(d.getTime()) ||
    d.toISOString().slice(0, 10) !== g.date
  )
    fail(`bad date "${g.date}", use YYYY-MM-DD`)
  if (!Number.isInteger(g.game) || g.game < 1) fail(`bad game number on ${g.date}`)
  if (!Number.isInteger(g.score) || g.score < 0 || g.score > 300)
    fail(`bad score on ${g.date}, must be 0 to 300`)
  return g
}

const num = (s: string) => (/^\d+$/.test(s) ? Number(s) : NaN)
const cell = (s: string) => s.replace(/[|\n]/g, "/").trim()

function parse(table: string): Game[] {
  return table
    .split("\n")
    .filter((l) => l.startsWith("|") && !/^\|\s*(Date\s*\||-)/.test(l))
    .map((l) => {
      const c = l
        .split("|")
        .slice(1, -1)
        .map((x) => x.trim())
      if (c.length !== 4) fail(`row needs 4 columns: ${l}`)
      return check({
        date: c[0],
        game: num(c[1]),
        score: num(c[2]),
        notes: c[3],
      })
    })
}

function stats(games: Game[]): string {
  if (!games.length) return "No games logged yet."
  const avg = (g: Game[]) => (g.reduce((s, x) => s + x.score, 0) / g.length).toFixed(1)
  const sets = new Map<string, Game[]>()
  for (const g of games) {
    const key = g.date
    sets.set(key, [...(sets.get(key) ?? []), g])
  }
  const series = [...sets.values()]
    .filter((s) => s.length >= 3)
    .map((s) => s.slice(0, 3).reduce((t, g) => t + g.score, 0))
  return [
    "| Stat | Value |",
    "| ---- | ----- |",
    `| Games | ${games.length} |`,
    `| Average | ${avg(games)} |`,
    `| Last 9 games | ${avg(games.slice(-9))} |`,
    `| High game | ${Math.max(...games.map((g) => g.score))} |`,
    `| High series | ${series.length ? Math.max(...series) : "none yet"} |`,
  ].join("\n")
}

const text = readFileSync(LOG, "utf8")
const a = text.indexOf(START)
const b = text.indexOf(END)
const h = text.indexOf("## Games\n")
const r = text.indexOf("## Related Notes")
if (a < 0 || b < a || h < b || r < h)
  fail("the score log is missing its stats markers or a heading, nothing changed")

const games = parse(text.slice(h, r))
const [cmd, ...rest] = process.argv.slice(2)

if (cmd === "add") {
  const n = rest.indexOf("--note")
  if (n >= 0 && !rest[n + 1]) fail("--note needs text")
  const notes = n >= 0 ? cell(rest[n + 1]) : ""
  const [date = "", ...scores] = n >= 0 ? rest.toSpliced(n, 2) : rest
  if (!scores.length) fail("usage: bun Tools/bowling.ts add YYYY-MM-DD 142 156 131")
  let game = Math.max(0, ...games.filter((g) => g.date === date).map((g) => g.game))
  for (const s of scores) games.push(check({ date, game: ++game, score: num(s), notes }))
} else if (cmd !== "stats") {
  fail("usage: bun Tools/bowling.ts add|stats")
}

games.sort((x, y) => x.date.localeCompare(y.date) || x.game - y.game)
const rows = games.map((g) => `| ${g.date} | ${g.game} | ${g.score} | ${g.notes} |`)
const block = `${START}\n\n${stats(games)}\n\n${END}`
const table = `## Games\n\n${[HEADER, ...rows].join("\n")}\n\n`
writeFileSync(LOG, text.slice(0, a) + block + text.slice(b + END.length, h) + table + text.slice(r))
console.log(stats(games))
