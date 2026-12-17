import { About, Background, Gallery, Highlights } from './Profile'
import { Projects, Skills } from './Projects'
import { Programming } from './Programming'
import { GitHub } from './GitHub'

export default function Home({ night }: { night: boolean }) {
  return (
    <main id="main">
      <Highlights />
      <About />
      <Projects night={night} />
      <Programming />
      <Skills />
      <GitHub />
      <Background />
      <Gallery />
    </main>
  )
}
