import data from '../src/activity.json' with { type: 'json' }

// Snapshots have UTC day precision. Allow a missed day before failing the run.
const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10)
const { practice, ...sources } = data
for (const [key, value] of Object.entries(practice.values)) {
  sources[key + ' calendar'] = value
}
for (const [key, { date }] of Object.entries(sources)) {
  console.log(key, date)
  if (!date || date < yesterday) {
    console.error('::error::' + key + ' has missed a full UTC day of updates.')
    process.exitCode = 1
  }
}
