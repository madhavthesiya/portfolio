import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react'
import { DayControls, useDayCursor } from './DayControls'
import { account } from './github-data.js'
import activity from './activity.json'
import { dateLabel } from './Programming'
import { Icon } from './Icons'
import { projects } from './content'

const { start, total, levels, counts } = activity.calendar.values
const offset = new Date(start).getUTCDay()
const month = new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' })
const dayLabel = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
})
const dates = counts.map((_, i) => new Date(Date.parse(start) + i * 86400000))
const months = dates.flatMap((day, i) => day.getUTCDate() === 1 && i < levels.length - 14
    ? [{ label: month.format(day), column: 1 + Math.floor((offset + i) / 7) }] : [])
const end = dates[dates.length - 1].toISOString()
const columns = Math.ceil((offset + levels.length) / 7)
const split = Math.ceil(columns / 2)
const latest = Math.max(0, levels.search(/[1-4]0*$/))
// The same five paths are visible through two viewports that stack on narrow screens.
const paths = ['', '', '', '', '']
for (let i = 0; i < levels.length; i++) {
  const day = offset + i
  const x = Math.floor(day / 7) * 12
  const y = (day % 7) * 12
  paths[Number(levels[i])] += `M${x + 1} ${y}h8q1 0 1 1v8q0 1-1 1h-8q-1 0-1-1v-8q0-1 1-1z`
}
const featured = projects.filter(p => ['kosh','aura','sevak'].includes(p.slug))

function Calendar() {
  const { cursor, setCursor, move, onKeyDown } = useDayCursor(counts.length, latest)
  const count = counts[cursor]
  const reading = dayLabel.format(dates[cursor]) + ' · ' + count + (count === 1 ? ' contribution' : ' contributions')
  const column = Math.floor((offset + cursor) / 7)

  function inspect(event: MouseEvent<SVGSVGElement>) {
    const svg = event.currentTarget
    const view = svg.viewBox.baseVal
    const box = svg.getBoundingClientRect()
    const x = view.x + (event.clientX - box.left) * view.width / box.width
    const y = (event.clientY - box.top) * view.height / box.height
    const index = Math.floor(x / 12) * 7 + Math.floor(y / 12) - offset
    if (index >= 0 && index < counts.length) setCursor(index)
  }

  return (
    <>
      <p className="calendar-range">{dateLabel(start)} – {dateLabel(end)}</p>
      <div className="github-grid" role="slider" tabIndex={0} aria-label="Daily GitHub contributions"
        aria-valuemin={0} aria-valuemax={counts.length - 1} aria-valuenow={cursor}
        aria-valuetext={reading} aria-describedby="github-help" onKeyDown={onKeyDown}
        style={{ '--columns': columns, '--split': split } as CSSProperties}>
        {[0, split].map(first => {
          const width = first ? columns - split : split
          return <div key={first} aria-hidden="true" style={{ gridColumn: 'span ' + width }}>
            <div className="months" style={{ gridTemplateColumns: `repeat(${width}, 1fr)` }}>
              {months.filter(m => m.column > first && m.column <= first + width).map(m =>
                <span key={m.column} style={{ gridColumn: m.column - first }}>{m.label}</span>)}
            </div>
            <svg className="calendar" viewBox={`${first * 12} 0 ${width * 12 - 2} 82`}
              onPointerMove={event => { if (event.pointerType === 'mouse') inspect(event) }}
              onClick={inspect}>
              {first === 0 ? <g id="github-days">
                {paths.map((path, level) => <path key={level} d={path} fill={level ? 'var(--level-' + level + ')' : 'var(--wash)'} />)}
              </g> : <use href="#github-days" />}
              {column >= first && column < first + width &&
                <rect x={column * 12} y={((offset + cursor) % 7) * 12} width="10" height="10" rx="1"
                  fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" />}
            </svg>
          </div>
        })}
      </div>
      <DayControls cursor={cursor} length={counts.length} move={move} reading={reading} />
      <p className="sr-only" id="github-help">Use up and down to move a day, left and right to move a week.</p>
    </>
  )
}

export function GitHub() {
  const section = useRef<HTMLElement>(null)
  const [stats, setStats] = useState<Awaited<ReturnType<typeof account>>>(activity.account.values)
  const [date, setDate] = useState(activity.account.date)
  useEffect(() => {
    const controller = new AbortController()
    let timeout: number | undefined
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      timeout = window.setTimeout(() => controller.abort(), 8000)
      account(controller.signal).then(data => {
        setStats(data)
        setDate(new Date().toISOString())
      }).catch(() => {
        // Rate limits and offline visits keep the last successful build snapshot.
      }).finally(() => clearTimeout(timeout))
    }, { rootMargin: '350px' })
    observer.observe(section.current!)
    return () => { observer.disconnect(); controller.abort(); clearTimeout(timeout) }
  }, [])
  const languages = Object.entries(stats.languages).sort(([,a],[,b]) => b - a)
  return (
    <section className="wrap section-block" id="github" ref={section}>
      <div className="gh-heading">
        <h2>GitHub activity</h2>
        <a className="text-link" href="https://github.com/madhavthesiya">@madhavthesiya <Icon name="arrow" /></a>
      </div>
      <div className="github-stats">
        <div><strong>{total.toLocaleString('en-US')}</strong>Contributions</div>
        <div><strong>{stats.repos}</strong>Public repositories</div>
        <div><strong>{stats.stars}</strong>Stars earned</div>
        <div><strong>{stats.followers}</strong>Followers</div>
      </div>
      <Calendar />
      <div className="gh-details">
        <div>
          <h3>Primary languages</h3>
          <p>{languages.map(([lang, count]) => lang + ' (' + count + ')').join(' · ')}</p>
          <p className="small">Public repositories by language, excluding forks.</p>
          <div className="links">
            {featured.map(p => <a key={p.slug} href={'https://github.com/' + p.repo}>{p.title} <Icon name="arrow" /></a>)}
          </div>
        </div>
        <div>
          <h3>Recent public work</h3>
          {stats.recent.map(item => (
            <p key={item.repo}>{dateLabel(item.day)} · {item.action}<br />
              <a className="text-link" href={'https://github.com/' + item.repo}>{item.repo} <Icon name="arrow" /></a>
            </p>
          ))}
          {!stats.recent.length && <p>No recent public events.</p>}
          <p className="small">Profile updated {dateLabel(date)}</p>
        </div>
      </div>
    </section>
  )
}
