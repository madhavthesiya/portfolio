import { useState } from 'react'
import { projects } from './content'
import { Icon } from './Icons'

const cores = [1, 2, 4, 8]
const throughput = [
  { name: 'Kosh', rates: [412, 395, 694, 600] },
  { name: 'Redis processes', rates: [null, 434, 778, 750] },
  { name: 'Redis 8 · I/O threads', rates: [341, 352, 495, 563] },
  { name: 'Shared lock', rates: [412, 358, 305, 284] },
  { name: 'Valkey · I/O threads', rates: [314, 306, 278, 313] },
]

const measurements = [
  { project: 'sevak', metric: 'Home page query', unit: 'ms', start: 2334, end: 8, context: 'One million generated bookings. Compare live ranking with a precomputed leaderboard.' },
  { project: 'shunyalink', metric: 'Redirect p95', unit: 'ms', start: 90, end: 35, context: 'Local k6 test with 50 virtual users. Compare database reads with the full redirect state cached in Redis.' },
  { project: 'aura', metric: 'Model calls per query', unit: 'calls', start: 7, end: 2, context: 'Public questions through the campus assistant, before and after combining planning into one model call.' },
  { project: 'aura', metric: 'Correct source rate', unit: '%', start: 46, end: 75, context: '60 evaluation questions, three runs each. Compare results before and after routing, filtering and citation fixes.' },
  { project: 'programming-club', metric: 'First sync', unit: 's', start: 5.3, end: 0.39, context: 'Median of five runs importing 1,500 solves with the catalog already stored. Compare individual transactions with batched writes.' },
  { project: 'nse', metric: 'Time per event', unit: 'ns', start: 232.9, end: 105.7, context: 'Engine-only benchmark with the same order stream. Compare the original order book with a pooled, indexed implementation.' },
  { project: 'file-transfer', metric: 'Traffic under faults', unit: 'MB', start: 498.4, end: 24.4, context: '24 MB topic with faults injected per 16 KiB chunk at probability 0.002. Compare restarting with resuming from checkpoints.' },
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
    : [{ name: 'Before', amount: result.start }, { name: 'After', amount: result.end }]
  const maximum = Math.max(...rows.map(row => row.amount))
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
          <p>{isKosh ? 'Peak GET throughput in a laptop VM, with 16 requests per pipeline. Each bar shows the median of three interleaved rounds.' : result.context}</p>
          {isKosh && (
            <div className="switches" role="group" aria-label="CPU cores">
              {cores.map((core, i) => <button key={core} aria-pressed={index === i}
                onClick={() => setIndex(i)}>{core} {core === 1 ? 'core' : 'cores'}</button>)}
            </div>
          )}
          {source.repo
            ? <a className="text-link" href={'https://github.com/' + source.repo}>{source.title} repository <Icon name="arrow" /></a>
            : <p>Source: Madhav’s NSE engine benchmark (private repository).</p>}
        </div>
        <div className="bar-chart" aria-live="polite" aria-atomic="true">
          {rows.map(({ name, amount }) => (
            <div key={name} className={name === 'Kosh' || name === 'After' ? 'highlight' : ''}>
              <div>{name}<strong>{amount.toLocaleString('en-US')}{isKosh ? '' : ' ' + result.unit}</strong></div>
              <div className="track"><span style={{ transform: 'scaleX(' + amount / maximum + ')' }} /></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
