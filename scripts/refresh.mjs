// Keep a public snapshot for static hosting. Refresh sources independently on launch and build.
import { account } from '../src/github-data.js'
import { practice } from './practice.mjs'
import { readFile, rename, writeFile } from 'node:fs/promises'
import { setTimeout as wait } from 'node:timers/promises'

const path = new URL('../src/activity.json', import.meta.url)
const data = JSON.parse(await readFile(path, 'utf8'))
const today = new Date().toISOString().slice(0, 10)
const user = 'madhavthesiya'

async function request(url, options) {
  for (let attempt = 0; ; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(13000), ...options })
      if (response.ok) return response
      throw new Error('HTTP ' + response.status)
    } catch (error) {
      if (attempt >= 1) throw error
      await wait(3000)
    }
  }
}

function entry(date, name, rating, rank) {
  const day = new Date(date).toISOString().slice(0, 10)
  if (!name || !(Number(rating) > 0)) throw new Error('Missing contest details')
  return { day, name, rating: Math.round(rating), rank: Number(rank) || null }
}

async function codeforces() {
  const response = await request('https://codeforces.com/api/user.rating?handle=' + user)
  return (await response.json()).result.map(r =>
    entry(r.ratingUpdateTimeSeconds * 1000, r.contestName, r.newRating, r.rank))
}

// A profile can lag its contest history. Keep the rating each title was observed at.
function title(rating, name) {
  if (!name || !Number.isFinite(Number(rating))) throw new Error('Missing profile title or rating')
  return { rating: Math.round(rating), name }
}

async function codeforcesTitle() {
  // Space out requests to the Codeforces API.
  await wait(6000)
  const response = await request('https://codeforces.com/api/user.info?handles=' + user)
  const [info] = (await response.json()).result
  return title(info.rating, info.rank.replace(/\b\w/g, letter => letter.toUpperCase()))
}

async function atcoderTitle() {
  const html = await (await request('https://atcoder.jp/users/' + user + '?lang=en')).text()
  const rank = html.match(/<h3>\s*<b>(\d+ (?:Kyu|Dan))<\/b>/i)?.[1]
  return title(html.match(/>Rating<\/th><td>.*?<span [^>]+>(\d+)<\/span>/)?.[1], rank)
}

async function codechefTitle() {
  const html = await profile()
  const rating = html.match(/class="rating-number">\s*(\d+)/)?.[1]
  const stars = html.match(/class="rating-star">([\s\S]*?)<\/div>/)?.[1].match(/&#9733;|★/g)?.length
  return title(rating, stars && stars + (stars === 1 ? ' star' : ' stars'))
}

async function leetcodeTitle() {
  const query = 'query Title($user: String!) { userContestRanking(username: $user) { rating badge { name } } }'
  const response = await request('https://leetcode.com/graphql', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables: { user } }),
  })
  const ranking = (await response.json()).data.userContestRanking
  return title(ranking.rating, ranking.badge === null ? 'Rated' : ranking.badge.name)
}

async function atcoder() {
  const response = await request('https://atcoder.jp/users/' + user + '/history/json')
  return (await response.json()).filter(r => r.IsRated).map(r =>
    entry(r.EndTime, r.ContestNameEn || r.ContestName, r.NewRating, r.Place))
}

async function leetcode() {
  const query = `query Ranking($user: String!) {
    userContestRankingHistory(username: $user) {
      attended rating ranking contest { startTime title }
    }
  }`
  const response = await request('https://leetcode.com/graphql', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables: { user } }),
  })
  const result = await response.json()
  return result.data.userContestRankingHistory.filter(r => r.attended).map(r =>
    entry(r.contest.startTime * 1000, r.contest.title, r.rating, r.ranking))
}

let codechefPage
function profile() {
  return codechefPage ??= request('https://www.codechef.com/users/madhav_thesiya').then(r => r.text())
}

async function codechef() {
  const html = await profile()
  const ratings = html.match(/all_rating\s*=\s*(\[.*?\])\s*;/s)?.[1]
  if (!ratings) throw new Error('Rating data missing')
  return JSON.parse(ratings).map(r => entry(r.end_date.slice(0, 10), r.name, r.rating, r.rank))
}

async function calendar() {
  const html = await (await request('https://github.com/users/' + user + '/contributions')).text()
  const days = Array.from(html.matchAll(/data-date="([\d-]+)"[^>]+data-level="([0-4])"/g),
    match => ({ day: match[1], level: Number(match[2]) })).sort((a,b) => a.day.localeCompare(b.day))
  const total = html.match(/([\d,]+)\s+contributions?\s+in the last year/)?.[1]
  if (days.length < 350 || !total) throw new Error('Incomplete contribution calendar')
  return { start: days[0].day, levels: days.map(d => d.level).join(''), total: Number(total.replaceAll(',', '')) }
}

function warn(key, error) {
  console.warn(process.env.GITHUB_ACTIONS ? '::warning::' : '', key, error.message, 'Keeping saved data if available.')
}

const sources = {
  codeforces, leetcode, atcoder, codechef, calendar,
  codeforcesTitle, leetcodeTitle, atcoderTitle, codechefTitle,
  account: () => account(AbortSignal.timeout(13000)),
  practice: () => practice({ request, user, profile, today, previous: data.practice, warn }),
}
let updated = false
await Promise.all(Object.entries(sources).map(async ([key, read]) => {
  if (data[key]?.date === today && !process.argv.includes('--force')) return
  try {
    const values = await read()
    if (Array.isArray(values)) {
      if (!values.length || values.length < (data[key]?.values.length ?? 0)) throw new Error('Incomplete rating history')
      values.sort((a, b) => a.day.localeCompare(b.day))
    }
    const date = key === 'practice' ? Object.values(values).map(row => row.date).sort().at(-1) : today
    data[key] = { date, values }
    updated = true
    console.log('Updated', key, values.length ?? '')
  } catch (error) {
    warn(key, error)
  }
}))
if (updated) {
  const tmp = new URL(path.href + '.' + process.pid + '.tmp')
  await writeFile(tmp, JSON.stringify(data, null, 2) + '\n')
  await rename(tmp, path)
}
if (Object.keys(sources).some(key => !data[key]) || (process.argv.includes('--force') && !updated)) process.exitCode = 1
