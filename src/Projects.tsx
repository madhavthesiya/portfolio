import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Folder, Icon } from './Icons'
import { projects } from './content'
import type { Project } from './content'
import { Benchmarks } from './Benchmarks'
import './projects.css'

const categories = ['All', 'Systems', 'Backend', 'Databases', 'Applied AI', 'Developer tools']
const studies = projects.filter(project => project.cover)
const studySlug = location.pathname.match(/^\/projects\/([^/]+)\/?$/)?.[1]
  ?? new URLSearchParams(location.search).get('project')
export const study = studies.find(p => p.slug === studySlug)

export function projectUrl(project: Project) {
  return project.cover ? '/projects/' + project.slug + '/' : '/#project/' + project.slug
}

function ProjectLinks({ project }: { project: Project }) {
  if (!project.repo && !project.demo) return null
  return (
    <div className="links">
      {project.repo && <a href={'https://github.com/' + project.repo}>View on GitHub <Icon name="arrow" /></a>}
      {project.demo && <a href={project.demo}>Live demo <Icon name="arrow" /></a>}
    </div>
  )
}

function Details({ project }: { project: Project }) {
  return (
    <>
      <h3>Architecture</h3>
      <ol className="flow">
        {project.flow.map(item => <li key={item}>{item}</li>)}
      </ol>
      {project.sections.map(section => (
        <section key={section.title}>
          <h3>{section.title}</h3>
          <p>{section.text}</p>
        </section>
      ))}
      <section>
        <h3>{project.slug === 'threatlens' ? 'Next step' : project.slug === 'nse' ? 'Where the replay differs' : 'Trade-off'}</h3>
        <p>{project.tradeoff}</p>
      </section>
      <section>
        <h3>Tools and concepts</h3>
        <p>{project.tools.join(' · ')}</p>
      </section>
    </>
  )
}

export function StudyPage({ project, night }: { project: Project; night: boolean }) {
  const next = studies[(studies.indexOf(project) + 1) % studies.length]
  useEffect(() => {
    document.title = project.title + ' — Madhav Thesiya'
    document.querySelector('meta[name="description"]')?.setAttribute('content', project.summary)
  }, [project])
  return (
    <main id="main" className="study wrap">
      <a className="text-link" href="/#projects">← All projects</a>
      <div className="study-top">
        <div>
          <h1>{project.title}</h1>
          <p>{project.summary}</p>
          <ProjectLinks project={project} />
        </div>
        <img src={project.cover?.[night ? 'night' : 'day']} width="884" height="440" fetchPriority="high" alt="" />
      </div>
      <section aria-label="Implementation">
        <h2>Engineering decisions</h2>
        <Details project={project} />
      </section>
      <section aria-label="Measurements">
        <h2>Under the hood</h2>
        <Benchmarks slug={project.slug} />
      </section>
      <a className="next-study" href={projectUrl(next)}>
        <span>Next project</span><strong>{next.title}</strong><Icon name="arrow" />
      </a>
    </main>
  )
}

function ProjectDialog({ project }: { project: Project }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const element = dialog.current!
    const opener = document.activeElement
    if (opener instanceof HTMLAnchorElement && opener.hash === location.hash) {
      history.replaceState({ fromPortfolio: true }, '', location.href)
    }
    element.showModal()
    return () => {
      element.close()
      if (opener instanceof HTMLElement && opener.isConnected && opener !== document.body) opener.focus()
    }
  }, [])

  function close() {
    if (history.state?.fromPortfolio) history.back()
    else location.replace('#projects')
  }

  return (
    <dialog ref={dialog} aria-labelledby="project-name"
      onCancel={event => { event.preventDefault(); close() }}
      onClick={event => { if (event.target === event.currentTarget) close() }}>
      <article>
        <div className="dialog-header">
          <h2 id="project-name">{project.title}</h2>
          <button aria-label="Close project" onClick={close}><Icon name="close" /></button>
        </div>
        <p>{project.summary}</p>
        <ProjectLinks project={project} />
        <Details project={project} />
      </article>
    </dialog>
  )
}

