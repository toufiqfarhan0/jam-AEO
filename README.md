# CrawlSpec

Open-source (MIT) browser workbench for Answer Engine Optimization technical hygiene:

- **AI Crawler `robots.txt` Linter & Builder:** Evaluates 14 AI search, live retrieval, and training bots (`OAI-SearchBot`, `ChatGPT-User`, `GPTBot`, `Claude-SearchBot`, `Claude-User`, `ClaudeBot`, `PerplexityBot`, `Perplexity-User`, `Googlebot`, `Google-Extended`, `Applebot-Extended`, `Meta-WebIndexer`, `Meta-ExternalAgent`, `Bingbot`), flags accidental wildcard blocks, and exports `robots.txt`.
- **`llms.txt` Spec Builder & Token Estimator:** Generates and validates Markdown files against the `llmstxt.org` v2.1 specification with word/token estimates.
- **HTML AI-Readability Inspector:** Parses raw HTML source to verify metadata, canonical tags, `noindex`/`nosnippet`, JSON-LD schema syntax, heading hierarchy, and static text vs. empty JS shell risks.

## Local Development & End-to-End Tests

```bash
npm install
npm test
```

## OpenAEO Audit Proof

The `aeo/` directory contains the OpenAEO brand profile (`aeo/brand.json`), frozen buyer/category prompt set (`aeo/prompts.md`), multi-engine paste pack (`aeo/paste-pack.md`), and local technical site-check output (`aeo/site-check.json`).

## License

MIT
