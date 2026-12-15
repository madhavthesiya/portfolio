import { memo, useState } from 'react'
import activity from './activity.json'
import './practice.css'

const { date: through, values } = activity.practice
const sources = {
  codeforces: 'Codeforces', leetcode: 'LeetCode', codechef: 'CodeChef', atcoder: 'AtCoder', tuf: 'TUF',
}
type Source = keyof typeof sources
type Filter = Source | 'all'
const keys = Object.keys(sources) as Source[]
const filters: Filter[] = ['all', ...keys]
const dayMs = 86400000
const dates = Array.from({ length: 365 }, (_, i) => new Date(Date.parse(through) - (364 - i) * dayMs))
const iso = dates.map(day => day.toISOString().slice(0, 10))
const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
const monthFormat = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' })
const weekday = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'UTC' })
const offset = dates[0].getUTCDay()
const weeks = Array.from({ length: Math.ceil((dates.length + offset) / 7) }, (_, week) => {
  const first = week * 7 - offset
  const days = dates.slice(Math.max(0, first), first + 7)
  const month = days.find(day => day.getUTCDate() === 1)
  return {
    first: Math.max(0, first), length: days.length,
    month: month && first < dates.length - 14 ? monthFormat.format(month) : '',
  }
})

function count(key: Source, index: number) {
  const days: Record<string, number> = values[key].days
  return days[iso[index]] ?? 0
}

function stats(filter: Filter) {
  const selected = filter === 'all' ? keys : [filter]
  const solved = selected.reduce((sum, key) => sum + values[key].solved, 0)
  const daily = dates.map((_, i) => selected.reduce((sum, key) => sum + count(key, i), 0))
  let active = 0, longest = 0, current = 0, latest = daily.length - 1
  for (const [i, n] of daily.entries()) {
    if (n > 0) {
      latest = i
      active++
      current++
      longest = Math.max(longest, current)
    } else if (i < daily.length - 1) {
      // A streak through yesterday stays open until the snapshot day ends.
      current = 0
    }
  }
  return { daily, solved, active, longest, current, latest }
}

function level(n: number) {
  if (n >= 10) return 4
  if (n >= 5) return 3
  if (n >= 2) return 2
  return n
}

// Moving the cursor changes only the previously and newly selected weeks.
const Week = memo(function Week({ week, daily, cursor }: {
  week: typeof weeks[number]; daily: number[]; cursor: number
}) {
  return (
    <div className="practice-week">
      <span>{week.month}</span>
      {Array.from({ length: week.length }, (_, i) => {
        const index = week.first + i
        return <i key={index} data-index={index} data-level={level(daily[index])}
          className={cursor === index ? 'selected-day' : undefined}
          style={{ gridRowStart: dates[index].getUTCDay() + 1 }} />
      })}
    </div>
  )
})

const moves: Record<string, number> = { ArrowRight: 7, ArrowLeft: -7, ArrowDown: 1, ArrowUp: -1, Home: -365, End: 365 }