export function Projects({ night }: { night: boolean }) {
  const [url, setUrl] = useState(() => new URL(location.href))
  const view = url.searchParams.get('view') === 'list' ? 'list' : 'grid'
  const category = categories.find(key => key === url.searchParams.get('category')) ?? 'All'
  const current = projects.find(project => url.hash === '#project/' + project.slug)
  const filtered = projects.filter(project => category === 'All' || project.categories.includes(category))

  useEffect(() => {
    const sync = () => setUrl(new URL(location.href))
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  function select(key: string, value: string) {
    const next = new URL(location.href)
    if (value === 'grid' || value === 'All') next.searchParams.delete(key)
    else next.searchParams.set(key, value)
    history.replaceState(null, '', next)
    setUrl(next)
  }

  return (
    <>
      <section id="projects" className="wrap projects" aria-labelledby="projects-heading">
        <div className="section-heading">
          <h2 id="projects-heading"><Folder />Selected projects</h2>
          <div className="views" role="group" aria-label="Project layout">
            {(['grid', 'list'] as const).map(layout => (
              <button key={layout} aria-label={layout === 'grid' ? 'Grid view' : 'List view'}
                aria-pressed={view === layout} onClick={() => select('view', layout)}>
                <Icon name={layout} />
              </button>
            ))}
          </div>
        </div>
        <div className="switches categories" role="group" aria-label="Project category">
          {categories.map(item => <button key={item} aria-pressed={category === item}
            onClick={() => select('category', item)}>{item}</button>)}
        </div>
        <div className={`project-layout ${view}`}>
          {filtered.map(project => (
            <a className={project.cover ? 'project' : 'project compact'} href={projectUrl(project)} key={project.slug}
              aria-haspopup={project.cover ? undefined : 'dialog'} onClick={event => {
                if (project.cover || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                event.preventDefault()
                history.pushState({ fromPortfolio: true }, '', event.currentTarget.hash)
                setUrl(new URL(location.href))
              }}>
              {project.cover && (
                <div className="cover">
                  <img src={project.cover[night ? 'night' : 'day']} width="884" height="440" loading="lazy" alt="" />
                </div>
              )}
              <div className="project-text">
                <h3>{project.title} <Icon name="arrow" /></h3>
                <p>{project.summary}</p>
              </div>
            </a>
          ))}
        </div>
        {current && <ProjectDialog key={current.slug} project={current} />}
      </section>
      <section className="wrap section-block" id="benchmarks">
        <h2>Under the hood</h2>
        <Benchmarks />
      </section>
      <section className="wrap bio-section" id="building">
        <h2>Currently building</h2>
        <div>
          <h3>ThreatLens</h3>
          <p>Can a search system find better evidence by following links between records? My team is comparing graph retrieval with vector search on questions that require several sources.</p>
          <p>I built data import tools and evaluation metrics. Next, we’ll test both approaches on examples we set aside before building the retrieval pipeline.</p>
          <div className="links"><a href="https://github.com/Shane07p/ThreatLens">Follow the project <Icon name="arrow" /></a></div>
        </div>
      </section>
    </>
  )
}

const groups = {
  'Languages': ['C', 'C++', 'Java', 'Python', 'TypeScript', 'JavaScript', 'SQL'],
  'Backend': ['Spring Boot', 'FastAPI', 'Node.js', 'REST APIs'],
  'Data': ['PostgreSQL', 'Redis', 'MySQL', 'JDBC', 'JPA'],
  'Systems': ['Linux', 'POSIX sockets', 'epoll', 'Concurrency', 'TCP/IP', 'CMake'],
  'Applied AI': ['LangGraph', 'RAG', 'BM25', 'Pinecone', 'Qdrant'],
  'Frontend': ['React', 'Next.js', 'Tailwind CSS'],
  'Infrastructure': ['Docker', 'Azure', 'DigitalOcean', 'Nginx', 'GitHub Actions'],
  'Observability': ['Prometheus', 'Grafana', 'k6'],
  'Fundamentals': ['Data structures', 'Object-oriented programming', 'Databases', 'Operating systems', 'Networks'],
}

export function Skills() {
  const [group, setGroup] = useState('All')
  const [skill, setSkill] = useState('PostgreSQL')
  const matches = projects.filter(project => project.tools.includes(skill))
  const related = <div className="matches" aria-live="polite">
    <h3>Projects using {skill}</h3>
    {matches.map(project => <a key={project.slug} href={projectUrl(project)}>
      {project.title}<Icon name="arrow" />
    </a>)}
  </div>
  return (
    <section className="wrap section-block" id="skills">
      <h2>Technical skills</h2>
      <div className="switches categories" role="group" aria-label="Skill category">
        {['All', ...Object.keys(groups)].map(name => (
          <button key={name} aria-pressed={group === name} onClick={() => {
            setGroup(name)
            if (name !== 'All') setSkill(groups[name as keyof typeof groups][0])
          }}>{name}</button>
        ))}
      </div>
      <div className="skills-layout">
        <div className="tools">
          {Object.entries(groups).filter(([name]) => group === 'All' || group === name).map(([name, items]) =>
            <div key={name}>
              <strong>{name}</strong>
              <div>{items.map(item => projects.some(p => p.tools.includes(item))
                ? <button key={item} aria-pressed={item === skill} onClick={() => setSkill(item)}>{item}</button>
                : <span key={item}>{item}</span>)}</div>
              {items.includes(skill) && related}
            </div>
          )}
        </div>
        {related}
      </div>
    </section>
  )
}
