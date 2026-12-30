const screenshots = {
  aura: {
    file: 'aura-scholarships', width: 656, height: 564,
    alt: 'AURA answers “What scholarships are available?” and cites two BS–MS admissions documents and the undergraduate admissions guide.',
    caption: 'A student can trace this scholarship answer back to three admissions documents. Each citation gives the document title and the exact lines AURA used.',
  },
  shunyalink: {
    file: 'shunyalink-dashboard', width: 1360, height: 619,
    alt: 'Link dashboard with one blocked campaign and a selected GitHub link showing three clicks and a check four minutes ago.',
    caption: 'Owners can check a destination, click history and the last safety review before sharing a link again.',
  },
  sevak: {
    file: 'sevak-agent', width: 1280, height: 800,
    phone: { file: 'sevak-agent-phone', width: 448, height: 566 },
    alt: 'Support chat beside a customer’s bookings. Asked in Hinglish to move a fan installation to 3 PM, the agent shows a card with the old and new times, the unchanged price of ₹200 and a “Move booking” button.',
    caption: 'The customer asks in Hinglish to move a booking to 3 PM. The card shows both times, and nothing changes until the button is pressed.',
  },
  'programming-club': {
    file: 'club-practice', width: 1196, height: 492,
    alt: 'Example topic profile with graphs and dynamic programming marked for practice.',
    caption: 'The club’s public example recommends a 1,200-rated dynamic programming problem for an estimated topic level of 1,150.',
  },
}

export function ProjectScreenshot({ slug }: { slug: string }) {
  if (!Object.hasOwn(screenshots, slug)) return null
  const shot = screenshots[slug as keyof typeof screenshots]
  const src = '/art/' + shot.file + '.webp'
  return (
    <figure className="product-shot" id={slug + '-example'}>
      {slug === 'aura' && (
        <figcaption>
          <h3>A cited answer</h3>
          <p>{shot.caption}</p>
          <span>Open the image to read it at full size.</span>
        </figcaption>
      )}
      <a href={src} aria-label={`View full size. ${shot.alt}`}>
        <picture>
          {'phone' in shot && <source media="(max-width: 600px)" srcSet={'/art/' + shot.phone.file + '.webp'} width={shot.phone.width} height={shot.phone.height} />}
          <img src={src} alt={shot.alt} loading="lazy" width={shot.width} height={shot.height} />
        </picture>
      </a>
      {slug !== 'aura' && <figcaption>{shot.caption}</figcaption>}
    </figure>
  )
}

function ResultsTable({ caption, columns, rows }: { caption: string; columns: string[]; rows: string[][] }) {
  return (
    <table className="results-table">
      <caption>{caption}</caption>
      <thead><tr>{columns.map(column => <th scope="col" key={column}>{column}</th>)}</tr></thead>
      <tbody>{rows.map(([label, ...cells]) => (
        <tr key={label}>
          <th scope="row">{label}</th>
          {cells.map((cell, i) => <td key={columns[i + 1]}>{cell}</td>)}
        </tr>
      ))}</tbody>
    </table>
  )
}

// A branch connector spans the three equal-height search rows.
function Branch({ merge = false }: { merge?: boolean }) {
  return (
    <svg aria-hidden="true" className={merge ? 'merge' : undefined} viewBox="0 0 60 180" preserveAspectRatio="none">
      <path d="M0 90H60 M0 30H20Q30 30 30 40V140Q30 150 20 150H0" />
    </svg>
  )
}

function RetrievalDiagram() {
  return (
    <figure className="retrieval">
      <figcaption>How AURA answers a question about campus documents</figcaption>
      <ol>
        <li>
          <strong>Question planner</strong>
          <span>Check safety and select permitted sources</span>
        </li>
        <li className="searches">
          <Branch />
          <ul aria-label="Search methods">
            <li><strong>BM25</strong><span>Keywords</span></li>
            <li><strong>Vector search</strong><span>Meaning</span></li>
            <li><strong>Entity index</strong><span>Names</span></li>
          </ul>
          <Branch merge />
        </li>
        <li>
          <strong>Evidence filter</strong>
          <span>Combine results, rerank passages and check relevance</span>
        </li>
        <li className="outcomes">
          <div><strong>Enough evidence</strong><span>Generate an answer and check citations</span></div>
          <div><strong>Weak evidence</strong><span>Tell the student no reliable answer was found</span></div>
        </li>
      </ol>
    </figure>
  )
}