function Calendar({ filter }: { filter: Filter }) {
  const [summary] = useState(() => stats(filter))
  const [cursor, setCursor] = useState(summary.latest)
  const { daily, solved, active, longest, current } = summary
  const selected = Math.floor((offset + cursor) / 7)
  const move = (step: number) => setCursor(i => Math.max(0, Math.min(i + step, daily.length - 1)))
  const n = daily[cursor]
  const unit = filter === 'tuf' || filter === 'all' ? 'contribution' : 'submission'
  const reading = weekday.format(dates[cursor]) + ', ' + dateFormat.format(dates[cursor]) + ' · ' + n + ' ' + unit + (n === 1 ? '' : 's')
  const breakdown = filter === 'all' ? keys.filter(key => count(key, cursor))
    .map(key => sources[key] + ' ' + count(key, cursor)).join(' · ') : ''

  function inspect(target: EventTarget) {
    if (target instanceof HTMLElement && target.dataset.index) setCursor(Number(target.dataset.index))
  }

  return (
    <>
      <div className="practice-grid" role="slider" tabIndex={0}
        aria-label={(filter === 'all' ? 'All platforms' : sources[filter]) + ' daily activity'}
        aria-valuemin={0} aria-valuemax={daily.length - 1} aria-valuenow={cursor}
        aria-valuetext={[reading, breakdown].filter(Boolean).join('. ')} aria-describedby="practice-help"
        onPointerMove={event => { if (event.pointerType === 'mouse') inspect(event.target) }}
        onClick={event => inspect(event.target)}
        onKeyDown={event => {
          if (!Object.hasOwn(moves, event.key)) return
          event.preventDefault()
          move(moves[event.key])
        }}>
        {weeks.map((week, i) => <Week key={i} week={week} daily={daily} cursor={selected === i ? cursor : -1} />)}
      </div>
      <div className="practice-caption">
        <div className="practice-reading">
          <button aria-label="Previous day" disabled={!cursor} onClick={() => move(-1)}>‹</button>
          <button aria-label="Next day" disabled={cursor === daily.length - 1} onClick={() => move(1)}>›</button>
          <div><strong>{reading}</strong>{breakdown && <p>{breakdown}</p>}</div>
        </div>
        <div className="key" aria-hidden="true">Less {[0,1,2,3,4].map(n => <i key={n} data-level={n} />)} More</div>
      </div>
      <dl className="practice-stats" aria-live="polite" aria-atomic="true">
        <div><dt>Solved · all time</dt><dd>{solved.toLocaleString('en-US')}</dd></div>
        <div><dt>Active days</dt><dd>{active}</dd></div>
        <div><dt>Longest streak</dt><dd>{longest} <span>{longest === 1 ? 'day' : 'days'}</span></dd></div>
        <div><dt>Current streak</dt><dd>{current} <span>{current === 1 ? 'day' : 'days'}</span></dd></div>
      </dl>
    </>
  )
}

export function Practice() {
  const [filter, setFilter] = useState<Filter>('all')
  const delayed = keys.filter(key => (filter === 'all' || filter === key) && values[key].date < through)
  return (
    <section className="practice" id="practice" aria-labelledby="practice-title">
      <div className="practice-heading">
        <h3 id="practice-title">Problem-solving activity</h3>
        <p>{dateFormat.format(dates[0])} – {dateFormat.format(dates.at(-1))}</p>
      </div>
      <div className="switches" role="group" aria-label="Activity platform">
        {filters.map(key => <button key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}>
          {key === 'all' ? 'All platforms' : sources[key]}
        </button>)}
      </div>
      {delayed.length > 0 && <p className="small">
        Recent activity may be incomplete. {delayed.map(key =>
          sources[key] + ' through ' + dateFormat.format(new Date(values[key].date))).join(' · ')}.
      </p>}
      <Calendar key={filter} filter={filter} />
      <details className="practice-notes">
        <summary>How this is counted</summary>
        <p>Squares count submissions, including retries, and <a href="https://takeuforward.org/profile/madhavthesiya">TUF</a> contributions. The five shades represent 0, 1, 2–4, 5–9 and 10+ contributions. Codeforces and AtCoder use UTC. Other dates follow each platform’s calendar.</p>
        <p>Active days and streaks cover the displayed year. Each date counts once, even across sites. A streak through yesterday stays open until the end of today.</p>
        <p>All-time solves sum each platform’s solved count. A problem solved on two sites counts twice. Sources include public profiles, <a href="https://kenkoooo.com/atcoder/">AtCoder Problems</a> and <a href="https://tuf-stats.tashif.codes/">TUF Stats</a>.</p>
        <p id="practice-help">Hover or tap a square to inspect it. Use up and down to move a day, left and right to move a week.</p>
      </details>
    </section>
  )
}
