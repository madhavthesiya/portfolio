export type Project = {
  slug: string
  title: string
  cover?: { day: string; night: string }
  categories: string[]
  tools: string[]
  flow: string[]
  tradeoff: string
  summary: string
  sections: { title: string; text: string }[]
  repo?: string
  demo?: string
}

const resumeId = '1mKPEDM6XPiRPFPnKwPCZdZzkkjHU4xbu'
export const profile = {
  name: 'Madhav Thesiya',
  intro: 'I’m a software engineering student and competitive programmer building backend systems and applied AI tools.',
  email: 'madhavthesiya07@gmail.com',
  resume: 'https://drive.google.com/file/d/' + resumeId + '/view?usp=sharing',
  download: 'https://drive.usercontent.google.com/download?id=' + resumeId + '&export=download',
  links: [
    { label: 'GitHub', href: 'https://github.com/madhavthesiya' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/madhavthesiya' },
  ],
  bio: 'I study Information and Communication Technology at Dhirubhai Ambani University (formerly DA-IICT). I graduate in 2028.',
  clubs: [
    { name: 'Programming Club', logo: '/icons/programming-club.jpg', role: 'Associate core member', dates: 'Aug 2025–present', text: 'I co-organized 10 contests, set and tested problems, and led a team of six building the club’s practice platform. I also helped run events for over 200 participants, mentored juniors and prepared assessments for over 250 students.' },
    { name: 'Quant Club', logo: '/icons/quant-club.jpg', role: 'Founding core member', dates: 'Oct 2026–present', text: 'I helped launch the club with an opening session for over 180 attendees and organized an alumni talk on careers in quantitative finance.' },
  ],
}

// A cover promotes a project to a standalone case study.
export const projects: Project[] = [
  {
    slug: 'kosh',
    categories: ['Systems', 'Databases'],
    tools: ['C++', 'Linux', 'epoll', 'Concurrency', 'TCP/IP', 'Data structures', 'Operating systems'],
    flow: ['Client request', 'epoll event loop', 'Key owner', 'In-memory table'],
    tradeoff: 'A single process is convenient to run. On the four-core read test, four independent Redis processes were faster.',
    title: 'Kosh',
    cover: { day: '/art/kosh.webp', night: '/art/kosh-night.webp' },
    summary: 'A Redis-compatible server in C++17 that handled 694,000 pipelined reads per second on four cores.',
    sections: [
      { title: 'One event loop per core', text: 'I split the key space across cores. Each thread owns its data and runs its own epoll loop. Requests cross threads through single-producer, single-consumer queues, so workers can serve local reads without taking a shared lock.' },
      { title: 'What scaled', text: 'With 16 requests in each pipeline, Kosh handled 694,000 GETs per second on a four-core VM. Redis 8 with I/O threads reached 495,000. Four separate Redis processes still led at 778,000.' },
      { title: 'Measuring a stall', text: 'I built a load generator that times requests from their scheduled send time. During a one-second Redis pause, it recorded 713 ms at the 99th percentile, close to the predicted 700 ms. A client that waited for replies before sending more work reported just 1.43 ms.' },
    ],
    repo: 'madhavthesiya/kosh',
  },
  {
    slug: 'aura',
    categories: ['Applied AI', 'Backend'],
    tools: ['Python', 'FastAPI', 'LangGraph', 'RAG', 'BM25', 'Pinecone', 'Qdrant', 'PostgreSQL', 'Redis', 'TypeScript', 'Docker', 'GitHub Actions', 'Nginx', 'Prometheus', 'Grafana'],
    flow: ['Question', 'Query planner', 'Hybrid retrieval', 'Cited answer'],
    tradeoff: 'Retrieval can still miss the right source. The evaluation measures a fixed question set, so it cannot establish accuracy for every student query.',
    title: 'AURA',
    cover: { day: '/art/aura.webp', night: '/art/aura-night.webp' },
    summary: 'A university AI assistant serving 2,000+ students. A structured planner cut model calls per public query from seven to two.',
    sections: [
      { title: 'Planning the search', text: 'I worked on a team of ten building a campus assistant. My planner routes each question in one model call. The pipeline combines keyword and semantic search across 1,675 documents before generating a cited answer.' },
      { title: 'Checking the sources', text: 'I built a GitHub Actions evaluation that runs 60 questions three times each. Fixes to follow-up routing, metadata filters and citation parsing raised the share of answers backed by the correct source from 46% to 75%.' },
    ],
    repo: 'AURA-Cloud-Web/AURA',
    demo: 'https://aura-dau-web.vercel.app',
  },
  {
    slug: 'nse',
    categories: ['Systems'],
    tools: ['C++', 'Python', 'Linux', 'CMake', 'Data structures', 'Object-oriented programming'],
    flow: ['Order events', 'Price levels', 'Matching rules', 'Fill comparison'],
    tradeoff: 'The timings cover the matching engine only. The equity sample still contains differences from the exchange’s actual fills.',
    title: 'NSE Matching Engine',
    cover: { day: '/art/nse.webp', night: '/art/nse-night.webp' },
    summary: 'A C++20 matching engine that reproduced all 344 official opening prices in the test dataset.',
    sections: [
      { title: 'Reconstructing the market', text: 'I fed the engine order events and compared the fills it calculated with published trades. It matched all 1,384 derivatives trades and 98.55% of 15,313 equity trades in the sample.' },
      { title: 'Order book performance', text: 'An object pool, an open-addressed index and a sorted array of price levels brought processing time from 232.9 to 105.7 nanoseconds per event in the engine benchmark.' },
    ],
  },
  {
    slug: 'sevak',
    categories: ['Backend', 'Databases'],
    tools: ['Java', 'Spring Boot', 'SQL', 'PostgreSQL', 'JDBC', 'React', 'TypeScript', 'JavaScript', 'Tailwind CSS', 'Docker', 'k6', 'REST APIs', 'Databases', 'Object-oriented programming'],
    flow: ['React client', 'Spring Boot API', 'Booking transaction', 'PostgreSQL constraint'],
    tradeoff: 'A materialized view makes reads cheaper. Its contents reflect the last refresh, so live booking availability still comes from the underlying tables.',
    title: 'SEVAK',
    cover: { day: '/art/sevak.webp', night: '/art/sevak-night.webp' },
    summary: 'A home services marketplace where PostgreSQL prevents two customers from booking the same time slot.',
    sections: [
      { title: 'Two customers, one slot', text: 'Two requests can both see an available appointment before either writes to the database. I used a PostgreSQL exclusion constraint to reject overlapping bookings for the same provider. It refused 216 conflicts in a 50-user load test.' },
      { title: 'Making the home page faster', text: 'Ranking providers on every request took 2,334 ms on a dataset of one million generated bookings. Reading a precomputed leaderboard from a materialized view brought the same query down to 8 ms.' },
    ],
    repo: 'madhavthesiya/sevak',
    demo: 'https://sevak-tau.vercel.app',
  },
  {
    slug: 'file-transfer',
    categories: ['Systems'],
    tools: ['C', 'Linux', 'POSIX sockets', 'epoll', 'TCP/IP', 'Concurrency', 'Docker', 'GitHub Actions', 'Networks', 'Operating systems'],
    flow: ['TCP connection', 'Session lookup', 'Resume offset', 'CRC check'],
    tradeoff: 'Checkpointing adds disk writes. CRC detects accidental corruption, and the prototype assumes a trusted network.',
    title: 'Resumable File Transfer',
    summary: 'A C11 file transfer system that resumes interrupted downloads. In a fault injection test, traffic fell from 498.4 MB to 24.4 MB.',
    sections: [
      { title: 'Resuming after a disconnect', text: 'Our team tracked transfer progress by session. The client writes a checkpoint to a temporary file and renames it atomically, so a crash leaves a complete record to resume from.' },
      { title: 'Testing across machines', text: 'I repeated 392 benchmark trials on three physical machines. Loopback tests had overstated the gain from one thread per client by 2.6× and understated the gain from parallel connections by 3.1×. Across 2.9 million transfers, the checksums matched every time.' },
    ],
    repo: 'madhavthesiya/resumable-file-transfer',
  },
  {
    slug: 'shunyalink',
    categories: ['Backend', 'Databases'],
    tools: ['Java', 'Spring Boot', 'Redis', 'PostgreSQL', 'Next.js', 'TypeScript', 'Azure', 'k6', 'REST APIs', 'Databases'],
    flow: ['Short URL', 'Redis lookup', 'Database on miss', 'Redirect'],
    tradeoff: 'A cached link can stay available during a database outage. A cache miss still needs the database.',
    title: 'ShunyaLink',
    summary: 'A link management platform that periodically rechecks destinations after a link is shared.',
    sections: [
      { title: 'Keeping redirects fast', text: 'I cached the full redirect state in Redis, including expiry and password requirements. That removed a database read on the request path. In a local 50-user test, p95 redirect latency fell from 90 ms to 35 ms.' },
      { title: 'Background work', text: 'A PostgreSQL job queue schedules destination reviews every six hours so the visitor can follow a link without waiting for a fresh review.' },
    ],
    repo: 'madhavthesiya/shunyalink',
    demo: 'https://shunyalink.madhavv.me',
  },
  {
    slug: 'adamant',
    categories: ['Developer tools', 'Applied AI'],
    tools: ['Node.js', 'TypeScript', 'PostgreSQL', 'Docker', 'GitHub Actions'],
    flow: ['Failed CI step', 'Docker replay', 'Patch checks', 'Verified commit'],
    tradeoff: 'A failure that cannot be reproduced locally needs manual investigation.',
    title: 'Adamant',
    summary: 'An agent that repairs failing CI builds. I built the checks that reproduce the failure and verify each proposed patch.',
    sections: [
      { title: 'Reproducing the failure', text: 'I made the agent rerun the failed workflow step in Docker before it proposes a patch. If the original failure doesn’t recur, the run stops before calling the model.' },
      { title: 'Checking the patch', text: 'I wrote a 15-rule policy to reject patches that bypass tests or weaken CI checks. The 32 policy tests include 11 legitimate edits that must still pass. The merge step checks that the commit being merged is the one that passed.' },
    ],
  },
  {
    slug: 'programming-club',
    categories: ['Backend', 'Databases'],
    tools: ['Java', 'Spring Boot', 'SQL', 'PostgreSQL', 'Docker', 'REST APIs', 'Databases'],
    flow: ['Contest history', 'Batch processing', 'PostgreSQL', 'Leaderboard'],
    tradeoff: 'First sync takes longer when the catalog also needs new problem records.',
    title: 'DAU Programming Club',
    summary: 'A practice platform that turns contest activity into leaderboards and personalized problem suggestions.',
    sections: [
      { title: 'Building for the club', text: 'I led a six-person team through three releases. We brought Codeforces and LeetCode activity together so members could find practice problems and compare progress.' },
      { title: 'Faster first sync', text: 'I replaced several transactions per solve with batched PostgreSQL writes. With 1,500 solves and the problem catalog already stored, the median first sync dropped from 5.3 seconds to 0.39 seconds across five runs.' },
    ],
    repo: 'ProgrammingClub-DAU/website',
    demo: 'https://programmingclubdau.vercel.app',
  },
  {
    slug: 'threatlens',
    categories: ['Applied AI'],
    tools: ['Python', 'RAG', 'Data structures'],
    flow: ['Public datasets', 'Normalized records', 'Linked evidence', 'Retrieval evaluation'],
    tradeoff: 'The comparison is ongoing. We need results on held-out questions before choosing a retrieval strategy.',
    title: 'ThreatLens',
    summary: 'Our team is studying when graph retrieval outperforms vector search for threat intelligence questions.',
    sections: [
      { title: 'Connecting the evidence', text: 'The study compares ways to retrieve evidence for questions that require multiple sources. I worked on ingesting and linking public datasets, including tests that check repeated imports produce consistent results.' },
      { title: 'Evaluation in progress', text: 'I implemented measures for retrieval quality, ranking, path correctness and citation coverage. The comparison is still underway.' },
    ],
    repo: 'Shane07p/ThreatLens',
  },
]
