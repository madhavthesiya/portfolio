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
    flow: ['Client pipeline', 'Connection thread', 'Key owner', 'Ordered replies'],
    tradeoff: 'Routing work between threads costs time. At 20,000 requests per second, p99 latency rose from 1.47 ms on one core to 2.28 ms on four. For lighter workloads, I keep the single-threaded default.',
    title: 'Kosh',
    cover: { day: '/art/kosh.webp', night: '/art/kosh-night.webp' },
    summary: 'I built a Redis-compatible server in C++17. Giving each thread its own keys more than doubled read throughput on four cores.',
    sections: [
      { title: 'Keeping replies in order', text: 'Each connection stays on one thread, but a batch of commands can touch keys owned by several threads. I route commands to their owners through lock-free queues and give each reply a numbered slot so the client gets its results in order.' },
      { title: 'What the shared lock cost', text: 'With 16 requests per pipeline on four cores, the shared map handled 305,000 reads per second. Splitting ownership raised that to 694,000. Redis 8 with I/O threads reached 495,000, while four independent Redis processes led at 778,000.' },
      { title: 'A pause hidden in the numbers', text: 'I paused Redis for one second. A client that waited for replies reported a 99th percentile latency of just 1.43 ms because it stopped sending during the pause. My load generator timed every request from its scheduled start and measured 713 ms in the same experiment.' },
    ],
    repo: 'madhavthesiya/kosh',
  },
  {
    slug: 'aura',
    categories: ['Applied AI', 'Backend'],
    tools: ['Python', 'FastAPI', 'LangGraph', 'RAG', 'BM25', 'Pinecone', 'Qdrant', 'PostgreSQL', 'Redis', 'TypeScript', 'Docker', 'GitHub Actions', 'Nginx', 'Prometheus', 'Grafana'],
    flow: ['Student question', 'Query planner', 'Search and rerank', 'Check citations'],
    tradeoff: 'A stricter relevance threshold can leave a student without an answer even when the right document exists. Our evaluation counts those missed answers separately from cases where AURA cites the wrong source.',
    title: 'AURA',
    cover: { day: '/art/aura.webp', night: '/art/aura-night.webp' },
    summary: 'A campus assistant that searches 1,675 university documents and cites the passages behind its answers about courses, fees and campus rules.',
    sections: [
      { title: 'From campus GPUs to the web', text: 'Ten of us built the original version on four university machines. I’m one of three developers who took AURA to the web. We moved embeddings and reranking to hosted services so the backend could run with 512 MB of memory.' },
      { title: 'Finding the right passage', text: 'I built a planner that decides where to search in one model call. The pipeline combines keyword and vector results, reranks the passages and checks each citation against the document. If the evidence is too weak, AURA says so.' },
      { title: 'Testing the citations', text: 'I built a GitHub Actions evaluation that asks 60 questions three times each. Across two release candidates, the share of answerable turns that returned the expected source rose from 46% to 75%. We also checked whether the answers stayed consistent across repeated runs.' },
    ],
    repo: 'AURA-Cloud-Web/AURA',
    demo: 'https://aura-dau-web.vercel.app',
  },
  {
    slug: 'nse',
    categories: ['Systems'],
    tools: ['C++', 'Python', 'Linux', 'CMake', 'Data structures', 'Object-oriented programming'],
    flow: ['NSE order log', 'Rebuild order book', 'Compute trades', 'Compare fills'],
    tradeoff: 'The replay covers one public sample from 10 April 2024. During continuous trading, 15,091 of 15,313 equity trades matched before the first discrepancy in each stock. All 1,384 derivatives trades matched.',
    title: 'NSE Matching Engine',
    cover: { day: '/art/nse.webp', night: '/art/nse-night.webp' },
    summary: 'My C++20 engine replayed NSE’s market open and matched all 344 opening prices and the filled quantities for all 15,600 auction orders in the sample.',
    sections: [
      { title: 'Checking the replay', text: 'I first applied the exchange’s recorded trades to check that my order books stayed consistent. Then I let the engine decide which orders traded and compared the quantity filled on every order with NSE’s records.' },
      { title: 'A rule the data disproved', text: 'I expected multi-leg orders to fill completely or expire. Finding 35 partial fills ruled that out. When I required each leg to trade the same number of whole lots, the rule fit all 4,714 orders in the sample.' },
      { title: 'Taking allocations out of the loop', text: 'I pooled orders, indexed them by ID and kept price levels in a sorted array. After warm-up, a replay went from 300,068 heap allocations to zero. A regression test now checks that the count stays at zero.' },
    ],
  },
  {
    slug: 'sevak',
    categories: ['Backend', 'Databases'],
    tools: ['Java', 'Spring Boot', 'SQL', 'PostgreSQL', 'JDBC', 'React', 'TypeScript', 'JavaScript', 'Tailwind CSS', 'Docker', 'k6', 'REST APIs', 'Databases', 'Object-oriented programming'],
    flow: ['Choose a slot', 'Spring Boot API', 'Overlap check', 'Booking or conflict'],
    tradeoff: 'The provider rankings can be up to 15 minutes old. That delay is acceptable for discovery. Availability still comes from live bookings, and PostgreSQL checks the slot again at write time.',
    title: 'SEVAK',
    cover: { day: '/art/sevak.webp', night: '/art/sevak-night.webp' },
    summary: 'A home services marketplace that prevents double bookings. I cut the provider ranking query from 2,334 ms to 8 ms on a million generated bookings.',
    sections: [
      { title: 'Two customers, one slot', text: 'Two customers can see the same opening before either confirms. I put the rule in PostgreSQL with a GiST exclusion constraint on the provider and time range. Under load, the API returned 216 slot conflicts and recorded zero double bookings.' },
      { title: 'Ranking providers once', text: 'The home page ranked providers from scratch on every request. I moved the ranking into a materialized view and compared both queries on the same generated bookings. I only counted the speedup after checking that the rows matched.' },
      { title: 'Showing the SQL', text: 'The demo lets visitors open the SQL behind a screen. For each query, the drawer shows the statement, the database techniques it uses and the measured execution time.' },
    ],
    repo: 'madhavthesiya/sevak',
    demo: 'https://sevak-tau.vercel.app',
  },
  {
    slug: 'file-transfer',
    categories: ['Systems'],
    tools: ['C', 'Linux', 'POSIX sockets', 'epoll', 'TCP/IP', 'Concurrency', 'Docker', 'GitHub Actions', 'Networks', 'Operating systems'],
    flow: ['Reconnect', 'Find session', 'Resume at checkpoint', 'Verify checksum'],
    tradeoff: 'Acknowledging each chunk and saving progress to disk made the resumable version 6.4 times slower on a fault-free connection. It pulled ahead when the chance of a disconnect per chunk rose from 0.1% to 0.2%.',
    title: 'Resumable File Transfer',
    summary: 'I led a team of six building a TCP file transfer system in C. Under repeated disconnects, resuming a 24 MB download cut traffic from 498.4 MB to 24.4 MB.',
    sections: [
      { title: 'Where to restart', text: 'I designed the wire protocol and how clients resume a session. The client records its progress after each 16 KiB chunk. When the connection drops, it can request the remaining bytes and check the completed file against the server’s checksum.' },
      { title: 'Why I moved off localhost', text: 'I built the benchmark harness and repeated the tests across three physical machines. Locally, adding a thread per client looked like the better choice. Across machines it improved throughput by 1.21×, while eight parallel connections delivered a 5.33× speedup.' },
    ],
    repo: 'madhavthesiya/resumable-file-transfer',
  },
  {
    slug: 'shunyalink',
    categories: ['Backend', 'Databases'],
    tools: ['Java', 'Spring Boot', 'Redis', 'PostgreSQL', 'Next.js', 'TypeScript', 'Azure', 'k6', 'REST APIs', 'Databases'],
    flow: ['Short URL', 'Cached link state', 'Access decision', 'Visitor response'],
    tradeoff: 'A destination is due for review every six hours. If the demo server is asleep, overdue reviews wait until it wakes up. The dashboard shows the last check so owners can see how fresh the result is.',
    title: 'ShunyaLink',
    summary: 'A URL shortener that keeps checking where links lead after people share them. Background reviews let visitors follow a link without waiting for a new check.',
    sections: [
      { title: 'Keeping redirects fast', text: 'I cached the destination, expiry and access requirements together in Redis. On the first version, this cut local p95 redirect latency from 90 ms to 35 ms. A PostgreSQL queue handles the periodic reviews separately.' },
      { title: 'A misleading first run', text: 'The first test made LinkGuard look 34% slower. I reversed the order of the builds and found that whichever ran first was slower. Testing both orders put warm-cache p95 at 53.1 ms before LinkGuard and 53.7 ms with it, on three local replicas.' },
    ],
    repo: 'madhavthesiya/shunyalink',
    demo: 'https://shunyalink.madhavv.me',
  },
  {
    slug: 'adamant',
    categories: ['Developer tools', 'Applied AI'],
    tools: ['Node.js', 'TypeScript', 'PostgreSQL', 'Docker', 'GitHub Actions'],
    flow: ['Failed CI check', 'Reproduce in Docker', 'Test the patch', 'Open pull request'],
    tradeoff: 'If the original failure never appears in the sandbox, the agent stops. That leaves intermittent or environment-specific failures for a developer to investigate.',
    title: 'Adamant',
    summary: 'An agent that turns failing CI checks into pull requests. My part was making sure the proposed fix actually solved the original failure.',
    sections: [
      { title: 'Establishing a baseline', text: 'A passing build means little if the same check would have passed before the change. I made the worker replay the failed step in Docker on the original commit before asking the model for a patch.' },
      { title: 'What counts as a fix', text: 'I wrote checks that reject patches that skip tests or weaken the workflow. The worker retests the change in a sandbox. When automatic merging is enabled, it checks that the commit being merged is the one that passed.' },
    ],
  },
  {
    slug: 'programming-club',
    categories: ['Backend', 'Databases'],
    tools: ['Java', 'Spring Boot', 'JPA', 'SQL', 'PostgreSQL', 'Next.js', 'Docker', 'REST APIs', 'Databases'],
    flow: ['Contest profiles', 'Incremental sync', 'Batched writes', 'Practice suggestions'],
    tradeoff: 'The benchmark isolates application and database time using a simulated Codeforces API. A live sync also waits for a rate-limited request for each page of 500 submissions.',
    title: 'DAU Programming Club',
    summary: 'I led a six-person team building a practice platform that uses Codeforces and LeetCode history to suggest problems in each member’s weakest topics.',
    sections: [
      { title: 'Choosing the next problem', text: 'Alongside club leaderboards, we built a daily list of ten problems with an estimated 40–70% chance of success. Members can also revisit problems they attempted but never solved.' },
      { title: 'Importing 1,500 solves', text: 'I replaced several database transactions per solve with one per page. PostgreSQL keeps the first accepted submission for each problem. With the catalog already loaded, median processing time fell from 5.3 seconds to 0.39 seconds across five runs.' },
    ],
    repo: 'ProgrammingClub-DAU/website',
    demo: 'https://programmingclubdau.vercel.app',
  },
  {
    slug: 'threatlens',
    categories: ['Applied AI'],
    tools: ['Python', 'RAG', 'Data structures'],
    flow: ['Public records', 'Normalize data', 'Link evidence', 'Score retrieval'],
    tradeoff: 'We plan to compare configurations on the same held-out examples, changing one part of the retrieval pipeline at a time. We have no comparative results yet.',
    title: 'ThreatLens',
    summary: 'An ongoing study of whether following links between public records helps answer threat intelligence questions that span several sources.',
    sections: [
      { title: 'Accounting for missing data', text: 'I worked on the import pipeline and added counts for records that could not be linked. Those counts help us distinguish missing data from evidence the search failed to retrieve.' },
      { title: 'Scoring the evidence', text: 'I implemented metrics for how highly relevant records rank, whether the links between them are correct and how much of the answer has supporting citations.' },
    ],
    repo: 'Shane07p/ThreatLens',
  },
]
