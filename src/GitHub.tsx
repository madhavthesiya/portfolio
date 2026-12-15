import { useEffect, useRef, useState } from 'react'
import { account } from './github-data.js'
import activity from './activity.json'
import { dateLabel } from './Programming'
import { Icon } from './Icons'
import { projects } from './content'

const { start, total, levels } = activity.calendar.values
const offset = new Date(start).getUTCDay()
const month = new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' })
const months = Array.from(levels, (_, i) => new Date(Date.parse(start) + i * 86400000))
  .flatMap((day, i) => day.getUTCDate() === 1 && i < levels.length - 14
    ? [{ label: month.format(day), column: 1 + Math.floor((offset + i) / 7) }] : [])
const end = new Date(Date.parse(start) + (levels.length - 1) * 86400000).toISOString()
const columns = Math.ceil((offset + levels.length) / 7)
// One path per intensity keeps the static calendar to five shapes, including on theme changes.
const paths = ['', '', '', '', '']
for (let i = 0; i < levels.length; i++) {
  const day = offset + i
  const x = Math.floor(day / 7) * 12
  const y = (day % 7) * 12
  paths[Number(levels[i])] += `M${x + 1} ${y}h8q1 0 1 1v8q0 1-1 1h-8q-1 0-1-1v-8q0-1 1-1z`
}
const featured = projects.filter(p => ['kosh','aura','sevak'].includes(p.slug))

function Calendar() {
  return (
    <>
      <div className="months" aria-hidden="true" style={{ gridTemplateColumns: 'repeat(' + columns + ',1fr)' }}>
        {months.map(({ label, column }) => <span key={column} style={{ gridColumn: column }}>{label}</span>)}
      </div>
      <svg className="calendar" viewBox={`0 0 ${columns * 12 - 2} 82`} role="img"
        aria-label={total.toLocaleString('en-US') + ' GitHub contributions from ' + dateLabel(start) + ' to ' + dateLabel(end)}>
        {paths.map((path, level) => <path key={level} d={path} fill={level ? 'var(--level-' + level + ')' : 'var(--wash)'} />)}
      </svg>
      <div className="dates small">
        <p>{dateLabel(start)} – {dateLabel(end)}</p>
        <div className="key" aria-hidden="true">Less {[0,1,2,3,4].map(n => <i key={n} data-level={n} />)} More</div>
      </div>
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
