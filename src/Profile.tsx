import { useEffect, useState } from 'react'
import { profile } from './content'
import { Icon, Trophy } from './Icons'
import activity from './activity.json'

const [portrait] = Object.values(import.meta.glob<string>('./portrait.{jpg,jpeg,png,webp,avif}', {
  eager: true, import: 'default',
}))

// Add photos to src/gallery. Use a descriptive filename for the photo caption.
const photos = import.meta.glob<string>('./gallery/*.{jpg,jpeg,png,webp,avif}', {
  eager: true, import: 'default',
})

const solved = Object.values(activity.practice.values).reduce((sum, row) => sum + row.solved, 0)

export function Highlights() {
  const cf = Math.max(...activity.codeforces.values.map(r => r.rating))
  const lc = Math.max(...activity.leetcode.values.map(r => r.rating))
  return (
    <div className="wrap highlights">
      <a href="#practice">
        <svg viewBox="0 0 24 24" aria-hidden="true" shapeRendering="crispEdges">
          <path fill="#132340" d="M2 3h20v1h1v16h-1v1H2v-1H1V4h1z" />
          <path fill="#78b6ff" d="M3 5h18v14H3z"/>
          <path fill="#e4f5ff" d="M3 8h18v10H3z"/>
          <path fill="#1546a3" d="M7 10h2v2H7v2h2v2H7v-1H5v-4h2zm8 0h2v1h2v4h-2v1h-2v-2h2v-2h-2zm-3-1h2v3h-1v3h-1v2h-2v-4h1v-2h1z"/>
        </svg>
        <span><strong>{solved.toLocaleString('en-US')}</strong>Problems solved</span>
      </a>
      <a href="#codeforces">
        <svg viewBox="0 0 24 24" aria-hidden="true" shapeRendering="crispEdges">
          <path fill="#182741" d="M0 10h7v11H0zm8-7h8v18H8zm9 4h7v14h-7z" />
          <path fill="#ffc848" d="M1 11h5v9H1z"/><path fill="#419cff" d="M9 4h6v16H9z"/><path fill="#ff656b" d="M18 8h5v12h-5z"/>
        </svg>
        <span><strong>{cf}</strong>Codeforces peak</span>
      </a>
      <a href="#leetcode">
        <svg viewBox="0 0 24 24" aria-hidden="true" shapeRendering="crispEdges">
          <path fill="#2e2c34" d="M10 1h4v4h4v4h4v5h-3v4h-4v4H9v-4H5v-4H2V9h4V5h4z"/>
          <path fill="#ffbd21" d="M11 3h2v4h4v3h3v3h-3v3h-4v4h-2v-4H7v-3H4v-3h3V7h4z"/>
          <path fill="white" d="M10 8h3v2h-3v3H8v-3h2z"/>
        </svg>
        <span><strong>{lc}</strong>LeetCode peak</span>
      </a>
      <a href="#contest-results"><Trophy /><span><strong>#562</strong>ICPC India prelims</span></a>
    </div>
  )
}

export function About() {
  return (
    <section id="about" className="wrap bio-section">
      {portrait ? (
        <div className="portrait">
          <img src={portrait} alt={profile.name} width="1200" height="1600" loading="lazy" decoding="async" />
        </div>
      ) : (
        <div className="portrait initials" aria-hidden="true">MT</div>
      )}
      <div className="bio-copy">
        <h2>About me</h2>
        <p>{profile.bio}</p>
        <p>Between programming contests, I build systems and test where they slow down. Recently I traced a two-second query to how we ranked service providers and looked into why two load testers disagreed.</p>
      </div>
      <div className="exploring">
        <h3>Currently exploring</h3>
        <p>Low-latency order matching, database internals and how to evaluate the sources behind AI answers.</p>
        <a className="text-link" href="#building">See my current work <Icon name="down" /></a>
      </div>
    </section>
  )
}

type Organization = { name: string; logo: string; detail: string; secondary: string }

