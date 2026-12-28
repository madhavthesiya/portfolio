import { useEffect, useState } from 'react'
import { profile } from './content'
import { Icon } from './Icons'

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
      <section id="contact" aria-label="Contact">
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
