import { Icon } from './Icons'
import type { Project } from './content'
import { Demo } from './Demo'
import { ProjectEvidence, ProjectScreenshot } from './ProjectEvidence'

export default function DialogDetails({ project }: { project: Project }) {
  return (
    <>
      <ProjectLinks project={project} />
      <Demo project={project} poster={{ src: '/art/demo-' + project.slug + '.webp', width: 1104, height: 621 }} />
      <Details project={project} />
      <section>
        <h3>Core tools</h3>
        <p>{project.tools.slice(0, 5).join(' · ')}</p>
      </section>
    </>
  )
}

export function ProjectLinks({ project }: { project: Project }) {
  return (
    <>
      <div className="links">
        <a href={'https://github.com/' + project.repo}>View on GitHub <Icon name="arrow" /></a>
        {project.demo && <a href={project.demo.url}>{project.demo.label} <Icon name="arrow" /></a>}
        {project.video && <a href={project.video.url}>Watch on YouTube <Icon name="arrow" /></a>}
      </div>
      {project.slug === 'aura' && <small>Choose “Continue as Guest” on the sign-in screen.</small>}
    </>
  )
}

export function Details({ project }: { project: Project }) {
  return (
    <>
      <ProjectEvidence slug={project.slug} />
      {project.sections.map(section => (
        <section key={section.title}>
          <h3>{section.title}</h3>
          <div>
            <p>{section.text}</p>
            {section.audit && (
              <details className="audit">
                <summary>{section.audit.title}</summary>
                <p>{section.audit.text}</p>
                <a className="text-link" href={section.audit.href}>Read the audit <Icon name="arrow" /></a>
              </details>
            )}
            {section.link && [section.link].flat().map(link => (
              <a className="text-link" key={link.href} href={link.href}>{link.label} <Icon name="arrow" /></a>
            ))}
          </div>
        </section>
      ))}
      <ProjectScreenshot slug={project.slug} />
    </>
  )
}
