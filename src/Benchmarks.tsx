import { useState } from 'react'
import { projects } from './content'
import { Icon } from './Icons'
import { projectUrl } from './routes'

const cores = [1, 2, 4]
const throughput = [
  { name: 'Kosh', rates: [903, 1450, 2103] },
  { name: 'Redis processes', rates: [null, 1650, 2518] },
  { name: 'Redis 8 · I/O threads', rates: [825, 1077, 1953] },
  { name: 'Kosh · shared lock', rates: [939, 1153, 1211] },
  { name: 'Valkey · I/O threads', rates: [591, 922, 912] },
]

const auraReports = 'blob/6cef4fa961904acc64dca744da2a232b4cf14c33/reports/advanced-ai/'
const nativeLinux: Measurement['sources'] = [
  ['Native Linux results', 'blob/5496961b913954ba690c7623bcd09879e7f2f96f/bench/results/native-linux/README.md'],
]
const engineTiming: Measurement['sources'] = [
  ['How the engine was timed', 'blob/170e3ea765d199ad6224fa95ad4574dbd8e1d2cb/docs/stages/stage-3-speed.md'],
]
const sevakQueries: Measurement['sources'] = [
  ['Query plans and load tests', 'blob/35ea9f6ca05c01fe5d80b279072f7697e003be91/docs/BENCHMARKS.md'],
]
const auraSources: Measurement['sources'] = [
  ['First evaluation', auraReports + 'RELEASE_EVALUATION_REVIEW.md'],
  ['Follow-up', auraReports + 'PUBLIC_PROGRAMME_RETRIEVAL_REVIEW.md'],
]

type Measurement = {
  project: string
  metric: string
  /** Plain wording for the short list on the home page. */
  headline?: string
  unit: string
  /** Empty when the visitor picks a core count from the throughput table. */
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
    direction: 'Higher is better',
    context: 'Median of three rounds on a laptop running native Linux, with 1,600 connections and pipeline depth 16. The CPU ran each server at a different clock speed. Redis processes had the slowest at four cores, so small gaps don’t settle which server is faster.',
    sources: nativeLinux,
  },
  {
    project: 'kosh', metric: 'GET throughput on one core', unit: 'GET/s',
    headline: 'Reads per second on one core',
    rows: [{ name: 'Redis 7.0.15', amount: 1126380 }, { name: 'Kosh', amount: 1428061 }],
    direction: 'Higher is better',
    context: 'Median of three rounds on native Linux, with 50 connections and pipeline depth 16. Kosh used 0.79× the CPU time per request. It led in all 24 paired GET and SET runs across two sessions.',
    sources: nativeLinux,
  },
  {
    project: 'nse', metric: 'Engine replay time per event', unit: 'ns',
    headline: 'Time to process one exchange order event',
    rows: [{ name: 'Original order book', amount: 232.9 }, { name: 'Optimized order book', amount: 105.7 }],
    context: 'Median of five rounds on one pinned virtual CPU. Both builds replayed the 09:15:00 to 09:15:12 burst. Timing covers the matching engine alone and excludes networking.',
    sources: engineTiming,
  },
  {
    project: 'nse', metric: 'Slowest engine events (p99.9)', unit: 'ns',
    rows: [{ name: 'Original order book', amount: 5213 }, { name: 'Optimized order book', amount: 807 }],
    context: 'One event in a thousand takes longer than this. Same session, laptop and trading burst as the median replay time.',
    sources: engineTiming,
  },
  {
    project: 'shunyalink', metric: 'Warm redirect latency (p95)', unit: 'ms', paired: true,
    rows: [{ name: 'Before LinkGuard', amount: 53.1 }, { name: 'With LinkGuard', amount: 53.7 }],
    context: 'The gap was within normal run-to-run variation. Round two medians from three 60-second runs per build, 50 virtual users and three replicas on one laptop. Plain cached links only.',
    sources: [['Matched load tests', 'blob/3c25617566a8df1ea423b35d889e84400f3642d9/loadtest/results/matched-2026-12-08/README.md']],
  },
  {
    project: 'shunyalink', metric: 'Harmful links flagged', unit: '%', direction: 'Higher means more harmful links caught',
    rows: [{ name: 'With AI (switched off)', amount: 39.3 }, { name: 'Rules and Safe Browsing', amount: 24.9 }],
    context: '349 harmful links in a held-out set. AI also raised false alarms from 0 to 4 of 364 ordinary links. That exceeded the limit I set before the test, so LinkGuard runs without it.',
    sources: [['LinkGuard evaluation', 'blob/3c25617566a8df1ea423b35d889e84400f3642d9/docs/linkguard/evaluation.md']],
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
    headline: 'Ranking providers across a million generated bookings',
    rows: [{ name: 'Live ranking', amount: 2334 }, { name: 'Stored leaderboard', amount: 8 }],
    context: 'Same rows on 1,000,010 generated bookings. Median of three PostgreSQL executions after one warm-up. Excludes leaderboard refresh and page load time.',
    sources: sevakQueries,
  },
  {
    project: 'sevak', metric: 'Database time for page 5,000 of bookings', unit: 'ms', paired: true,
    rows: [{ name: 'Before the index', amount: 514 }, { name: 'Keyset index', amount: 2.4 }],
    context: 'The admin list on 1,000,010 generated bookings, sorted by start time. The query continues from the last row of the previous page. Median of three PostgreSQL executions after one warm-up.',
    sources: sevakQueries,
  },
  {
    project: 'file-transfer', metric: 'Data received under faults', unit: 'MiB', paired: true,
    headline: 'Data needed to finish a 24 MiB download that keeps dropping',
    rows: [{ name: 'Restart', amount: 498.4 }, { name: 'Resume', amount: 24.4 }],
    context: 'Mean of ten loopback runs per method with a 24.2 MiB payload. Each 16 KiB chunk had a 0.2% chance of disconnecting. Resume cut total bytes received, including overhead, by 95.1%.',
    sources: [['Raw runs (E3)', 'blob/a18282b9f44639bffef057aec7443a0c3b1213e8/docs/results/bench_runs.csv']],
  },
  {
    project: 'programming-club', metric: 'Time to store 1,500 accepted submissions', unit: 's',
    rows: [{ name: 'Per-solve writes', amount: 5.3 }, { name: 'Batched writes', amount: 0.39 }],
    context: 'Median of five runs with the problem catalog loaded and a simulated Codeforces API. The measurement excludes network time.',
    sources: [['First sync benchmark', 'blob/97ec3af81c402086bbe72fdbf1c49c2edf0c5d8a/README.md#first-sync-benchmark']],
  },
  {
    project: 'sanjeevani', metric: 'Bad repairs merged automatically', unit: 'of 43', paired: true,
    headline: 'Scripted bad repairs that still got merged',
    rows: [{ name: 'Sandbox pass only', amount: 43 }, { name: 'With the cause check', amount: 6 }],
    context: 'Scripted repairs that turn a failing build green without a proper fix. The full set has 70 synthetic cases. Of 17 good repairs, 16 still merge.',
    sources: [['Cause check results', 'blob/a4253d2a42e8b6a01a22eef3a1211c9834d3956e/docs/cause-check.md#what-it-changes']],
  },
]

