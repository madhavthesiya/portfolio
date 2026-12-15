import assert from 'node:assert/strict'
import test from 'node:test'
import { practice } from './practice.mjs'

test('a provider outage preserves its last good counts while other calendars advance', async () => {
  const today = '2026-12-15'
  const saved = { date: '2026-12-12', solved: 2, days: { '2026-12-10': 3 } }
  const previous = {
    date: '2026-12-14',
    values: { leetcode: saved, codeforces: saved, atcoder: saved, tuf: saved, codechef: saved },
  }
  const warnings = []
  const values = await practice({
    today, previous, user: 'test',
    warn: key => warnings.push(key),
    request: async url => {
      if (url.includes('kenkoooo.com')) return { json: async () => [] }
      throw new Error('Offline')
    },
    profile: async () => 'Total Problems Solved: 3 userDailySubmissionsStats = ' +
      '[{"date":"2025-12-15","value":8},{"date":"2026-12-15","value":2}];',
  })
  assert.equal(warnings.length, 4)
  for (const key of ['leetcode', 'codeforces', 'atcoder', 'tuf']) assert.deepEqual(values[key], saved)
  assert.deepEqual(values.codechef, { date: today, solved: 3, days: { [today]: 2 } })
})
