import { useEffect } from 'react'
import { Benchmarks } from './Benchmarks'
import { Icon } from './Icons'
import { Details, ProjectLinks } from './ProjectDetails'
import { projectUrl, studies, study } from './routes'

export default function StudyPage({ night }: { night: boolean }) {
  const project = study!
  const next = studies[(studies.indexOf(project) + 1) % studies.length]
  useEffect(() => {
    document.title = project.title + ' - Madhav Thesiya'
    document.querySelector('meta[name="description"]')?.setAttribute('content', project.description)
  }, [project])
  return (
    <main id="main" className="study wrap">
      <a className="text-link" href="/#projects">← All projects</a>
      <div className="study-top">
        <div>
          <h1>{project.title}</h1>
          <p>{project.intro}</p>
          <ProjectLinks project={project} />
        </div>
        <img src={project.cover[night ? 'night' : 'day']} width="884" height="440" fetchPriority="high" alt="" />
      </div>
      <section aria-label="Implementation">
        <h2>Engineering decisions</h2>
        <Details project={project} />
      </section>
      <section aria-label="Measurements">
        <h2>Measured results</h2>
        <Benchmarks slug={project.slug} />
      </section>
      <a className="next-study" href={projectUrl(next)}>
        <span>Next project</span><strong>{next.title}</strong><Icon name="arrow" />
      </a>
    </main>
  )
}
