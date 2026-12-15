import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/dm-sans'
import './styles.css'
import './profile.css'
import { Icon } from './Icons'
import { profile } from './content'
import { Projects, Skills, StudyPage, study } from './Projects'
import { About, Background, Contact, Gallery, Highlights } from './Profile'

import { Programming } from './Programming'
import { QuickJump } from './QuickJump'
import { GitHub } from './GitHub'

const navigation = [
  ['home', 'Home'], ['about', 'About'], ['projects', 'Projects'],
  ['programming', 'Programming'], ['skills', 'Skills'], ['contact', 'Contact'],
]

function Hero({ night, changeTheme }: { night: boolean; changeTheme: () => void }) {
  const [active, setActive] = useState('home')
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    if (study) { setActive('projects'); return }
    const sections = navigation.map(([id]) => document.getElementById(id)).filter(el => el !== null)
    function trackSection() {
      const atBottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2
      const visible = sections.filter(el => el.getBoundingClientRect().top <= 140)
      setActive(atBottom ? 'contact' : visible.at(-1)?.id ?? 'home')
      setScrolled(scrollY > 35)
    }
    trackSection()
    window.addEventListener('scroll', trackSection, {passive: true})
    return () => window.removeEventListener('scroll', trackSection)
  }, [])
  const [open, setOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const scene = night ? 'night' : 'day'

  return (
    <>
      <header className={scrolled ? "scrolled" : ""} onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }} onKeyDown={event => {
        if (event.key === 'Escape' && open) {
          setOpen(false)
          menuButton.current?.focus()
        }
      }}>
        <div className="wrap bar">
        <a href="/#home" className="brand" onClick={() => setOpen(false)}>
          <img src="/terminal.svg" width="40" height="36" alt="" />
          {profile.name}
        </a>
        <button ref={menuButton} className="menu-toggle" aria-label="Menu" aria-expanded={open}
          aria-controls="nav" onClick={() => setOpen(!open)}>
          <Icon name={open ? 'close' : 'menu'} />
        </button>
        <nav aria-label="Primary" id="nav" className={open ? 'open' : ''}>
          {navigation.map(([id, label]) => (
            <a aria-current={active === id ? "location" : undefined} key={id} href={(study ? '/#' : '#') + id} onClick={() => setOpen(false)}>{label}</a>
          ))}
        </nav>
        <QuickJump />
        <button className="theme" aria-label="Night mode" aria-pressed={night}
          title={night ? 'Switch to day' : 'Switch to night'} onClick={changeTheme}>
          <Icon name={night ? 'sun' : 'moon'} />
        </button>
        </div>
      </header>
    {!study && <div id="home" className="hero">
      <img className="landscape" width="1942" height="809" alt="" fetchPriority="high"
        src={`/art/${scene}.webp`}
        srcSet={`/art/${scene}-small.webp 1080w, /art/${scene}.webp 1942w`}
        sizes="(max-width: 760px) 860px, 100vw" />
      <div className="intro wrap">
        <a href="#contact" className="availability">Open to Summer 2027 internships</a>
        <h1>Hi, I’m Madhav<span className="cursor" aria-hidden="true" /></h1>
        <p>{profile.intro}</p>
        <div className="actions">
          <a className="primary" href="#projects">View projects <Icon name="down" /></a>
          <a className="secondary" href={profile.resume}>Résumé <Icon name="arrow" /></a>
          {profile.links.map(link => <a className="social" key={link.href} href={link.href}>
            <img width="23" height="23" src={'/icons/' + link.label.toLowerCase() + '.svg'} alt={link.label} />
          </a>)}
        </div>
      </div>
    </div>}
    </>
  )
}

function App() {
  const [night, setNight] = useState(document.documentElement.dataset.theme === 'night')

  function changeTheme() {
    const theme = night ? 'day' : 'night'
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', night ? '#e2f5ff' : '#121212')
    setNight(!night)
    try {
      localStorage.setItem('portfolio:theme', theme)
    } catch {
      // The toggle still works for this visit when storage is disabled.
    }
  }

  useLayoutEffect(() => {
    const id = location.hash.slice(1)
    if (id === 'playground') document.getElementById(id)?.setAttribute('open', '')
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })
  }, [])

  return (
    <>
      <a href="#main" className="skip">Skip to main content</a>
      <Hero night={night} changeTheme={changeTheme} />
      {study ? <StudyPage project={study} night={night} /> : <main id="main">
        <Highlights />
        <About />
        <Projects night={night} />
        <Programming />
        <Skills />
        <GitHub />
        <Background />
        <Gallery />
      </main>}
      <Contact night={night} />
    </>
  )
}

if (study) document.body.classList.add('case-page')
createRoot(document.getElementById('root')!).render(<App />)
