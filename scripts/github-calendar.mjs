export function parseCalendar(html) {
  // GitHub renders one weekday per row. Join each cell to its tooltip before sorting.
  const counts = new Map()
  for (const [, id, count] of html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>\s*(No|[\d,]+)\s+contributions?\s+on\b/gi)) {
    counts.set(id, count.toLowerCase() === 'no' ? 0 : Number(count.replaceAll(',', '')))
  }
  const days = []
  for (const [cell] of html.matchAll(/<td\b[^>]*\bdata-date="[^"]+"[^>]*>/g)) {
    const date = cell.match(/\bdata-date="([\d-]+)"/)?.[1]
    const level = cell.match(/\bdata-level="([0-4])"/)?.[1]
    const count = counts.get(cell.match(/\bid="([^"]+)"/)?.[1])
    if (!date || !level || !Number.isSafeInteger(count) || (count === 0) !== (level === '0')) {
      throw new Error('Invalid GitHub contribution day')
    }
    days.push({ date, level, count })
  }
  days.sort((a, b) => a.date.localeCompare(b.date))
  const total = Number(html.match(/([\d,]+)\s+contributions?\s+in the last year/)?.[1].replaceAll(',', ''))
  if (days.length < 350 || days.some((d, i) => Date.parse(d.date) !== Date.parse(days[0].date) + i * 86400000)
      || days.reduce((sum, d) => sum + d.count, 0) !== total) {
    throw new Error('Incomplete GitHub contribution calendar')
  }
  return { start: days[0].date, levels: days.map(d => d.level).join(''), total, counts: days.map(d => d.count) }
}
