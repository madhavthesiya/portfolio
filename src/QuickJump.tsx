import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icons'
import { projects, profile } from './content'
import { platforms } from './platforms'
import { projectUrl, study } from './routes'

const sections = [
  ['home','Home'], ['about','About'], ['projects','Selected projects'], ['benchmarks','Measured results · Benchmarks'],
  ['building','Currently building'], ['programming','Competitive programming'], ['playground','Binary search'],
  ['practice','Problem-solving activity'],
  ['contest-results','Contest results · ICPC'], ['skills','Technical skills'], ['github','GitHub activity'],
  ['leadership','Leadership'], ['education','Education'], ['contact','Contact'],
]
const items = [
  ...sections.map(([id, label]) => ({ label, href: (study ? '/#' : '#') + id, tags: id === 'practice' ? 'heatmap streak tuf submissions' : '' })),
  ...platforms.map(item => ({ label: item.name + ' ratings', href: (study ? '/#' : '#') + item.key, tags: 'contest history' })),
  ...projects.map(project => ({ label: project.title, href: projectUrl(project), tags: project.tools.join(' ') })),
  { label: 'Résumé', href: profile.resume, tags: 'resume cv' },
  { label: 'Download résumé', href: profile.download, tags: 'download resume pdf cv' },
]

export function QuickJump() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const term = query.trim().toLowerCase()
  const matches = open ? items.filter(item => (item.label + ' ' + item.tags).toLowerCase().includes(term)) : []

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && !document.querySelector('dialog[open]')) {
        event.preventDefault()
        setOpen(true)
        dialog.current?.showModal()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <>
      <button className="jump" aria-label="Search portfolio" aria-haspopup="dialog" title="Search (Ctrl or ⌘ + K)"
        aria-keyshortcuts="Control+k Meta+k" onClick={() => { setOpen(true); dialog.current?.showModal() }}>
        <Icon name="search" />
      </button>
      <dialog ref={dialog} className="finder" aria-label="Search portfolio" onClose={() => { setOpen(false); setQuery('') }}
        onClick={e => { if (e.target === e.currentTarget) dialog.current?.close() }}
        onKeyDown={e => {
          const targets = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('input, a'))
          const index = targets.indexOf(e.target as HTMLElement)
          if (index === 0 && e.key === 'Enter' && !e.nativeEvent.isComposing) targets[1]?.click()
          if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
          e.preventDefault()
          const next = index + (e.key === 'ArrowDown' ? 1 : -1)
          targets[(next + targets.length) % targets.length].focus()
        }}>
        <div className="dialog-header">
          <input autoComplete="off" name="search" aria-label="Search sections, projects or tools" placeholder="Search portfolio…"
            value={query} onChange={e => setQuery(e.target.value)} />
          <button aria-label="Close search" onClick={() => dialog.current?.close()}><Icon name="close" /></button>
        </div>
        <div className="results">
          {matches.map(item => <a href={item.href} key={item.label} onClick={() => {
            dialog.current?.close()
            if (item.href === '#playground') document.getElementById('playground')?.setAttribute('open', '')
          }}>{item.label} <Icon name="arrow" /></a>)}
          {open && !matches.length && <p role="status">No matches. Try a project name or language.</p>}
        </div>
      </dialog>
    </>
  )
}
