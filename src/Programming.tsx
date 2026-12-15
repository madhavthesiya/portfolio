import { useEffect, useState } from 'react'
import { Icon, Trophy } from './Icons'
import { Practice } from './Practice'
import activity from './activity.json'
import './activity.css'

export const platforms = [
  { key: 'codeforces', name: 'Codeforces', url: 'https://codeforces.com/profile/madhavthesiya' },
  { key: 'leetcode', name: 'LeetCode', url: 'https://leetcode.com/u/madhavthesiya/' },
  { key: 'codechef', name: 'CodeChef', url: 'https://www.codechef.com/users/madhav_thesiya' },
  { key: 'atcoder', name: 'AtCoder', url: 'https://atcoder.jp/users/madhavthesiya' },
] as const
type Platform = typeof platforms[number]

const format = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
export function dateLabel(day: string) {
  return format.format(new Date(day))
}

function RatingChart({ platform }: { platform: Platform }) {
  const { date, values } = activity[platform.key]
  const last = values.length - 1
  const [index, setIndex] = useState(last)
  const contest = values[index]
  const ratings = values.map(item => item.rating)
  const max = Math.ceil(Math.max(...ratings) / 100) * 100
  const min = Math.floor(Math.min(...ratings) / 100) * 100
  const x = (i: number) => i / last * 100
  const y = (rating: number) => (max - rating) / (max - min) * 100
  const points = ratings.map((rating, i) => x(i) + ',' + y(rating)).join(' ')
  const rank = contest.rank ? ' · Rank #' + contest.rank.toLocaleString('en-US') : ''
  return (
    <div className="history">
      <div className="history-top">
        <h3>{values.length} rated contests</h3>
        <a className="text-link" href={platform.url}>{platform.name} profile <Icon name="arrow" /></a>
      </div>
      {platform.key === 'codeforces' && <p className="small">Best standing · Top 750 in India</p>}
      {platform.key === 'leetcode' && <p className="small">Best standing · Top 1.9% worldwide</p>}
      {platform.key === 'codechef' && <p className="small">Reached 4 stars at 1829</p>}
      <div className="plot">
        <div className="axis" aria-hidden="true"><span>{max}</span><span>{(max+min)/2}</span><span>{min}</span></div>
        <div className="graph">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <polygon points={'0,100 ' + points + ' 100,100'} fill="currentColor" opacity=".08" />
            <polyline points={points} vectorEffect="non-scaling-stroke" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" fill="none" />
          </svg>
          <i style={{ left: x(index) + '%', top: y(contest.rating) + '%' }} />
          <input type="range" min={0} max={last} value={index} aria-label={platform.name + ' contest history'}
            aria-valuetext={contest.name + ', rating ' + contest.rating + rank}
            onChange={e => setIndex(e.target.valueAsNumber)}
            onPointerLeave={e => {
              if (e.pointerType === 'mouse' && document.activeElement !== e.currentTarget) setIndex(last)
            }}
            onPointerMove={e => {
              if (e.pointerType !== 'mouse') return
              const rect = e.currentTarget.parentElement!.getBoundingClientRect()
              setIndex(Math.max(0, Math.min(last, Math.round((e.clientX - rect.left) / rect.width * last))))
            }} />
        </div>
      </div>
      <div className="contest">
        <strong>{contest.rating}</strong>
        <div>{contest.name}<p>{dateLabel(contest.day)}{rank}</p></div>
      </div>
      <p className="small">Drag or use arrow keys · <time dateTime={date}>Updated {dateLabel(date)}</time></p>
    </div>
  )
}

function linkedPlatform() {
  return platforms.find(item => location.hash === '#' + item.key)
}

export function Programming() {
  const [platform, setPlatform] = useState<Platform>(() => linkedPlatform() ?? platforms[0])
  useEffect(() => {
    const selectLinked = () => {
      const linked = linkedPlatform()
      if (linked) setPlatform(linked)
    }
    window.addEventListener('hashchange', selectLinked)
    return () => window.removeEventListener('hashchange', selectLinked)
  }, [])
  return (
    <section id="programming" className="wrap section-block">
      {platforms.map(item => <span key={item.key} id={item.key} className="platform-anchor" />)}
      <h2><Trophy />Competitive programming</h2>
      <div className="ratings">
        <div className="platforms" role="group" aria-label="Contest platform">
          {platforms.map(item => {
            const { values } = activity[item.key]
            const current = values.at(-1)!.rating
            const title = activity[`${item.key}Title`].values
            return <button key={item.key} aria-pressed={item === platform} onClick={() => {
              setPlatform(item)
              history.replaceState(history.state, '', '#' + item.key)
            }}>
              <img width="28" height="28" alt="" loading="lazy" src={'/icons/' + item.key + (item.key === 'atcoder' ? '.png' : '.svg')} />
              <span>{item.name}<small>Peak {Math.max(...values.map(r => r.rating))}</small></span>
              <strong><span className="sr-only">Current rating </span>{current}
                {title.rating === current && <small> {title.name}</small>}
              </strong>
            </button>
          })}
        </div>
        <RatingChart key={platform.key} platform={platform} />
      </div>
      <Practice />
      <section id="contest-results" aria-label="Contest results" className="placements">
        <div><strong>#251</strong>Codeforces Round 1054<p>19,000+ participants</p></div>
        <div><strong>#345</strong>LeetCode Weekly 501<p>27,000+ participants</p></div>
        <div><strong>#562</strong>ICPC India 2026 prelims<p>4,055 teams</p></div>
      </section>
      <Playground />
    </section>
  )
}

const numbers = [3, 7, 11, 18, 23, 32, 45, 56, 67, 71, 88]
function Playground() {
  const [target, setTarget] = useState(45)
  const [[low, high], setBounds] = useState([0, numbers.length - 1])
  const mid = Math.floor((low + high) / 2)
  const guess = numbers[mid]
  const found = guess === target
  const reset = () => setBounds([0, numbers.length - 1])
  return (
    <details className="playground" id="playground">
      <summary>Try binary search</summary>
      <p>Choose a number. Each step tests the middle of the remaining range.</p>
      <div className="sequence" role="group" aria-label="Choose a target">
        {numbers.map((n,i) => (
          <button key={n} aria-pressed={target === n} onClick={() => { setTarget(n); reset() }}
            className={i < low || i > high ? 'excluded' : ''}>{n}</button>
        ))}
        <img alt="" src="/terminal.svg" width="32" height="29" style={{ left: (mid + .5) / numbers.length * 100 + '%' }} />
      </div>
      <p role="status">{found ? 'Found ' + target + ' at index ' + mid + '.' :
        guess < target ? guess + ' is below ' + target + '. Search to the right.' :
        guess + ' is above ' + target + '. Search to the left.'}</p>
      <button className="primary" onClick={() => {
        if (found) { setTarget(45); reset() }
        else setBounds(guess < target ? [mid + 1, high] : [low, mid - 1])
      }}>{found ? 'Start over' : 'Next step'}</button>
    </details>
  )
}
