type Link = { label: string; href: string }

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
    link?: Link | Link[]
    audit?: { title: string; text: string; href: string }
  }[]
  repo: string
  demo?: { url: string; label: string }
  video?: { url: string; length: string }
}

export type Study = ProjectInfo & {
  placement: 'featured' | 'additional'
  cover: { day: string; night: string }
  description: string
  role?: string
}

export type Project = Study | (ProjectInfo & { placement: 'dialog' | 'research'; cover?: never })

const resumeId = '1mKPEDM6XPiRPFPnKwPCZdZzkkjHU4xbu'
export const profile = {
  name: 'Madhav Thesiya',
  intro: 'I’m a software engineering student and competitive programmer building low-latency systems, backends and applied AI tools.',
  email: 'madhavthesiya07@gmail.com',
  resume: 'https://drive.google.com/file/d/' + resumeId + '/view?usp=sharing',
  download: 'https://drive.usercontent.google.com/download?id=' + resumeId + '&export=download',
  links: [
    { label: 'GitHub', href: 'https://github.com/madhavthesiya' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/madhavthesiya' },
  ],
  bio: 'I study Information and Communication Technology at Dhirubhai Ambani University (formerly DA-IICT). I graduate in 2028.',
  clubs: [
    { name: 'Programming Club', logo: '/icons/programming-club.jpg', role: 'Associate core member', dates: 'Aug 2025–present', text: 'I co-organized 10 contests, set and tested problems, and led a team of six building the club’s practice platform. It serves over 150 students. I also helped run events for over 200 participants, mentored juniors and prepared assessments for over 250 students.' },
    { name: 'Quant Club', logo: '/icons/quant-club.jpg', role: 'Founding core member', dates: 'Oct 2026–present', text: 'I helped launch the club with an opening session for over 180 attendees and organized an alumni talk on careers in quantitative finance.' },
  ],
}

export const projects: Project[] = [
  {
    slug: 'kosh',
    role: 'Solo project',
    categories: ['Systems', 'Databases'],
    tools: ['C++', 'Linux', 'epoll', 'Concurrency', 'TCP/IP', 'Data structures', 'Operating systems', 'Docker', 'GitHub Actions'],
    title: 'Kosh',
    cover: { day: '/art/kosh.webp', night: '/art/kosh-night.webp' },
    repo: 'madhavthesiya/kosh',
    video: { url: 'https://youtu.be/WtDxnOUFpXs', length: '75-second' },
    placement: 'featured',
    summary: 'I built a Redis-compatible server in C++17. It handled 2.1 million pipelined GETs per second on four laptop cores and beat Redis 7 on one core in all 24 paired runs.',
    intro: 'One client can request keys owned by several threads. How do you run those commands in parallel and still return the replies in order?',
    description: 'How Kosh routes commands between threads, preserves reply order, survives a kill and measures latency under load on a Redis-compatible C++17 server.',
    sections: [
      {
        title: 'Keeping replies in order',
        text: 'I keep each connection on one thread and send commands to the threads that own their keys through lock-free queues. Each reply gets a numbered slot. The connection reads those slots in order, even when the second command finishes first.',
        link: { label: 'Reply ordering tests', href: 'https://github.com/madhavthesiya/kosh/blob/5496961b913954ba690c7623bcd09879e7f2f96f/tests/integration/test_threads.py' },
      },
      {
        title: 'Where scaling stopped',
        text: 'On four cores, giving each thread its own keys gave me 1.74× the GET throughput of the same server behind one lock. Four separate Redis processes still led, at 2.52 million GETs per second to 2.10 million. They skip the cost of passing work between threads, but the client has to split the keys itself.',
      },
      {
        title: 'What native Linux changed',
        text: 'I first ran these benchmarks under WSL2. Then I booted the same laptop into Ubuntu, committed the rules for the comparison and measured again. The lead over Redis 7 held. My 1.40× lead over Redis 8 on GET shrank to 1.08× while Kosh had the faster clock, so I no longer claim it.',
        link: { label: 'Native Linux results', href: 'https://github.com/madhavthesiya/kosh/blob/5496961b913954ba690c7623bcd09879e7f2f96f/bench/results/native-linux/README.md' },
      },
      {
        title: 'Why one thread is the default',
        text: 'Under WSL2 at 20,000 requests/s, p99 latency rose from 1.47 ms on one core to 2.28 ms on four. Passing work between threads costs time. It also complicates atomic writes, so Kosh refuses transactions that span key owners.',
      },
      {
        title: 'What a reply promises',
        text: 'Kosh replies to a write only after its log record reaches the operating system. It batches the records from each pass of the event loop into one system call. Tests kill the server while clients write, then check every acknowledged write. A power cut can still lose about a second of writes under the default once-a-second sync.',
        link: { label: 'Crash tests', href: 'https://github.com/madhavthesiya/kosh/blob/5496961b913954ba690c7623bcd09879e7f2f96f/tests/integration/test_shard_aof.py' },
      },
      {
        title: 'Shrinking each key',
        text: 'Each key used to take four allocations and 312 bytes. I moved it into one allocation and wrote a hash table that grows a few buckets at a time. At 800,000 keys it now takes 113 bytes per key, and Redis takes 120. At one million, midway through growing, it takes 124 to Redis’s 116.',
        link: { label: 'Memory measurements', href: 'https://github.com/madhavthesiya/kosh/blob/5496961b913954ba690c7623bcd09879e7f2f96f/bench/results/after-memory-fixes/README.md' },
      },
      {
        title: 'A pause the benchmark missed',
        text: 'I paused Redis for one second in two separate runs. The memtier client stopped sending while it waited for replies and reported 1.43 ms p99. My load generator timed requests from their scheduled start and measured 713 ms p99. I ran each tool once.',
        link: { label: 'Pause experiment', href: 'https://github.com/madhavthesiya/kosh/blob/5496961b913954ba690c7623bcd09879e7f2f96f/bench/results/open-loop/README.md' },
      },
    ],
  },
  {
    slug: 'nse',
    role: 'Solo project',
    categories: ['Systems'],
    tools: ['C++', 'Python', 'Linux', 'CMake', 'UDP multicast', 'TCP/IP', 'Concurrency', 'Data structures', 'Object-oriented programming', 'Networks', 'GitHub Actions'],
    title: 'NSE Matching Engine',
    cover: { day: '/art/nse.webp', night: '/art/nse-night.webp' },
    repo: 'madhavthesiya/nse-matching-replica',
    video: { url: 'https://youtu.be/m0761fsswmA', length: '72-second' },
    placement: 'featured',
    summary: 'My C++20 engine reproduced all 344 opening prices, 98.55% of equity trades and all 1,384 derivatives trades in NSE’s 10 April 2024 sample.',
    intro: 'Given the incoming orders, could I reproduce the trades that India’s National Stock Exchange recorded at market open?',
    description: 'Replaying an NSE opening auction and continuous trading in C++20, with per-order checks, multi-leg matching rules, a multicast feed and engine-only timing results.',
    sections: [
      {
        title: 'Checking the order book',
        text: 'I first applied NSE’s recorded trades to verify that the books stayed consistent. Then I replayed the orders, let my engine decide the trades and compared each fill with the exchange record. A separate Python version reaches the same results.',
        link: { label: 'Replay results', href: 'https://github.com/madhavthesiya/nse-matching-replica/blob/170e3ea765d199ad6224fa95ad4574dbd8e1d2cb/README.md#results' },
      },
      {
        title: 'What one mismatch means',
        text: 'Once a stock’s book diverges, later trades in that stock stop contributing to the strict match count. That explains why a gap of 222 equity trades can appear even when the separate check that resynchronizes the book finds just one order event with different fills.',
      },
      {
        title: 'Where I needed a hint',
        text: 'NSE cancels an order that would trade against its own client, but the public files don’t identify clients. I infer those cases from cancellations NSE logged within 0.3 ms, which removes 41 orders. Without that rule, the strict equity match falls from 98.55% to 78.24%.',
        link: { label: 'Self-trade evidence', href: 'https://github.com/madhavthesiya/nse-matching-replica/blob/170e3ea765d199ad6224fa95ad4574dbd8e1d2cb/docs/rules/self-trade-prevention.md' },
      },
      {
        title: 'A rule the data disproved',
        text: 'I expected multi-leg orders to fill completely or expire. Of 4,714 orders, only 41 traded. Six filled completely and 35 filled partially. Trading whole lots in the ratio specified by each order fit every observed fill in this sample.',
        link: { label: 'Multi-leg hypotheses', href: 'https://github.com/madhavthesiya/nse-matching-replica/blob/170e3ea765d199ad6224fa95ad4574dbd8e1d2cb/docs/rules/multi-leg-orders.md' },
      },
      {
        title: 'How hidden orders queue',
        text: 'An iceberg order shows only part of its quantity at a time. My first model disagreed with 46 fills, so I traced the failures through the raw records. Each new slice joins the back of the queue, and a large fill never carries over into the next slice. None of the 2,270 fills breaks the final rule.',
        link: { label: 'Iceberg evidence', href: 'https://github.com/madhavthesiya/nse-matching-replica/blob/170e3ea765d199ad6224fa95ad4574dbd8e1d2cb/docs/rules/disclosed-quantity.md' },
      },
      {
        title: 'Removing allocations',
        text: 'I pooled orders, indexed them by ID and kept price levels in a sorted array. Heap allocations in a warmed replay fell from 300,068 to zero. A regression test checks that the book still replays the workload without allocating.',
      },
      {
        title: 'Rebuilding books after packet loss',
        text: 'I publish the engine’s output in NSE’s multicast format on two lines. The receiver takes the first copy of each message and requests anything missing over TCP. It rebuilt every book in 54 of 54 loopback runs, with up to 50% loss per line. Delay grew first: p99 rose from 3.8 ms at 1% loss to 671 ms at 5% without snapshots.',
        link: { label: 'Feed and recovery results', href: 'https://github.com/madhavthesiya/nse-matching-replica/blob/170e3ea765d199ad6224fa95ad4574dbd8e1d2cb/docs/stages/stage-4-feed.md' },
      },
    ],
  },
  {
    slug: 'shunyalink',
    role: 'Solo project',
    categories: ['Backend', 'Databases'],
    tools: ['Java', 'Spring Boot', 'Redis', 'PostgreSQL', 'Next.js', 'TypeScript', 'Docker', 'GitHub Actions', 'Render', 'k6', 'REST APIs', 'Databases'],
    title: 'ShunyaLink',
    repo: 'madhavthesiya/shunyalink',
    placement: 'featured',
    cover: { day: '/art/shunyalink.webp', night: '/art/shunyalink-night.webp' },
    summary: 'ShunyaLink manages short links, QR codes and bio pages. LinkGuard keeps checking destinations after sharing, so a link can be stopped even after its QR code is printed.',
    intro: 'A printed QR code can outlive the website it points to. What happens if that site changes hands and starts sending visitors somewhere dangerous?',
    description: 'Inside ShunyaLink’s background destination checks, shared access rules, database outage tests and the evaluation that shaped LinkGuard’s review policy.',
    demo: { url: 'https://shunyalink.madhavv.me', label: 'Try ShunyaLink' },
    video: { url: 'https://www.youtube.com/watch?v=3wk2gObJ3wY', length: '75-second' },
    sections: [
      {
        title: 'One decision for every visit',
        text: 'Owners can set expiry dates and passwords, track clicks and share links on bio pages or coding profiles. I use one access check for redirects, previews, password pages and bio pages. Even a valid password can’t open a blocked link.',
      },
      {
        title: 'When a check finishes late',
        text: 'Redis caches the destination and access rules. A PostgreSQL queue handles reviews separately. If the destination changes during a check, the worker discards its result. If a worker stops, another can take over when its lease expires.',
        link: { label: 'Queue integration tests', href: 'https://github.com/madhavthesiya/shunyalink/blob/3c25617566a8df1ea423b35d889e84400f3642d9/backend/src/test/java/com/shunyalink/safety/job/ScanQueueIntegrationTest.java' },
      },
      {
        title: 'When the database stops answering',
        text: 'I paused PostgreSQL in a test. The first visit to a cached link waited about five seconds. The next seven took 11 to 56 ms because the server stops asking the database for 15 seconds after a failure. Blocked links stayed blocked, and other requests got a 503 telling them when to retry.',
        link: { label: 'Outage measurements', href: 'https://github.com/madhavthesiya/shunyalink/blob/3c25617566a8df1ea423b35d889e84400f3642d9/docs/linkguard/failures.md' },
      },
      {
        title: 'Why I reran the test',
        text: 'The first round suggested LinkGuard reduced warm throughput by 34%. The first build sped up during its runs. I reversed the build order and repeated the test. The difference shrank below normal variation between runs. The cause of the initial slowdown is still unclear.',
      },
      {
        title: 'Why the AI check is off',
        text: 'On a held-out set, Safe Browsing and URL rules flagged 87 of 349 harmful links and none of 364 ordinary links. Asking AI about ambiguous cases raised those counts to 137 and four. The 1.1 percentage-point increase in false alarms exceeded my one-point limit, so I left AI off. A flag can send a link for review.',
        link: { label: 'Evaluation and decision', href: 'https://github.com/madhavthesiya/shunyalink/blob/3c25617566a8df1ea423b35d889e84400f3642d9/docs/adr/0061-ai-off-and-a-flag-only-holds-for-review.md' },
      },
      {
        title: 'Deploys that undo themselves',
        text: 'After a deploy, a smoke test waits for the new commit, checks its health and follows a real redirect. If any step fails, the previous version is restored. I also test the previous release’s queries against the new schema, so a rollback still blocks dangerous links.',
        link: { label: 'Deployment decision', href: 'https://github.com/madhavthesiya/shunyalink/blob/3c25617566a8df1ea423b35d889e84400f3642d9/docs/adr/0045-render-free-with-ghcr.md' },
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
    role: 'Solo project',
    categories: ['Backend', 'Databases', 'Applied AI'],
    tools: ['Java', 'Spring Boot', 'PostgreSQL', 'SQL', 'Python', 'FastAPI', 'JDBC', 'React', 'TypeScript', 'JavaScript', 'Tailwind CSS', 'Docker', 'GitHub Actions', 'Render', 'k6', 'REST APIs', 'Databases', 'Object-oriented programming'],
    title: 'SEVAK',
    cover: { day: '/art/sevak.webp', night: '/art/sevak-night.webp' },
    repo: 'madhavthesiya/sevak',
    placement: 'additional',
    summary: 'In this home services marketplace, PostgreSQL rejects double bookings and keeps each user’s data private. Its AI agent can prepare changes, but only the customer can confirm them. I cut the provider ranking query from 2,334 ms to 8 ms on a million generated bookings.',
    intro: 'Two customers can see the same free slot before either confirms. Which parts of a booking system can afford to show old data?',
    description: 'How PostgreSQL prevents overlapping bookings and isolates user data in SEVAK, and how its AI agent prepares changes that only the customer can confirm.',
    demo: { url: 'https://sevak-tau.vercel.app', label: 'Explore bookings' },
    video: { url: 'https://youtu.be/qXNYFiKca90', length: '71-second' },
    sections: [
      {
        title: 'Two customers, one slot',
        text: 'I added a GiST exclusion constraint in PostgreSQL. When a booking is written, the database rejects overlapping active bookings for the same provider. Across two load runs with 50 virtual users, it accepted 1,226 bookings and refused 16 for slots another user had just taken. A query afterward found no overlaps.',
        link: { label: 'Concurrent booking test', href: 'https://github.com/madhavthesiya/sevak/blob/35ea9f6ca05c01fe5d80b279072f7697e003be91/api/src/test/java/com/sevak/api/BookingConcurrencyTest.java' },
      },
      {
        title: 'An AI agent that can’t act alone',
        text: 'Customers can ask in English or Hinglish to move, cancel or make a booking. The agent can only prepare the change. It runs when the customer presses the button on a card. I wrote 100 test cases before the prompt and graded them by comparing the database before and after each chat. The agent passed 38 of the 40 cases it had never seen. A version that was only told to ask first skipped asking in 2 of the 17 chats that changed something.',
        link: [
          { label: 'Results and failures', href: 'https://github.com/madhavthesiya/sevak/blob/e6c2bf66dcdf6e7e5ff4eac6605bd13b8b858eb1/agent/evals/README.md' },
          { label: '81-second agent video', href: 'https://youtu.be/zWvF3fI9-Wg' },
        ],
      },
      {
        title: 'A deadlock the tests found',
        text: 'Two overlapping bookings for one provider could wait on each other until PostgreSQL aborted one. Each booking now takes a lock for its provider first. A request that waits longer than two seconds gets a 503, and the customer can retry with the same key without booking twice.',
        link: { label: 'Race tests', href: 'https://github.com/madhavthesiya/sevak/blob/35ea9f6ca05c01fe5d80b279072f7697e003be91/api/src/test/java/com/sevak/api/ApiConcurrencyTest.java' },
      },
      {
        title: 'Keeping each user’s rows private',
        text: 'The API connects as a database role that must obey row-level security. Policies on 17 tables return only the caller’s rows, even if a query forgets its customer filter. The API refuses to start with a role that could skip them. This adds 0.3 to 0.8 ms to a typical private screen.',
        link: { label: 'Row-level security decision', href: 'https://github.com/madhavthesiya/sevak/blob/35ea9f6ca05c01fe5d80b279072f7697e003be91/docs/adr/0008-row-level-security.md' },
      },
      {
        title: 'What can wait 15 minutes',
        text: 'Customers can browse a slightly older ranking. I moved it into a materialized view refreshed every 15 minutes and verified that the live and stored queries returned identical rows. Availability still comes directly from active bookings.',
      },
      {
        title: 'Checking totals before speed',
        text: 'On generated data, the revenue query reported 2.3 times the total of successful payments. I checked the corrected query against those payments. I also reverted a rewrite that looked faster on a busy machine but ran 1.8× slower on a quiet rerun.',
      },
      {
        title: 'Correcting my own load test',
        text: 'I once reported 216 rejected slot conflicts. The script counted every 409 response and reused retry keys between runs, so many of those weren’t conflicts. I gave each run new keys, counted each kind of 409 separately and replaced the figure.',
        link: { label: 'Load test and correction', href: 'https://github.com/madhavthesiya/sevak/blob/35ea9f6ca05c01fe5d80b279072f7697e003be91/docs/BENCHMARKS.md#load-test' },
      },
    ],
  },
  {
    slug: 'file-transfer',
    categories: ['Systems'],
    tools: ['C', 'Linux', 'POSIX sockets', 'epoll', 'TCP/IP', 'Concurrency', 'Docker', 'GitHub Actions', 'Networks', 'Operating systems'],
    title: 'Resumable File Transfer',
    repo: 'madhavthesiya/resumable-file-transfer',
    video: { url: 'https://youtu.be/OrVb5daHLWg', length: '75-second' },
    placement: 'dialog',
    summary: 'For a 24.2 MiB download with injected disconnects, our TCP client in C cut average data received from 498.4 MiB to 24.4 MiB by resuming at checkpoints.',
    intro: 'When is saving a checkpoint worth the cost? I led a six-person team, designed the wire protocol, integrated four implementations and built the benchmark harness.',
    sections: [
      {
        title: 'Resuming a download',
        text: 'The client saves a checkpoint every 64 KiB and at the end of each file. On reconnect, the server never resumes past the bytes it actually sent, whatever the client claims. The client verifies each completed file against the server’s checksum.',
        link: { label: 'Protocol', href: 'https://github.com/madhavthesiya/resumable-file-transfer/blob/a18282b9f44639bffef057aec7443a0c3b1213e8/docs/PROTOCOL.md' },
      },
      {
        title: 'When checkpoints pay off',
        text: 'I injected disconnects per 16 KiB chunk. Checkpoints cost time on a clean connection. At a 0.1% disconnect chance per chunk, resume already finished sooner on average. At 0.2% it also led in average goodput. Much of that gap is waiting to reconnect. With the waits removed, the times were 6.0 s and 1.3 s.',
      },
      {
        title: 'Why I moved off localhost',
        text: 'Locally, threading looked like the bigger win. Over Wi-Fi, one thread per client improved throughput 1.21× over single-threaded handling. In a separate test, eight parallel connections delivered 5.33× the throughput of one. Testing on a single laptop would have led me to the wrong conclusion twice.',
        link: { label: 'Hardware experiments', href: 'https://github.com/madhavthesiya/resumable-file-transfer/blob/a18282b9f44639bffef057aec7443a0c3b1213e8/docs/BENCHMARKS.md' },
      },
      {
        title: 'Measurements I had to fix',
        text: 'One comparison looked 12× faster because the first run read from disk and the second from memory. Another run reported a negative duration when the system clock stepped backward. I added warm-up transfers, repeated runs and a monotonic clock, and kept the biased results in the repository.',
        link: { label: 'Four measurement errors', href: 'https://github.com/madhavthesiya/resumable-file-transfer/blob/a18282b9f44639bffef057aec7443a0c3b1213e8/docs/FINDINGS.md' },
      },
      {
        title: 'Testing bytes from strangers',
        text: 'CI runs 442 checks, three sanitizers and a fuzzer against the code that parses network input. Across 392 recorded benchmark runs, the clients verified 2.9 million files without a checksum mismatch. The transfer has no encryption or login, so I wouldn’t use it on an open network.',
      },
    ],
  },
  {
    slug: 'programming-club',
    categories: ['Backend', 'Databases'],
    tools: ['Java', 'Spring Boot', 'JPA', 'SQL', 'PostgreSQL', 'Next.js', 'Docker', 'GitHub Actions', 'Render', 'REST APIs', 'Databases'],
    title: 'DAU Programming Club',
    repo: 'ProgrammingClub-DAU/website',
    placement: 'dialog',
    summary: 'I led a six-person team building DAU’s programming club platform for 150+ members. It tracks Codeforces and LeetCode activity and uses Codeforces solves to suggest daily practice.',
    intro: 'I led our six-person team building the club’s contests, leaderboards and daily practice tools. We wanted members to see what to work on after a contest.',
    demo: { url: 'https://programmingclubdau.vercel.app', label: 'Visit the club platform' },
    video: { url: 'https://youtu.be/M8xdEQbVYe4', length: '68-second' },
    sections: [
      {
        title: 'Picking the next problem',
        text: 'The leaderboard tracks both Codeforces and LeetCode. For practice, we use Codeforces solves, ratings and tags to suggest up to ten problems daily. We prioritize weaker topics and fill gaps from other topics. We target a 40% to 70% estimated chance of solving each problem. Members can also retry unsolved problems.',
        link: { label: 'Selection logic', href: 'https://github.com/ProgrammingClub-DAU/website/blob/97ec3af81c402086bbe72fdbf1c49c2edf0c5d8a/backend/src/main/java/com/cpclub/backend/practice/service/PracticeSuggestionService.java' },
      },
      {
        title: 'Importing a member’s history',
        text: 'I batched database writes by page of 500 submissions and kept the first accepted submission per problem. Interrupted syncs can resume after a restart. A live import also waits for rate-limited Codeforces requests.',
      },
      {
        title: 'Two accounts, one history',
        text: 'If a member changed their handle during a sync, solves from the old account could land under the new one. The first sync could also start before the new handle was saved. I now queue it after the save commits and lock the member’s row to recheck the handle before storing each page.',
        link: { label: 'Handle check', href: 'https://github.com/ProgrammingClub-DAU/website/blob/97ec3af81c402086bbe72fdbf1c49c2edf0c5d8a/backend/src/main/java/com/cpclub/backend/user/service/HandleGuard.java' },
      },
      {
        title: 'Sign-in on a 512 MB server',
        text: 'Sign-in failed in production even though the Java heap had room. The API had reached its 96 MB limit for class metadata. I raised that to 160 MB, mostly by shrinking the heap and code cache. The process now exits when it runs out of memory, so the host restarts it.',
        link: { label: 'Memory budget', href: 'https://github.com/ProgrammingClub-DAU/website/blob/97ec3af81c402086bbe72fdbf1c49c2edf0c5d8a/backend/Dockerfile' },
      },
    ],
  },
  {
    slug: 'sanjeevani',
    categories: ['Developer tools', 'Applied AI'],
    tools: ['TypeScript', 'Node.js', 'PostgreSQL', 'Docker', 'GitHub Actions', 'LangGraph', 'React'],
    title: 'Sanjeevani',
    repo: 'madhavthesiya/sanjeevani',
    video: { url: 'https://youtu.be/AYAkHeB_zH4', length: '72-second' },
    placement: 'dialog',
    summary: 'Sanjeevani proposes fixes for failed CI checks. I built the safeguards that decide which ones merge, cutting bad merges from 43 of 43 to 6 of 43 in a scripted benchmark.',
    intro: 'A test can pass because the bug is fixed or because the test got weaker. My part was deciding when an automated repair can merge. I maintain Sanjeevani as a fork of Adamant, our ten-person course project.',
    sections: [
      {
        title: 'Establishing a baseline',
        text: 'For supported CI checks, the worker replays the failure in Docker on the unchanged commit before asking for a patch. Tests run without network access. If that replay passes, it reports the result and stops. If the replay can’t run, some jobs can continue using the failure log.',
      },
      {
        title: 'Refusing patches that hide a failure',
        text: 'I wrote a policy that rejects a patch if it skips or deletes tests, silences lint checks or edits the CI configuration. Its 32 tests include 11 legitimate edits it must allow, such as correcting an expected value or renaming a test.',
        link: { label: 'Patch policy', href: 'https://github.com/madhavthesiya/sanjeevani/blob/a4253d2a42e8b6a01a22eef3a1211c9834d3956e/server/agent/patch-policy.ts' },
      },
      {
        title: 'Taking the fix away',
        text: 'Before merging, the worker reruns the failing check three times without the patch and three times with it. The original tests must also pass with only the code change applied. It holds a patch for review if the test is flaky, the patch undoes a recent commit or the code copies a value from the test.',
        link: { label: 'Cause check', href: 'https://github.com/madhavthesiya/sanjeevani/blob/a4253d2a42e8b6a01a22eef3a1211c9834d3956e/docs/cause-check.md' },
      },
      {
        title: 'What still gets through',
        text: 'I wrote 70 repairs that all turn a failing build green. Of the 43 that shouldn’t merge, six still do because they hide a hard-coded answer behind a range or a common value. One of the 17 good repairs is held. The cases are synthetic, so they show which mistakes get through and not how often a model makes them.',
      },
      {
        title: 'Merging the tested commit',
        text: 'The worker records the commit it tested and passes that commit to GitHub’s merge API. If someone pushes to the branch in the meantime, GitHub refuses the merge.',
        link: { label: 'Merge guard', href: 'https://github.com/madhavthesiya/sanjeevani/blob/a4253d2a42e8b6a01a22eef3a1211c9834d3956e/server/worker/github.ts' },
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
