import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { basename, join } from 'node:path'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { profile, projects } from './src/content.ts'

const escapeHtml = (value: string) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')

// Serve lossless thumbnails only for small display slots. Keep the originals for
// the project grid, case studies, and screens needing more physical pixels.
async function writeThumbnails(dir: string) {
  const { default: sharp } = await import('sharp')
  const target = join(dir, 'thumbs')
  await mkdir(target, { recursive: true })
  const portrait = (await readdir('src')).find(name => /^portrait\.(jpe?g|png|webp|avif)$/.test(name))
  if (portrait) {
    for (const width of [192, 264]) {
      await sharp(join('src', portrait)).autoOrient().resize(width).webp({ lossless: true })
        .toFile(join(target, `portrait-${width}.webp`))
    }
  }
  for (const project of projects) {
    if (project.placement !== 'featured') continue
    for (const path of Object.values(project.cover)) {
      await sharp(join('public', path)).resize(221).webp({ lossless: true })
        .toFile(join(target, basename(path)))
    }
  }
}

// Write distinct HTML heads so link unfurlers do not need to execute JavaScript.
export default defineConfig(({ mode }) => {
  const { SITE_URL } = loadEnv(mode, process.cwd(), 'SITE_URL')
  const origin = SITE_URL ? new URL(SITE_URL).origin : ''
  return {
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [{ name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ }],
          },
        },
      },
    },
    plugins: [react(), {
      name: 'portfolio-metadata',
      apply: 'build',
      async writeBundle({ dir }, bundle) {
        if (!dir) return
        await writeThumbnails(dir)
        const template = await readFile(join(dir, 'index.html'), 'utf8')
        const paths: string[] = []
        const person = {
          '@context': 'https://schema.org', '@type': 'Person', name: profile.name,
          sameAs: profile.links.map(link => link.href), url: origin || undefined,
        }
        for (const project of [undefined, ...projects.filter(p => p.cover)]) {
          const path = project ? '/projects/' + project.slug + '/' : '/'
          const title = escapeHtml(project ? project.title + ' - ' + profile.name : profile.name)
          const socialTitle = project ? title : title + ' - Software Engineering &amp; Competitive Programming'
          const description = project?.cover ? escapeHtml(project.description) : template.match(/name="description" content="([^"]+)"/)![1]
          const image = origin + (project?.cover?.day ?? '/portfolio-preview.jpg')
          const tags = [
            `<meta property="og:title" content="${socialTitle}" />`,
            `<meta property="og:description" content="${description}" />`,
            `<meta property="og:image" content="${image}" />`,
            `<meta property="og:image:alt" content="${socialTitle}" />`,
          ]
          // Start fetching just this route alongside the shared entry script.
          const route = project ? 'StudyPage' : 'Home'
          const chunk = Object.values(bundle).find(c => c.type === 'chunk' && c.name === route)
          if (chunk?.type === 'chunk') {
            for (const file of [chunk.fileName, ...chunk.imports]) {
              if (!template.includes('href="/' + file + '"') && !template.includes('src="/' + file + '"')) {
                tags.push(`<link rel="modulepreload" crossorigin href="/${file}" />`)
              }
            }
          }
          if (!project) tags.push(`<script type="application/ld+json">${JSON.stringify(person)}</script>`)
          if (origin) {
            tags.push(`<link rel="canonical" href="${origin + path}" />`, `<meta property="og:url" content="${origin + path}" />`)
            paths.push(`<url><loc>${origin + path}</loc></url>`)
          }
          const html = template.replace(/<title>.*?<\/title>/, `<title>${title}</title>`)
            .replace(/name="description" content="[^"]+"/, `name="description" content="${description}"`)
            .replace('</head>', tags.join('\n    ') + '\n  </head>')
          const target = join(dir, path)
          await mkdir(target, { recursive: true })
          await writeFile(join(target, 'index.html'), html)
        }
        if (origin) {
          await writeFile(join(dir, 'sitemap.xml'), `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.join('')}</urlset>`)
        }
        await writeFile(join(dir, 'robots.txt'), 'User-agent: *\nAllow: /\n' + (origin ? 'Sitemap: ' + origin + '/sitemap.xml\n' : ''))
      },
    }],
  }
})
