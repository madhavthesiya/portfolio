# Madhav Thesiya's portfolio

[![Madhav Thesiya, software engineering student and competitive programmer](public/portfolio-preview.jpg)](https://madhavthesiya.pages.dev/)

**Live site: [madhavthesiya.pages.dev](https://madhavthesiya.pages.dev/)**

I build low-latency systems, backends and applied AI tools. The site has case studies of my projects, the benchmarks behind them and my programming contest history.

## Projects on the site

| Project | What it is | Built with |
|---|---|---|
| [Kosh](https://madhavthesiya.pages.dev/projects/kosh/) | A Redis-compatible key-value server | C++17, epoll |
| [NSE Matching Engine](https://madhavthesiya.pages.dev/projects/nse/) | An order matching engine checked against real exchange trades | C++20, UDP multicast |
| [ShunyaLink](https://madhavthesiya.pages.dev/projects/shunyalink/) | A link shortener that keeps checking links for phishing | Spring Boot, PostgreSQL, Redis |
| [AURA](https://madhavthesiya.pages.dev/projects/aura/) | A university assistant that cites its sources | LangGraph, Pinecone, FastAPI |
| [SEVAK](https://madhavthesiya.pages.dev/projects/sevak/) | A home services marketplace that can't double book, with an AI agent that can't act alone | Spring Boot, PostgreSQL, React, Python |

The home page also covers Resumable File Transfer, the DAU Programming Club platform, Sanjeevani and my current research.

## How it works

- **Stack:** React, TypeScript and Vite, with hand-written CSS and no UI library.
- **Content:** project text lives in [`src/content.ts`](src/content.ts), and benchmark figures in [`src/Benchmarks.tsx`](src/Benchmarks.tsx). Most figures link to the record of how they were measured.
- **Live activity:** a [GitHub Actions workflow](.github/workflows/refresh.yml) runs every six hours. It collects contest ratings, solved problems and GitHub activity into `src/activity.json`, then tests and builds the site before saving.
- **Link previews:** the build writes a separate HTML page for each case study, so shared links show the right title and image.
- **Hosting:** Cloudflare Pages deploys every push to `main`.

## Run it locally

You need Node.js 24.

```bash
npm ci
npm run dev
```

`npm run dev` and `npm run build` update the activity data first. To run the tests, use `node --test`.

## Contact

[LinkedIn](https://www.linkedin.com/in/madhavthesiya) · [GitHub](https://github.com/madhavthesiya) · [madhavthesiya07@gmail.com](mailto:madhavthesiya07@gmail.com)
