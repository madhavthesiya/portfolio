import { useState } from 'react'
import { projects } from './content'
import { Icon } from './Icons'

const cores = [1, 2, 4, 8]
const throughput = [
  { name: 'Kosh', rates: [412, 395, 694, 600] },
  { name: 'Redis processes', rates: [null, 434, 778, 750] },
  { name: 'Redis 8 · I/O threads', rates: [341, 352, 495, 563] },
  { name: 'Kosh · shared lock', rates: [412, 358, 305, 284] },
  { name: 'Valkey · I/O threads', rates: [314, 306, 278, 313] },
]

const measurements = [
  {
    project: 'sevak', metric: 'Provider ranking query', unit: 'ms', anchor: 'results',
    rows: [{ name: 'Live ranking', amount: 2334 }, { name: 'Stored leaderboard', amount: 8 }],
    context: 'Median of three database runs after warm-up. Both queries returned the same rows on 1,000,010 generated bookings.',
  },
  {
    project: 'shunyalink', metric: 'Redirect latency (p95)', unit: 'ms', anchor: 'redirects',
    rows: [{ name: 'Before LinkGuard', amount: 53.1 }, { name: 'With LinkGuard', amount: 53.7 }],
    context: 'Warm cache, 50 virtual users and three replicas on one laptop. Running both builds in both orders put the extra latency at 0.6 ms.',
  },
  {
    project: 'aura', metric: 'Expected source found', unit: '%', anchor: 'whats-enforced',
    rows: [{ name: 'First candidate', amount: 46 }, { name: 'Second candidate', amount: 75 }],
    context: 'Of 180 turns, 165 had an expected source. The two versions returned it 76 and 123 times respectively. Answer accuracy still needs a separate evaluation.',
  },
  {
    project: 'aura', metric: 'Repeat agreement', unit: '%', anchor: 'whats-enforced',
    rows: [{ name: 'First candidate', amount: 80.14 }, { name: 'Second candidate', amount: 88.26 }],
    context: 'Each of 60 questions was asked three times to check how consistently AURA responded. The second version still fell short of the original 90% target.',
  },
  {
    project: 'programming-club', metric: 'First sync processing', unit: 's', anchor: 'first-sync-benchmark',
    rows: [{ name: 'Per-solve writes', amount: 5.3 }, { name: 'Batched writes', amount: 0.39 }],
    context: 'Median of five runs storing 1,500 accepted submissions with the problem catalog loaded. The test excludes Codeforces network time.',
  },
  {
    project: 'nse', metric: 'Time per order event', unit: 'ns',
    rows: [{ name: 'Original order book', amount: 232.9 }, { name: 'Optimized order book', amount: 105.7 }],
    context: 'Both versions replayed the same order stream on one pinned virtual CPU. These timings cover the matching engine alone.',
  },
  {
    project: 'file-transfer', metric: 'Traffic under faults', unit: 'MB', anchor: 'restart-vs-resume',
    rows: [{ name: 'Restart', amount: 498.4 }, { name: 'Resume', amount: 24.4 }],
    context: 'Both clients downloaded the same 24 MB dataset. Each 16 KiB chunk had a 0.2% chance of an injected disconnect.',
  },
]

export function Benchmarks({ slug }: { slug?: string }) {
  const [index, setIndex] = useState(2)
  const [selected, setSelected] = useState(0)
  const cases = slug ? measurements.filter(item => item.project === slug) : measurements
  const isKosh = slug === 'kosh' || (!slug && selected === 0)
  const result = cases[slug ? selected : selected - 1]
  if (!isKosh && !result) return null
  const source = projects.find(item => item.slug === (isKosh ? 'kosh' : result.project))!
  const rows = isKosh
    ? throughput.flatMap(row => row.rates[index] === null ? [] : [{ name: row.name, amount: row.rates[index] * 1000 }])
    : result.rows
  const maximum = !isKosh && result.unit === '%' ? 100 : Math.max(...rows.map(row => row.amount))
  const unit = isKosh ? '' : result.unit === '%' ? '%' : ' ' + result.unit
  const anchor = isKosh ? 'results' : result.anchor
  const choices = cases.map(item => projects.find(p => p.slug === item.project)!.title + ' · ' + item.metric)
  if (!slug) choices.unshift('Kosh · Read throughput')
  return (
    <div className="bench">
      {choices.length > 1 && (
        <select aria-label="Benchmark" value={selected} onChange={event => setSelected(Number(event.target.value))}>
          {choices.map((text, i) => <option key={text} value={i}>{text}</option>)}
        </select>
      )}
      <div className="bench-content">
        <div>
          <h3>{isKosh ? 'Reads per second' : result.metric}</h3>
          <p>{isKosh ? 'Peak GET throughput on a WSL2 laptop with 1,600 connections and 16 requests per pipeline. Each bar shows the median of three interleaved rounds.' : result.context}</p>
          {isKosh && (
            <div className="switches" role="group" aria-label="CPU cores">
              {cores.map((core, i) => <button key={core} aria-pressed={index === i}
                onClick={() => setIndex(i)}>{core} {core === 1 ? 'core' : 'cores'}</button>)}
            </div>
          )}
          {source.repo
            ? <a className="text-link" href={'https://github.com/' + source.repo + '#' + anchor}>{source.title} results <Icon name="arrow" /></a>
            : <p>From my NSE engine benchmark in a private repository.</p>}
        </div>
        <div className="bar-chart" aria-live="polite" aria-atomic="true">
          {rows.map(({ name, amount }, i) => (
            <div key={name} className={i === (isKosh ? 0 : 1) ? 'highlight' : ''}>
              <div>{name}<strong>{amount.toLocaleString('en-US')}{unit}</strong></div>
              <div className="track"><span style={{ transform: 'scaleX(' + amount / maximum + ')' }} /></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
