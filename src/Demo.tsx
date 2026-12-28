import { useState } from 'react'
import { PlayMark } from './Icons'
import type { Project } from './content'

type Poster = { src: string; width: number; height: number; priority?: boolean }

// The player is larger than the poster, so bring all of it into view.
function reveal(frame: HTMLIFrameElement | null) {
  frame?.focus({ preventScroll: true })
  frame?.scrollIntoView({ block: 'center' })
}

// YouTube loads only after the visitor presses play.
export function Demo({ project, poster }: { project: Project; poster: Poster }) {
  const [playing, setPlaying] = useState(false)
  if (!project.video) return null
  const { url, length } = project.video
  if (playing) {
    return <iframe className="demo-player" title={project.title + ' demo'} ref={reveal}
      src={'https://www.youtube-nocookie.com/embed/' + url.slice(-11) + '?autoplay=1&rel=0'}
      allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen
      referrerPolicy="strict-origin-when-cross-origin" />
  }
  return (
    <button className="demo-poster" onClick={() => setPlaying(true)}>
      <img src={poster.src} width={poster.width} height={poster.height} alt="" fetchPriority={poster.priority ? 'high' : undefined} />
      <span><PlayMark />Play the {length} demo</span>
    </button>
  )
}
