type ProjectInfo = {
  slug: string
  title: string
  categories: string[]
  tools: string[]
  summary: string
  intro: string
  sections: {
    title: string
    text: string
    link?: { label: string; href: string }
    audit?: { title: string; text: string; href: string }
  }[]
  repo?: string
  demo?: { url: string; label: string }
}

export type Study = ProjectInfo & {
  placement: 'featured' | 'additional'
  cover: { day: string; night: string }
  description: string
}

export type Project = Study | (ProjectInfo & { placement: 'dialog' | 'research'; cover?: never })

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

export const projects: Project[] = [
  {
    slug: 'kosh',
    categories: ['Systems', 'Databases'],
    tools: ['C++', 'Linux', 'epoll', 'Concurrency', 'TCP/IP', 'Data structures', 'Operating systems'],
    title: 'Kosh',
    cover: { day: '/art/kosh.webp', night: '/art/kosh-night.webp' },
    repo: 'madhavthesiya/kosh',
    placement: 'featured',
    summary: 'I built a Redis-compatible server in C++17. On four cores, giving each thread its own keys raised throughput from 305,000 to 694,000 GETs per second.',
    intro: 'One client can request keys owned by several threads. How do you run those commands in parallel and still return the replies in order?',
    description: 'How Kosh routes commands between threads, preserves reply order and measures latency under load on a Redis-compatible C++17 server.',
    sections: [
      {
        title: 'Keeping replies in order',
        text: 'I keep each connection on one thread and send commands to the threads that own their keys through lock-free queues. Each reply gets a numbered slot. The connection reads those slots in order, even when the second command finishes first.',
        link: { label: 'Reply ordering tests', href: 'https://github.com/madhavthesiya/kosh/blob/8dc706808020f49ffa4eab16b9ab9a297c1baeb1/tests/integration/test_threads.py' },
      },
      {
        title: 'Where scaling stopped',
        text: 'On four cores, splitting ownership gave me 2.28× the read throughput of the shared map. Going from one to four cores within the new design gave a smaller gain, from 412,000 to 694,000 reads/s. At eight cores that fell to 600,000. Four independent Redis processes led this test at 778,000.',
      },
      {
        title: 'Why one thread is the default',
        text: 'At 20,000 requests/s, p99 latency rose from 1.47 ms on one core to 2.28 ms on four. Passing work between threads costs time. It also complicates atomic writes, so Kosh refuses transactions that span key owners.',
      },
      {
        title: 'A pause the benchmark missed',
        text: 'I paused Redis for one second in two separate runs. The memtier client stopped sending while it waited for replies and reported 1.43 ms p99. My load generator timed requests from their scheduled start and measured 713 ms p99. I ran each tool once.',
        link: { label: 'Pause experiment', href: 'https://github.com/madhavthesiya/kosh/blob/8dc706808020f49ffa4eab16b9ab9a297c1baeb1/bench/results/open-loop/README.md' },
      },
    ],
  },
  {
    slug: 'nse',
    categories: ['Systems'],
    tools: ['C++', 'Python', 'Linux', 'CMake', 'Data structures', 'Object-oriented programming'],
    title: 'NSE Matching Engine',
    cover: { day: '/art/nse.webp', night: '/art/nse-night.webp' },
    placement: 'featured',
    summary: 'My C++20 engine reproduced all 344 opening prices and the fill quantity of every one of 15,600 auction orders in NSE’s 10 April 2024 sample.',
    intro: 'Given only the incoming orders, could I reproduce the trades that India’s National Stock Exchange recorded at market open?',
    description: 'Replaying an NSE opening auction and continuous trading in C++20, with per-order checks, multi-leg matching rules and engine-only timing results.',
    sections: [
      {
        title: 'Checking the order book',
        text: 'I first applied NSE’s recorded trades to verify that the books stayed consistent. Then I replayed the orders, let my engine decide the trades and compared each fill with the exchange record.',
      },
      {
        title: 'What one mismatch means',
        text: 'Once a stock’s book diverges, later trades in that stock stop contributing to the strict match count. That explains why a gap of 222 equity trades can appear even when the separate check that resynchronizes the book finds just one order event with different fills.',
      },
      {
        title: 'A rule the data disproved',
        text: 'I expected multi-leg orders to fill completely or expire. Of 4,714 orders, only 41 traded. Six filled completely and 35 filled partially. Trading whole lots in the ratio specified by each order fit every observed fill in this sample.',
      },
      {
        title: 'Removing allocations',
        text: 'I pooled orders, indexed them by ID and kept price levels in a sorted array. Heap allocations in a warmed replay fell from 300,068 to zero. A regression test checks that the book still replays the workload without allocating.',
      },
    ],
  },
  {
    slug: 'shunyalink',
    categories: ['Backend', 'Databases'],
    tools: ['Java', 'Spring Boot', 'Redis', 'PostgreSQL', 'Next.js', 'TypeScript', 'Render', 'k6', 'REST APIs', 'Databases'],
    title: 'ShunyaLink',
    repo: 'madhavthesiya/shunyalink',
    placement: 'featured',
    cover: { day: '/art/shunyalink.webp', night: '/art/shunyalink-night.webp' },
    summary: 'ShunyaLink manages short links, QR codes and bio pages. LinkGuard keeps checking destinations after sharing, so a link can be stopped even after its QR code is printed.',
    intro: 'A printed QR code can outlive the website it points to. What happens if that site changes hands and starts sending visitors somewhere dangerous?',
    description: 'Inside ShunyaLink’s background destination checks, shared access rules, Redis caching and the tests that shaped LinkGuard’s review policy.',
    demo: { url: 'https://shunyalink.madhavv.me', label: 'Try ShunyaLink' },
    sections: [
      {
        title: 'One decision for every visit',
        text: 'Owners can set expiry dates and passwords, track clicks and share links on bio pages or coding profiles. I use one access check for redirects, previews, password pages and bio pages. Even a valid password can’t open a blocked link.',
      },
      {
        title: 'When a check finishes late',
        text: 'Redis caches the destination and access rules. A PostgreSQL queue handles reviews separately. If the destination changes during a check, the worker discards its result. If a worker stops, another can take over when its lease expires.',
        link: { label: 'Queue integration tests', href: 'https://github.com/madhavthesiya/shunyalink/blob/cf7bebf50102d034939c735f51900bb7cca176ad/backend/src/test/java/com/shunyalink/safety/job/ScanQueueIntegrationTest.java' },
      },
      {
        title: 'Why I reran the test',
        text: 'The first round suggested LinkGuard reduced warm throughput by 34%. The first build sped up during its runs. I reversed the build order and repeated the test. The difference shrank below normal variation between runs. The cause of the initial slowdown is still unclear.',
      },
      {
        title: 'Why the AI check is off',
        text: 'On a held-out set, Safe Browsing and URL rules flagged 87 of 349 harmful links and none of 364 ordinary links. Asking AI about ambiguous cases raised those counts to 137 and four. The 1.1 percentage-point increase in false alarms exceeded my one-point limit, so I left AI off. A flag can send a link for review.',
        link: { label: 'Evaluation and decision', href: 'https://github.com/madhavthesiya/shunyalink/blob/cf7bebf50102d034939c735f51900bb7cca176ad/docs/adr/0061-ai-off-and-a-flag-only-holds-for-review.md' },
      },
      {
        title: 'What the demo enforces',
        text: 'The demo stops visitors from opening blocked links. In observe mode some unchecked links can still open. Reviews come due every six hours and wait while the server sleeps. Owners can see when each destination was last checked.',
      },
    ],
  },
  {
    slug: 'aura',
    categories: ['Applied AI', 'Backend'],
    tools: ['Python', 'FastAPI', 'LangGraph', 'BM25', 'Pinecone', 'RAG', 'Qdrant', 'PostgreSQL', 'Redis', 'TypeScript', 'Docker', 'GitHub Actions', 'Nginx', 'Prometheus', 'Grafana'],
    title: 'AURA',
    cover: { day: '/art/aura.webp', night: '/art/aura-night.webp' },
    repo: 'AURA-Cloud-Web/AURA',
    placement: 'featured',
    summary: 'AURA answers campus questions with citations from 1,675 university documents. I built its query planner and the evaluation that checks which sources it returns.',
    intro: 'Students need to know where an answer came from. Can they trace it back to a university document, and what should AURA do if the evidence is weak?',
    description: 'Building and evaluating a university assistant with hybrid retrieval, passage citations and a web API running on a 512 MB instance.',
    demo: { url: 'https://aura-dau-web.vercel.app', label: 'Try AURA as a guest' },
    sections: [
      {
        title: 'From campus GPUs to the web',
        text: 'Ten of us built the campus version on four machines with local models and Qdrant. I was one of three developers who moved AURA to the web. We kept a compact keyword index in memory and used Pinecone for embeddings, vector search and reranking. The API fits on a 512 MB instance.',
      },
      {
        title: 'Choosing where to search',
        text: 'I built a planner that identifies the student’s intent and selects document folders in one model call. Guests can search public documents. A question about a personal timetable goes to a separate tool that requires sign-in.',
        link: { label: 'Routing logic', href: 'https://github.com/AURA-Cloud-Web/AURA/blob/6cef4fa961904acc64dca744da2a232b4cf14c33/server/rag/pipeline/aura_chat_graph.py' },
      },
      {
        title: 'Finding the right passage',
        text: 'A course code is a good keyword. A student describing a policy in their own words may share few words with the document. AURA combines the three search rankings using reciprocal rank fusion, then reranks the passages against the question.',
      },
      {
        title: 'Checking the answer',
        text: 'If no passage clears the relevance threshold, AURA says it couldn’t find the answer. Otherwise it checks that cited lines exist, removes unused sources and flags dates or figures that the passages don’t support.',
      },
      {
        title: 'Testing answer quality',
        text: 'I built a GitHub Actions evaluation that runs 60 questions three times each. We track how often the expected source appears and how closely repeated answers agree. A separate audit checked the facts in the answers.',
        audit: {
          title: 'What the 110-question audit found',
          text: 'The corrected baseline recorded 45 passes, 57 failures and eight infrastructure errors. Across 65 questions, document recall fell from 91% before filtering to 41% afterward. We later changed how AURA handles borderline evidence. The original run didn’t record its version or settings, so we need a new run to measure the change.',
          href: 'https://github.com/AURA-Cloud-Web/AURA/pull/132',
        },
      },
    ],
  },
  {
    slug: 'sevak',
    categories: ['Backend', 'Databases'],
    tools: ['Java', 'Spring Boot', 'SQL', 'PostgreSQL', 'JDBC', 'React', 'TypeScript', 'JavaScript', 'Tailwind CSS', 'Docker', 'k6', 'REST APIs', 'Databases', 'Object-oriented programming'],
    title: 'SEVAK',
    cover: { day: '/art/sevak.webp', night: '/art/sevak-night.webp' },
    repo: 'madhavthesiya/sevak',
    placement: 'additional',
    summary: 'For this home services marketplace, I kept availability live and cut the provider ranking query from 2,334 ms to 8 ms on a million generated bookings.',
    intro: 'Two customers can see the same free slot before either confirms. Which parts of a booking system can afford to show old data?',
    description: 'How PostgreSQL prevents overlapping bookings in SEVAK and how a stored leaderboard speeds up provider rankings on one million generated bookings.',
    demo: { url: 'https://sevak-tau.vercel.app', label: 'Explore bookings' },
    sections: [
      {
        title: 'Two customers, one slot',
        text: 'I added a GiST exclusion constraint in PostgreSQL. When a booking is written, the database rejects overlapping active bookings for the same provider. One load run created 1,115 bookings and rejected 216 conflicting attempts, with no double bookings.',
        link: { label: 'Concurrent booking test', href: 'https://github.com/madhavthesiya/sevak/blob/ecb9e95e0fb26320dd67626de0c353ddbf3462b1/api/src/test/java/com/sevak/api/BookingConcurrencyTest.java' },
      },
      {
        title: 'What can wait 15 minutes',
        text: 'Customers can browse a slightly older ranking. I moved it into a materialized view refreshed every 15 minutes and verified that the live and stored queries returned identical rows. Availability still comes directly from active bookings.',
      },
      {
        title: 'Checking totals before speed',
        text: 'On generated data, the revenue query reported 2.3 times the total of successful payments. I checked the corrected query against those payments. I also reverted a rewrite that looked faster on a busy machine but ran 1.8× slower on a quiet rerun.',
      },
    ],
  },
  {
    slug: 'file-transfer',
    categories: ['Systems'],
    tools: ['C', 'Linux', 'POSIX sockets', 'epoll', 'TCP/IP', 'Concurrency', 'Docker', 'GitHub Actions', 'Networks', 'Operating systems'],
    title: 'Resumable File Transfer',
    repo: 'madhavthesiya/resumable-file-transfer',
    placement: 'dialog',
    summary: 'For a 24.2 MiB download with injected disconnects, our TCP client in C cut average data received from 498.4 MiB to 24.4 MiB by resuming at checkpoints.',
    intro: 'When is saving a checkpoint worth the cost? I led a six-person team, designed the wire protocol, integrated four implementations and built the benchmark harness.',
    sections: [
      {
        title: 'Resuming a download',
        text: 'The client saves progress after each 16 KiB chunk. On reconnect, the server checks the requested offset against the bytes it sent. The client verifies the completed file against the server’s checksum.',
      },
      {
        title: 'When checkpoints pay off',
        text: 'I injected disconnects per 16 KiB chunk. Checkpoints cost time on a clean connection. At a 0.1% disconnect chance per chunk, resume already finished sooner on average. At 0.2% it also led in average goodput. Averaging individual transfer rates gives a different comparison from averaging completion times.',
      },
      {
        title: 'Why I moved off localhost',
        text: 'Locally, threading looked like the bigger win. On three machines, one thread per client improved throughput 1.21× over single-threaded handling. In a separate test, eight parallel connections delivered 5.33× the throughput of one.',
        link: { label: 'Hardware experiments', href: 'https://github.com/madhavthesiya/resumable-file-transfer/blob/6db3d610df8822ec185db294c934a57c5cdffba8/docs/BENCHMARKS.md' },
      },
    ],
  },
  {
    slug: 'programming-club',
    categories: ['Backend', 'Databases'],
    tools: ['Java', 'Spring Boot', 'JPA', 'SQL', 'PostgreSQL', 'Next.js', 'Docker', 'REST APIs', 'Databases'],
    title: 'DAU Programming Club',
    repo: 'ProgrammingClub-DAU/website',
    placement: 'dialog',
    summary: 'I led a six-person team building DAU’s programming club platform. It tracks Codeforces and LeetCode activity and uses Codeforces solves to suggest daily practice.',
    intro: 'I led our six-person team building the club’s contests, leaderboards and daily practice tools. We wanted members to see what to work on after a contest.',
    demo: { url: 'https://programmingclubdau.vercel.app', label: 'Visit the club platform' },
    sections: [
      {
        title: 'Picking the next problem',
        text: 'The leaderboard tracks both Codeforces and LeetCode. For practice, we use Codeforces solves, ratings and tags to suggest up to ten problems daily. We prioritize weaker topics and fill gaps from other topics. We target a 40% to 70% estimated chance of solving each problem. Members can also retry unsolved problems.',
        link: { label: 'Selection logic', href: 'https://github.com/ProgrammingClub-DAU/website/blob/c0b042a6a7e9010d80c6d8522176d368fba503b7/backend/src/main/java/com/cpclub/backend/practice/service/PracticeSuggestionService.java' },
      },
      {
        title: 'Importing a member’s history',
        text: 'I batched database writes by page of 500 submissions and kept the first accepted submission per problem. Interrupted syncs can resume after a restart. A live import also waits for rate-limited Codeforces requests.',
      },
    ],
  },
  {
    slug: 'adamant',
    categories: ['Developer tools', 'Applied AI'],
    tools: ['Node.js', 'TypeScript', 'PostgreSQL', 'Docker', 'GitHub Actions'],
    title: 'Adamant',
    placement: 'dialog',
    summary: 'Adamant proposes fixes for failed CI checks. I built safeguards that replay failures, reject patches that hide them and verify the tested commit before an automatic merge.',
    intro: 'A green build means little if the same check would have passed before the change. My part of Adamant was deciding when an automated repair deserves a pull request.',
    sections: [
      {
        title: 'Establishing a baseline',
        text: 'For supported CI checks, the worker replays the failure in Docker on the unchanged commit before asking for a patch. If that replay passes, it reports the result and stops. If the replay can’t run, some jobs can continue using the failure log.',
      },
      {
        title: 'What a passing check proves',
        text: 'I wrote checks that reject patches that skip tests or weaken the workflow. The sandbox retests the candidate. For eligible CI repairs with automatic merging enabled, the worker checks the tested commit and the base branch again before merging.',
      },
    ],
  },
  {
    slug: 'threatlens',
    categories: ['Applied AI'],
    tools: ['Python', 'PostgreSQL', 'BM25', 'RAG', 'Data structures'],
    title: 'ThreatLens',
    repo: 'Shane07p/ThreatLens',
    placement: 'research',
    summary: 'Does following links between public records help a search system find better evidence? I built data import checks and the metrics our team will use to compare retrieval methods.',
    intro: 'Our team is studying threat intelligence questions that span several sources. We have data importers, graph traversal, vector and hybrid search, and scoring functions in place.',
    sections: [
      {
        title: 'Accounting for missing data',
        text: 'A missing link in the data can look like a failed search. I added counts for records that could not be connected so we can tell those cases apart.',
      },
      {
        title: 'Scoring the evidence',
        text: 'I measure how high relevant records rank, whether retrieved paths follow known relationships and what fraction of claims carry a citation. I check cited identifiers separately. Neither check proves that the text supports a claim.',
        link: { label: 'Metric definitions', href: 'https://github.com/Shane07p/ThreatLens/blob/c0be4c81565be739f250d7a36327eaae33ecbce6/src/threatlens/eval/metrics.py' },
      },
      {
        title: 'Next step',
        text: 'We’ll compare retrieval methods on the same held-out examples, changing one component at a time. We don’t have comparative results yet.',
      },
    ],
  },
]