function Bars({ rows, unit, paired, highlight }: {
  rows: Measurement['rows']; unit: string; paired?: boolean; highlight: number
}) {
  const maximum = unit === '%' ? 100 : Math.max(...rows.map(row => row.amount))
  const suffix = unit === '%' ? '%' : '\u00a0' + unit
  return rows.map(({ name, amount }, i) => (
    <div key={name} className={paired ? 'paired' : i === highlight ? 'highlight' : ''}>
      <div>{name}<strong>{amount.toLocaleString('en-US')}{suffix}</strong></div>
      {!paired && <div className="track"><span style={{ clipPath: 'inset(0 ' + (1 - amount / maximum) * 100 + '% 0 0)' }} /></div>}
    </div>
  ))
}

export function Results() {
  return (
    <>
      <ul className="headline-results">
        {measurements.filter(item => item.headline).map(item => {
          const project = projects.find(p => p.slug === item.project)!
          return (
            <li key={item.metric}>
              <div>
                <h3>{item.headline}</h3>
                <p>{item.direction ?? 'Lower is better'}</p>
                <a className="text-link" href={projectUrl(project)} aria-haspopup={project.cover ? undefined : 'dialog'}>
                  {project.title} <Icon name="arrow" />
                </a>
              </div>
              <div className="bar-chart"><Bars rows={item.rows} unit={item.unit} highlight={1} /></div>
            </li>
          )
        })}
      </ul>
      <details className="all-results">
        <summary>See all {measurements.length} results and how I measured them</summary>
        <Benchmarks />
      </details>
    </>
  )
}

export function Benchmarks({ slug }: { slug?: string }) {
  const [index, setIndex] = useState(2)
  const [selected, setSelected] = useState(0)
  const cases = slug ? measurements.filter(item => item.project === slug) : measurements
  const result = cases[selected]
  if (!result) return null
  const project = projects.find(p => p.slug === result.project)!
  const byCore = !result.rows.length
  const rows = byCore
    ? throughput.flatMap(row => {
        const rate = row.rates[index]
        return rate === null ? [] : [{ name: row.name, amount: rate * 1000 }]
      })
    : result.rows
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
          {byCore && (
            <div className="switches" role="group" aria-label="CPU cores">
              {cores.map((core, i) => <button key={core} aria-pressed={index === i}
                onClick={() => setIndex(i)}>{core} {core === 1 ? 'core' : 'cores'}</button>)}
            </div>
          )}
          <div className="links">
            {result.sources.map(([label, path]) => (
              <a key={path} href={'https://github.com/' + project.repo + '/' + path}>{label} <Icon name="arrow" /></a>
            ))}
          </div>
        </div>
        <div className="bar-chart" aria-live="polite" aria-atomic="true">
          <span className="direction">
            {result.direction ?? 'Lower is better'}
          </span>
          <Bars rows={rows} unit={result.unit} paired={result.paired} highlight={byCore ? 0 : 1} />
        </div>
      </div>
    </div>
  )
}
