import { projects, type Project, type Study } from './content'

export const studies = projects.filter((project): project is Study => !!project.cover)
const studySlug = location.pathname.match(/^\/projects\/([^/]+)\/?$/)?.[1]
  ?? new URLSearchParams(location.search).get('project')
export const study = studies.find(p => p.slug === studySlug)

export function projectUrl(project: Project) {
  return project.cover ? '/projects/' + project.slug + '/' : '/#project/' + project.slug
}
