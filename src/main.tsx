import { useEffect, useLayoutEffect, useRef, useState, type ComponentType } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/dm-sans'
import './styles.css'
import './profile.css'
import './projects.css'
import './practice.css'
import './activity.css'
import { Icon } from './Icons'
import { profile } from './content'
import { study } from './routes'
import { Contact } from './Contact'
import { QuickJump } from './QuickJump'

const navigation = [
  ['home', 'Home'], ['about', 'About'], ['projects', 'Projects'],
  ['programming', 'Programming'], ['skills', 'Skills'], ['contact', 'Contact'],
]

function Hero({ night, changeTheme }: { night: boolean; changeTheme: () => void }) {
  const [active, setActive] = useState(study ? 'projects' : 'home')
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    if (study) return
    const sections = navigation.map(([id]) => document.getElementById(id)).filter(el => el !== null).reverse()
    function trackSection() {
      const atBottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2
      const visible = sections.find(el => el.getBoundingClientRect().top <= 164)
      setActive(atBottom ? 'contact' : visible?.id ?? 'home')
      setScrolled(scrollY > 35)
    }
    if (location.hash || scrollY > 0) trackSection()
    window.addEventListener('scroll', trackSection, {passive: true})
    window.addEventListener('resize', trackSection)
    return () => {
      window.removeEventListener('scroll', trackSection)
      window.removeEventListener('resize', trackSection)
    }
  }, [])
  const [open, setOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const header = useRef<HTMLElement>(null)
  useEffect(() => {
    if (!open) return
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setOpen(false)
    }
    const close = () => setOpen(false)
    const desktop = matchMedia('(min-width: 961px)')
    desktop.addEventListener('change', close)
    document.addEventListener('pointerdown', outside)
    return () => {
      desktop.removeEventListener('change', close)
      document.removeEventListener('pointerdown', outside)
    }
  }, [open])
  const scene = night ? 'night' : 'day'

  return (
    <>
      <header ref={header} className={scrolled ? "scrolled" : ""} onFocus={event => {
        if (event.target.closest('.finder, .jump')) setOpen(false)
      }} onBlur={event => {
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
          title={night ? 'Switch to day' : 'Switch to night'} onClick={() => { setOpen(false); changeTheme() }}>
          <Icon name={night ? 'sun' : 'moon'} />
        </button>
        </div>
      </header>
    {!study && <section id="home" className="hero" aria-label="Introduction">
      {night && (
        <svg width="0" height="0" aria-hidden="true" className="moonlight">
          <defs>
            {/* Lift green foliage and warm lights without amplifying blue in the shadows. */}
            <filter id="moonlight" colorInterpolationFilters="sRGB" x="0%" y="0%" width="100%" height="100%">
              <feColorMatrix values="
                1.34 -.06  .19  0 0
                -.18 1.62 -.04  0 0
                -.45 -.13 1.30  0 0
                   0    0    0  1 0" />
            </filter>
          </defs>
        </svg>
      )}
      <picture>
        <source media="(max-width: 760px)" srcSet={`/art/${scene}-small.webp`} />
        <img className="landscape" width="1942" height="809" alt="" fetchPriority="high"
          src={`/art/${scene}.webp`} />
      </picture>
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
    </section>}
    </>
  )
}

function App({ Page }: { Page: ComponentType<{ night: boolean }> }) {
  const [night, setNight] = useState(document.documentElement.dataset.theme === 'night')

  function changeTheme() {
    const theme = night ? 'day' : 'night'
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', night ? '#e2f5ff' : '#15131d')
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
      <Page night={night} />
      <Contact night={night} />
    </>
  )
}

if (study) document.body.classList.add('case-page')
const root = createRoot(document.getElementById('root')!)
const page = study ? import('./StudyPage') : import('./Home')
page.then(({ default: Page }) => root.render(<App Page={Page} />), () => {
  root.render(<p className="wrap" role="alert">Page could not load. <button onClick={() => location.reload()}>Try again</button></p>)
})
