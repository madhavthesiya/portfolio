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

const auraReports = 'blob/6cef4fa961904acc64dca744da2a232b4cf14c33/reports/advanced-ai/'
const auraSources: Measurement['sources'] = [
  ['First evaluation', auraReports + 'RELEASE_EVALUATION_REVIEW.md'],
  ['Follow-up', auraReports + 'PUBLIC_PROGRAMME_RETRIEVAL_REVIEW.md'],
]

type Measurement = {
  project: string
  metric: string
  unit: string
  rows: { name: string; amount: number }[]
  context: string
  sources: [label: string, path: string][]
  paired?: boolean
  direction?: string
}

const measurements: Measurement[] = [
  {
    project: 'kosh', metric: 'GET throughput by core count', unit: 'GET/s',
    rows: [],
    context: 'Median of three interleaved rounds on a WSL2 laptop. Each core is an assigned virtual CPU. The test used 1,600 connections, pipeline depth 16 and 64-byte values.',
    sources: [['Throughput experiment', 'blob/8dc706808020f49ffa4eab16b9ab9a297c1baeb1/bench/results/shard-per-core/README.md']],
  },
  {
    project: 'nse', metric: 'Engine replay time per event', unit: 'ns',
    rows: [{ name: 'Original order book', amount: 232.9 }, { name: 'Optimized order book', amount: 105.7 }],
    context: 'Median of five rounds on one pinned virtual CPU. Both builds replayed the 09:15:00 to 09:15:12 burst. Timing covers the matching engine alone and excludes networking.',
    sources: [],
  },
  {
    project: 'shunyalink', metric: 'Warm redirect latency (p95)', unit: 'ms', paired: true,
    rows: [{ name: 'Before LinkGuard', amount: 53.1 }, { name: 'With LinkGuard', amount: 53.7 }],
    context: 'The gap was within normal run-to-run variation. Round two medians from three 60-second runs per build, 50 virtual users and three replicas on one laptop. Plain cached links only.',
    sources: [['Matched load tests', 'blob/cf7bebf50102d034939c735f51900bb7cca176ad/loadtest/results/matched-2026-12-08/README.md']],
  },
  {
    project: 'aura', metric: 'Answers returning the expected source', unit: '%', direction: 'Higher means more expected sources returned',
    rows: [{ name: 'First version', amount: 46.1 }, { name: 'Later version', amount: 74.5 }],
    context: 'The expected document appeared in 76 of 165 answerable turns, then 123 of 165. The other 15 turns were no-answer controls. A separate audit checked answer quality.',
    sources: auraSources,
  },
  {
    project: 'aura', metric: 'Wording similarity across repeated answers', unit: '%', direction: 'Higher means more similar wording',
    rows: [{ name: 'First version', amount: 80.14 }, { name: 'Later version', amount: 88.26 }],
    context: 'Mean pairwise token overlap across three answers to each of 60 questions. The later version cleared the approved 85% release cutoff but missed the original 90% goal.',
    sources: auraSources,
  },
  {
    project: 'sevak', metric: 'Database time for provider ranking', unit: 'ms', paired: true,
    rows: [{ name: 'Live ranking', amount: 2334 }, { name: 'Stored leaderboard', amount: 8 }],
    context: 'Same rows on 1,000,010 generated bookings. Median of three PostgreSQL executions after one warm-up. Excludes leaderboard refresh and page load time.',
    sources: [['Query plans and load tests', 'blob/ecb9e95e0fb26320dd67626de0c353ddbf3462b1/docs/BENCHMARKS.md']],
  },
  {
    project: 'file-transfer', metric: 'Data received under faults', unit: 'MiB', paired: true,
    rows: [{ name: 'Restart', amount: 498.4 }, { name: 'Resume', amount: 24.4 }],
    context: 'Mean of ten loopback runs per method with a 24.2 MiB payload. Each 16 KiB chunk had a 0.2% chance of disconnecting. Resume cut total bytes received, including overhead, by 95.1%.',
    sources: [['Raw runs (E3)', 'blob/6db3d610df8822ec185db294c934a57c5cdffba8/docs/results/bench_runs.csv']],
  },
  {
    project: 'programming-club', metric: 'Time to store 1,500 accepted submissions', unit: 's',
    rows: [{ name: 'Per-solve writes', amount: 5.3 }, { name: 'Batched writes', amount: 0.39 }],
    context: 'Median of five runs with the problem catalog loaded and a simulated Codeforces API. The measurement excludes network time.',
    sources: [['First sync benchmark', 'blob/c0b042a6a7e9010d80c6d8522176d368fba503b7/README.md#first-sync-benchmark']],
  },
]

export function Benchmarks({ slug }: { slug?: string }) {
  const [index, setIndex] = useState(2)
  const [selected, setSelected] = useState(0)
  const cases = slug ? measurements.filter(item => item.project === slug) : measurements
  const result = cases[selected]
  if (!result) return null
  const project = projects.find(p => p.slug === result.project)!
  const isKosh = result.project === 'kosh'
  const rows = isKosh
    ? throughput.flatMap(row => {
        const rate = row.rates[index]
        return rate === null ? [] : [{ name: row.name, amount: rate * 1000 }]
      })
    : result.rows
  const maximum = result.unit === '%' ? 100 : Math.max(...rows.map(row => row.amount))
  const unit = result.unit === '%' ? '%' : '\u00a0' + result.unit
  return (
    <div className="bench">
      {cases.length > 1 && (
        <select aria-label="Benchmark" value={selected} onChange={event => setSelected(Number(event.target.value))}>
          {cases.map((item, i) => (
            <option key={item.metric} value={i}>
              {!slug && projects.find(p => p.slug === item.project)!.title + ' · '}{item.metric}
            </option>
          ))}
        </select>
      )}
      <div className="bench-content">
        <div>
          <h3>{result.metric}</h3>
          <p>{result.context}</p>
          {isKosh && (
            <div className="switches" role="group" aria-label="CPU cores">
              {cores.map((core, i) => <button key={core} aria-pressed={index === i}
                onClick={() => setIndex(i)}>{core} {core === 1 ? 'core' : 'cores'}</button>)}
            </div>
          )}
          <div className="links">
            {result.sources.map(([label, path]) => (
              <a key={path} href={'https://github.com/' + project.repo + '/' + path}>{label} <Icon name="arrow" /></a>
            ))}
            {!project.repo && <span>Private benchmark · 12 Dec 2026</span>}
          </div>
        </div>
        <div className="bar-chart" aria-live="polite" aria-atomic="true">
          <span className="direction">
            {result.direction ?? (isKosh ? 'Higher is better' : 'Lower is better')}
          </span>
          {rows.map(({ name, amount }, i) => (
            <div key={name} className={result.paired ? 'paired' : i === (isKosh ? 0 : 1) ? 'highlight' : ''}>
              <div>{name}<strong>{amount.toLocaleString('en-US')}{unit}</strong></div>
              {!result.paired && <div className="track"><span style={{ transform: 'scaleX(' + amount / maximum + ')' }} /></div>}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
