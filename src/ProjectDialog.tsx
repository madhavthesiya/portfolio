import { lazy, Suspense, useLayoutEffect, useRef } from 'react'
import { Benchmarks } from './Benchmarks'
import type { Project } from './content'
import { Icon } from './Icons'

// Open the native dialog immediately, even on a slow connection.
const DialogDetails = lazy(() => import('./ProjectDetails').catch(() => ({
  default: () => <p role="alert">Details could not load. <button onClick={() => location.reload()}>Try again</button></p>,
})))

export default function ProjectDialog({ project }: { project: Project }) {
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
        <p>{project.intro}</p>
        <Suspense fallback={<p role="status">Loading details…</p>}>
          <DialogDetails project={project} />
          <Benchmarks slug={project.slug} />
        </Suspense>
      </article>
    </dialog>
  )
}