export function ProjectEvidence({ slug }: { slug: string }) {
  switch (slug) {
    case 'kosh':
      return (
        <figure className="pipeline">
          <figcaption>Three reads on one connection</figcaption>
          {[
            ['Client sends', 'GET a', 'GET b', 'GET c'],
            ['Finish order', 'b · T2', 'a · T1', 'c · T1'],
            ['Client receives', 'a', 'b', 'c'],
          ].map(([label, ...items]) => (
            <div key={label}>
              <strong>{label}</strong>
              {items.map(item => <span key={item} className={item.includes('b') ? 'early' : undefined}>{item}</span>)}
            </div>
          ))}
          <p>Thread 2 finishes the second read first. Its reply waits in slot 2 until thread 1 returns the first result.</p>
        </figure>
      )
    case 'nse':
      return (
        <>
          <ResultsTable caption="How closely did the replay match?"
            columns={['Segment', 'Matched', 'Scope']}
            rows={[
              ['Opening auction', '344/344 prices', 'Official cash opening prices'],
              ['Auction orders', '15,600/15,600', 'Fill quantities, including zero fills'],
              ['Equity trades', '15,091/15,313', 'Continuous trading up to each stock’s first difference'],
              ['Derivatives', '1,384/1,384', 'Trades in sampled contracts'],
            ]} />
          <p className="evidence-note">NSE public sample, 10 April 2024. Pre-open session and the first 12 seconds of trading.</p>
        </>
      )
    case 'shunyalink':
      return (
        <div className="paths">
          <div><strong>Visitor</strong><ol><li>Read cached link</li><li>Check access</li><li>Redirect or warn</li></ol></div>
          <div><strong>Background review</strong><ol><li>Claim due job</li><li>Check destination</li><li>Publish if still current</li></ol></div>
        </div>
      )
    case 'aura':
      return <RetrievalDiagram />
    case 'sevak':
      return (
        <div className="paths">
          <div><strong>Find a provider</strong><ol><li>Read stored rankings</li><li>Show providers</li><li>Check live availability</li></ol></div>
          <div><strong>Confirm a slot</strong><ol><li>Write booking</li><li>Check for overlap</li><li>Book or reject</li></ol></div>
        </div>
      )
    case 'file-transfer':
      return (
        <>
          <ResultsTable caption="Restart → resume, means of 10 runs"
            columns={['Drop risk', 'Time (s)', 'Goodput (Mbit/s)']}
            rows={[
              ['0%', '0.153 → 0.863', '1,404 → 260'],
              ['0.1%', '6.73 → 3.03', '93 → 76'],
              ['0.2%', '52.01 → 3.33', '16 → 98'],
            ]} />
          <ResultsTable caption="The same speedups on two networks"
            columns={['Change', 'Localhost', 'Wi-Fi']}
            rows={[
              ['Thread per client', '3.18×', '1.21×'],
              ['Eight sockets', '1.72×', '5.33×'],
            ]} />
        </>
      )
    case 'sanjeevani':
      return (
        <ResultsTable caption="CI repair decisions"
          columns={['Event', 'Outcome']}
          rows={[
            ['Unchanged commit passes replay', 'Report and stop'],
            ['Patch removes a failing test', 'Reject the candidate'],
            ['Rerun passes without the patch', 'Wait for human review'],
            ['Patch undoes a recent commit', 'Wait for human review'],
            ['Base branch changes after testing', 'Wait for human review'],
          ]} />
      )
    default:
      return null
  }
}
