import assert from 'node:assert/strict'
import test from 'node:test'
import { parseCalendar } from './github-calendar.mjs'

const days = Array.from({ length: 365 }, (_, i) => {
  const date = new Date(Date.UTC(2025, 0, i + 1)).toISOString().slice(0, 10)
  const count = i === 1 ? '1 contribution' : i === 364 ? '1,234 contributions' : 'No contributions'
  return {
    cell: `<td data-date="${date}" id="day-${i}" data-level="${i === 1 ? 1 : i === 364 ? 4 : 0}"></td>`,
    tip: `<tool-tip for="day-${i}">${count} on ${date}</tool-tip>`,
  }
})
const html = '1,235 contributions in the last year' +
  days.map(d => d.cell).reverse().join('') + days.map(d => d.tip).join('')

test('matches GitHub counts by cell ID and stores them in chronological order', () => {
  const calendar = parseCalendar(html)
  assert.equal(calendar.start, '2025-01-01')
  assert.equal(calendar.total, 1235)
  assert.equal(calendar.counts.length, 365)
  assert.deepEqual(calendar.counts.slice(0, 3), [0, 1, 0])
  assert.equal(calendar.counts.at(-1), 1234)
  assert.equal(calendar.levels, '01' + '0'.repeat(362) + '4')
})

test('incomplete or inconsistent data must not replace the saved snapshot', () => {
  assert.throws(() => parseCalendar(html.replace(days[0].tip, '')), /Invalid GitHub/)
  assert.throws(() => parseCalendar(html.replace(days[20].cell, '')), /Incomplete GitHub/)
  assert.throws(() => parseCalendar(html.replace('1,235', '1,236')), /Incomplete GitHub/)
})