function OrganizationHeading({ name, logo, detail, secondary }: Organization) {
  return (
    <div className="organization-heading">
      <img src={logo} width="88" height="88" loading="lazy" alt="" />
      <div>
        <h3>{name}</h3>
        <strong>{detail} <span>{secondary}</span></strong>
      </div>
    </div>
  )
}

export function Background() {
  return (
    <>
      <section id="leadership" className="wrap bio-section">
        <h2>Leadership &amp; contributions</h2>
        <div className="clubs">
          {profile.clubs.map(club => (
            <section key={club.name}>
              <OrganizationHeading name={club.name} logo={club.logo} detail={club.role} secondary={club.dates} />
              <p>{club.text}</p>
            </section>
          ))}
        </div>
      </section>
      <section id="education" className="wrap bio-section">
        <h2>Education</h2>
        <div className="education-history">
          <section>
            <OrganizationHeading name="Dhirubhai Ambani University" logo="/icons/dau.jpg"
              detail="2024–2028" secondary="Gandhinagar, Gujarat" />
            <p>B.Tech in Information and Communication Technology at DAU (formerly DA-IICT). CGPA 8.16/10.</p>
            <p>Coursework includes data structures and algorithms, databases, computer networks and operating systems.</p>
          </section>
          <section>
            <h3>Advait Vidhyaniketan</h3>
            <strong>2022–2024 · Bharuch, Gujarat</strong>
            <p>Class XII, GHSEB · <b>85.38%</b></p>
            <details className="exam-results">
              <summary>JEE results · 2024</summary>
              <p>JEE Main · 99.07 percentile · All India rank 14,887</p>
              <p>JEE Advanced · All India rank 18,157</p>
            </details>
          </section>
          <section>
            <h3>Sanskardeep Vidhyalaya</h3>
            <strong>2011–2022 · Ankleshwar, Gujarat</strong>
            <p>Pre-primary, primary and secondary education</p>
            <p>Class X, GSEB · <b>97.83%</b> <b>(99.99 percentile)</b></p>
          </section>
        </div>
      </section>
    </>
  )
}

export function Gallery() {
  if (!Object.keys(photos).length) return null
  return (
    <section className="wrap section-block" id="gallery">
      <h2>Beyond the keyboard</h2>
      <div className="photos">
        {Object.entries(photos).map(([file, src]) => {
          const caption = file.split('/').pop()!.split('.')[0].replace(/[-_]/g, ' ')
          return <figure key={file}><img width="600" height="450" loading="lazy" alt={caption} src={src} /></figure>
        })}
      </div>
    </section>
  )
}

export function Contact({ night }: { night: boolean }) {
  const [message, setMessage] = useState('')
  const address = profile.email
  useEffect(() => {
    if (!message) return
    const timer = window.setTimeout(() => setMessage(''), 4000)
    return () => clearTimeout(timer)
  }, [message])
  async function copy() {
    try {
      await navigator.clipboard.writeText(address)
      setMessage('Copied')
    } catch {
      setMessage('Select the email to copy it manually.')
    }
  }
  return (
    <>
      <section id="contact">
        <img className="cabin" key={night ? 'night' : 'day'}
          src={night ? '/art/evening.webp' : '/art/daylight.webp'}
          width="1920" height="640" alt="" loading="lazy" />
        <div className="wrap">
          <h2>Let’s build together.</h2>
          <p>I’m looking for Summer 2027 internships in backend engineering, low-latency systems and applied AI.</p>
          <div className="email">
            <a href={'mailto:' + address}>{address}</a>
            <button onClick={copy} aria-label="Copy email address" title="Copy email"><Icon name="copy" /></button>
            <span role="status">{message}</span>
          </div>
          <div className="links">
            {profile.links.map(link =>
              <a key={link.href} href={link.href}>{link.label}<Icon name="arrow" /></a>)}
            <a href={profile.download}>Download résumé <Icon name="down" /></a>
          </div>
        </div>
      </section>
      <footer className="wrap">
        <span>{profile.name}</span>
        <a href="#top">Back to top <Icon name="up" /></a>
      </footer>
    </>
  )
}
