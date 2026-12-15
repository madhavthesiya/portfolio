const github = 'https://api.github.com/users/madhavthesiya'

export async function account(signal) {
  const [profile, repos, events] = await Promise.all(['', '/repos?per_page=100', '/events/public']
    .map(async route => {
      const response = await fetch(github + route, { signal })
      if (!response.ok) throw new Error('GitHub HTTP ' + response.status)
      return response.json()
    }))
  /** @type {Record<string, number>} */
  const languages = {}
  let stars = 0
  for (const repo of repos) {
    if (repo.fork) continue
    stars += repo.stargazers_count
    if (repo.language) languages[repo.language] = (languages[repo.language] || 0) + 1
  }
  if (!Number.isInteger(profile.followers) || profile.public_repos > repos.length) throw new Error("Incomplete profile")
  const labels = { PushEvent: 'Pushed code', PullRequestEvent: 'Pull request', CreateEvent: 'Created', ReleaseEvent: 'Release' }
  const recent = []
  for (const event of events) {
    if (!labels[event.type] || recent.some(item => item.repo === event.repo.name)) continue
    recent.push({ action: labels[event.type], repo: event.repo.name, day: event.created_at.slice(0, 10) })
    if (recent.length === 3) break
  }
  return { followers: profile.followers, repos: profile.public_repos, stars, languages, recent }
}
