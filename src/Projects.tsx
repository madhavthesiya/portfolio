import { useEffect, useState } from 'react'
import { Folder, Icon } from './Icons'
import { projects } from './content'
import { projectUrl } from './routes'
import { Benchmarks } from './Benchmarks'
import { useNearViewport } from './useNearViewport'
import ProjectDialog from './ProjectDialog'

const categories = ['All', 'Systems', 'Backend', 'Databases', 'Applied AI', 'Developer tools']
const research = projects.find(project => project.placement === 'research')!

function Cover({ src, list }: { src: string; list: boolean }) {
  const { ref, ready } = useNearViewport<HTMLDivElement>(450)
  return (
    <div className="cover" ref={ref}>
      {ready && <img src={src} width="884" height="440" alt="" decoding="async"
        srcSet={import.meta.env.PROD && list ? `${src.replace('/art/', '/thumbs/')} 221w, ${src} 884w` : undefined}
        sizes="(max-width: 760px) 27vw, 20vw" />}
    </div>
  )
}

export function Projects({ night }: { night: boolean }) {
  const [url, setUrl] = useState(() => new URL(location.href))
  const view = url.searchParams.get('view') === 'list' ? 'list' : 'grid'
  const category = categories.find(key => key === url.searchParams.get('category')) ?? 'All'
  // Adamant is now published as Sanjeevani. Keep its old links working.
  const hash = url.hash.replace('#project/adamant', '#project/sanjeevani')
  const current = projects.find(project => hash === '#project/' + project.slug)
  const filtered = projects.filter(project => category === 'All'
    ? project.placement !== 'research'
    : project.categories.includes(category))

  // Preserve old bookmarks when a dialog becomes a dedicated page.
  useEffect(() => {
    if (current?.cover) location.replace(projectUrl(current))
  }, [current])

  useEffect(() => {
    const sync = () => setUrl(new URL(location.href))
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  function openDialog(event: React.MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    history.pushState({ fromPortfolio: true }, '', event.currentTarget.hash)
    setUrl(new URL(location.href))
  }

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
            <article className={project.placement === 'featured' ? 'project' : 'project compact'} key={project.slug}>
              {project.placement === 'featured' && (
                <Cover src={project.cover[night ? 'night' : 'day']} list={view === 'list'} />
              )}
              <div className="project-text">
                <h3>
                  <a className="project-link" href={projectUrl(project)} aria-haspopup={project.cover ? undefined : 'dialog'}
                    onClick={project.cover ? undefined : openDialog}>{project.title} <Icon name="arrow" /></a>
                </h3>
                <div>
                  <p>{project.placement === 'research' ? 'Current research in evidence retrieval' : project.summary}</p>
                  {project.video && <a className="text-link demo-link" href={project.video.url}>
                    Watch demo<span className="sr-only"> of {project.title}</span> <Icon name="arrow" />
                  </a>}
                </div>
              </div>
            </article>
          ))}
        </div>
        {current && !current.cover && <ProjectDialog key={current.slug} project={current} />}
      </section>
      <section className="wrap section-block" id="benchmarks">
        <h2>Measured results</h2>
        <Benchmarks />
      </section>
      <section className="wrap bio-section" id="building">
        <h2>Currently building</h2>
        <div>
          <h3>{research.title}</h3>
          <p>{research.summary}</p>
          <div className="links">
            <a href={projectUrl(research)} aria-haspopup="dialog" onClick={openDialog}>Research details <Icon name="arrow" /></a>
            <a href={'https://github.com/' + research.repo}>Follow on GitHub <Icon name="arrow" /></a>
          </div>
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
  'Infrastructure': ['Docker', 'Render', 'Azure', 'DigitalOcean', 'Nginx', 'GitHub Actions'],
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
