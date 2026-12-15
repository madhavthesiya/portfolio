import { setTimeout as wait } from 'node:timers/promises'

const utcDate = seconds => new Date(seconds * 1000).toISOString().slice(0, 10)

// Only publish daily counts and per-platform solved totals, never raw submissions.
function submissions(rows, accepted, problem, timestamp) {
  const days = new Map()
  const solved = new Set()
  for (const row of rows) {
    const date = utcDate(timestamp(row))
    days.set(date, (days.get(date) ?? 0) + 1)
    if (accepted(row)) solved.add(problem(row))
  }
  return { solved: solved.size, days: Object.fromEntries(days) }
}

async function codeforces(request, user) {
  const response = await request('https://codeforces.com/api/user.status?handle=' + user)
  const { result } = await response.json()
  return submissions(result, r => r.verdict === 'OK',
    r => (r.problem.contestId ?? r.problem.problemsetName) + '/' + r.problem.index,
    r => r.creationTimeSeconds)
}

async function atcoder(request, user) {
  const rows = []
  let cursor = 0
  // AtCoder Problems returns at most 500 submissions per request, oldest first.
  while (true) {
    const url = 'https://kenkoooo.com/atcoder/atcoder-api/v3/user/submissions?user=' + user
    const page = await (await request(url + '&from_second=' + cursor)).json()
    rows.push(...page)
    if (page.length < 500) break
    const next = page.at(-1).epoch_second + 1
    if (next <= cursor) throw new Error('Invalid AtCoder pagination')
    cursor = next
    await wait(1100)
  }
  return submissions(rows, r => r.result === 'AC', r => r.problem_id, r => r.epoch_second)
}

async function leetcode(request, user) {
  const query = `query Practice($user: String!) {
    matchedUser(username: $user) {
      submitStatsGlobal { acSubmissionNum { difficulty count } }
      userCalendar { totalActiveDays submissionCalendar }
    }
  }`
  const response = await request('https://leetcode.com/graphql', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables: { user } }),
  })
  const { userCalendar, submitStatsGlobal } = (await response.json()).data.matchedUser
  const entries = Object.entries(JSON.parse(userCalendar.submissionCalendar))
  if (entries.length !== userCalendar.totalActiveDays) throw new Error('Incomplete LeetCode calendar')
  return {
    solved: submitStatsGlobal.acSubmissionNum.find(item => item.difficulty === 'All').count,
    days: Object.fromEntries(entries.map(([seconds, count]) => [utcDate(seconds), count])),
  }
}

async function codechef(profile) {
  const html = await profile()
  const entries = JSON.parse(html.match(/userDailySubmissionsStats\s*=\s*(\[.*?\])\s*;/s)?.[1] ?? '[]')
  return {
    solved: Number(html.match(/Total Problems Solved:\s*(\d+)/)?.[1]),
    days: Object.fromEntries(entries.map(({ date, value }) => [
      date.split('-').map(part => part.padStart(2, '0')).join('-'), value,
    ])),
  }
}

async function tuf(request, user) {
  // The public profile also lists linked accounts. Use only TUF's own daily history.
  const [profile, history] = await Promise.all([
    request('https://takeuforward.org/profile/' + user).then(r => r.text()),
    request('https://tuf-stats.tashif.codes/' + user + '/heatmap').then(r => r.json()),
  ])
  const html = profile.replaceAll('\\"', '"')
  const solved = Number(html.match(/"TUF":\{"platform":"TUF","solved":(\d+)/)?.[1])
  const { dailyContributions, totalContributions, totalSubmissions } = history.data
  if (history.username !== user || history.platform !== 'tuf' ||
      dailyContributions.reduce((sum, row) => sum + row.count, 0) !== (totalContributions ?? totalSubmissions)) {
    throw new Error('Incomplete TUF calendar')
  }
  return { solved, days: Object.fromEntries(dailyContributions.map(row => [row.date, row.count])) }
}

export async function practice({ request, user, profile, today, previous, warn }) {
  const first = utcDate(Date.parse(today) / 1000 - 364 * 86400)
  const sources = {
    codeforces: codeforces(request, user),
    leetcode: leetcode(request, user),
    codechef: codechef(profile),
    atcoder: atcoder(request, user),
    tuf: tuf(request, user),
  }
  // Keep each calendar's own last successful date when a provider is unavailable.
  const entries = await Promise.all(Object.entries(sources).map(async ([key, source]) => {
    const saved = previous?.values[key]
    try {
      const { solved, days } = await source
      if (!Number.isInteger(solved) || solved <= 0 || !Object.keys(days).length) throw new Error('Missing totals')
      if (saved && solved < saved.solved) throw new Error('Solved total decreased')
      for (const [date, count] of Object.entries(days)) {
        if (new Date(date).toISOString().slice(0, 10) !== date || !Number.isInteger(count) || count < 0) {
          throw new Error('Invalid daily count')
        }
      }
      const visible = Object.keys(days).filter(date => date >= first && date <= today).sort()
      return [key, { date: today, solved, days: Object.fromEntries(visible.map(date => [date, days[date]])) }]
    } catch (error) {
      if (!saved) throw new Error(key + ' calendar: ' + error.message)
      warn(key + ' calendar', error)
      return [key, { date: previous.date, ...saved }]
    }
  }))
  return Object.fromEntries(entries)
}
