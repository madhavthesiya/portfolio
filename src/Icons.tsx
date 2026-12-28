const shapes = {
  copy: 'M8 8h13v13H8zM16 5V3H3v13h2',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
  moon: 'M20.7 14A9 9 0 0 1 10 3.3 9 9 0 1 0 20.7 14Z',
  sun: 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z',
  down: 'M12 4v16m-7-7 7 7 7-7',
  up: 'M12 20V4m-7 7 7-7 7 7',
  arrow: 'M5 19 19 5M6 5h13v13',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  list: 'M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5',
  close: 'M5 5l14 14M5 19 19 5',
  menu: 'M3 6h18M3 12h18M3 18h18',
}

export function Icon({ name }: { name: keyof typeof shapes }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none"
      stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d={shapes[name]} />
    </svg>
  )
}

export function Folder() {
  return (
    <svg className="pixel-icon" aria-hidden="true" viewBox="0 0 20 18" shapeRendering="crispEdges">
      <path fill="#112446" d="M1 1h7v1h1v1h9v1h1v3h1v4h-1v4h-1v2H1v-1H0V2h1z"/>
      <path fill="#4b8dfd" d="M1 2h6v1h1v1h9v1h1v2H3v4H2v4H1z"/>
      <path fill="#e9fbff" d="M3 5h13v2H3z"/>
      <path fill="#88ccff" d="M4 8h15v3h-1v4h-1v1H2v-4h1V9h1z"/>
      <path fill="#478bff" d="M4 10h14v2h-1v3H3v-3h1z"/>
      <path fill="#2454bb" d="M3 15h14v1H3z"/>
    </svg>
  )
}

export function Chart() {
  return (
    <svg className="pixel-icon" viewBox="0 0 24 24" aria-hidden="true" shapeRendering="crispEdges">
      <path fill="#182741" d="M0 10h7v11H0zm8-7h8v18H8zm9 4h7v14h-7z" />
      <path fill="#ffc848" d="M1 11h5v9H1z"/><path fill="#419cff" d="M9 4h6v16H9z"/><path fill="#ff656b" d="M18 8h5v12h-5z"/>
    </svg>
  )
}

export function PlayMark() {
  return (
    <svg viewBox="0 0 12 14" width="15" height="18" aria-hidden="true" shapeRendering="crispEdges" fill="currentColor">
      <path d="M0 0h2v1h2v1h2v1h2v1h2v1h2v4h-2v1H8v1H6v1H4v1H2v1H0z" />
    </svg>
  )
}

export function Trophy() {
  return (
    <svg className="pixel-icon" aria-hidden="true" viewBox="0 0 20 18" shapeRendering="crispEdges">
      <path fill="#3d291d" d="M4 0h12v2h4v5h-1v2h-2v1h-3v1h-2v3h3v2h1v2H4v-2h1v-2h3v-3H6v-1H3V9H1V7H0V2h4zM2 4v3h2V4zm14 0v3h2V4z" fillRule="evenodd"/>
      <path fill="#ffa506" d="M5 1h10v6h-1v2h-2v1h-1v5h3v1H6v-1h3v-5H8V9H6V7H5z"/>
      <path fill="#ffdf5b" d="M5 1h8v6h-1v2H8V8H6V7H5zM1 3h4v1H1zm14 0h4v1h-4z"/>
      <path fill="white" d="M6 2h2v4H6z"/>
    </svg>
  )
}
