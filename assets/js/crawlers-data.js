/* Verified 2026 AI & Search Crawler Registry for CrawlSpec */
window.CRAWLSPEC_BOTS = [
  {
    token: "OAI-SearchBot",
    vendor: "OpenAI",
    role: "search",
    roleLabel: "AI Search Index",
    compliance: "Respected (~24h)",
    impact: "Controls visibility and citations in ChatGPT Search without affecting model training.",
    docUrl: "https://platform.openai.com/docs/bots"
  },
  {
    token: "ChatGPT-User",
    vendor: "OpenAI",
    role: "search",
    roleLabel: "Live User Fetcher",
    compliance: "User-triggered (may bypass robots.txt)",
    impact: "Fetches cited pages on demand when a ChatGPT user asks for live lookup.",
    docUrl: "https://platform.openai.com/docs/bots"
  },
  {
    token: "GPTBot",
    vendor: "OpenAI",
    role: "training",
    roleLabel: "Model Training",
    compliance: "Respected",
    impact: "Crawls content for OpenAI foundation model training. Blocking does not remove ChatGPT Search.",
    docUrl: "https://platform.openai.com/docs/bots"
  },
  {
    token: "Claude-SearchBot",
    vendor: "Anthropic",
    role: "search",
    roleLabel: "AI Search Index",
    compliance: "Respected",
    impact: "Indexes pages to surface accurate citations in Claude web search.",
    docUrl: "https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-web-and-how-can-site-owners-block-the-crawler"
  },
  {
    token: "Claude-User",
    vendor: "Anthropic",
    role: "search",
    roleLabel: "Live User Fetcher",
    compliance: "Respected",
    impact: "Fetches specific URLs in real time when Claude users ask questions requiring live retrieval.",
    docUrl: "https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-web-and-how-can-site-owners-block-the-crawler"
  },
  {
    token: "ClaudeBot",
    vendor: "Anthropic",
    role: "training",
    roleLabel: "Model Training",
    compliance: "Respected",
    impact: "Crawls public pages for Anthropic model training datasets.",
    docUrl: "https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-web-and-how-can-site-owners-block-the-crawler"
  },
  {
    token: "PerplexityBot",
    vendor: "Perplexity",
    role: "search",
    roleLabel: "AI Search Index",
    compliance: "Respected",
    impact: "Indexes full page content for Perplexity search citations (not used for pre-training).",
    docUrl: "https://docs.perplexity.ai/guides/crawlers"
  },
  {
    token: "Perplexity-User",
    vendor: "Perplexity",
    role: "search",
    roleLabel: "Live User Fetcher",
    compliance: "User-triggered (ignores robots.txt)",
    impact: "Visits pages dynamically for live user citations; WAF IP rules are required to block it.",
    docUrl: "https://docs.perplexity.ai/guides/crawlers"
  },
  {
    token: "Googlebot",
    vendor: "Google",
    role: "search",
    roleLabel: "Web & AI Overviews",
    compliance: "Respected",
    impact: "Controls indexing for Google Search and AI Overviews.",
    docUrl: "https://developers.google.com/search/docs/crawling-indexing/google-common-crawlers"
  },
  {
    token: "Google-Extended",
    vendor: "Google",
    role: "grounding",
    roleLabel: "Gemini & Vertex Token",
    compliance: "Control token (not a UA)",
    impact: "Controls Gemini training and non-Search grounding in Gemini Apps / Vertex AI.",
    docUrl: "https://developers.google.com/search/docs/crawling-indexing/google-common-crawlers"
  },
  {
    token: "Applebot-Extended",
    vendor: "Apple",
    role: "training",
    roleLabel: "Apple AI Token",
    compliance: "Control token (not a UA)",
    impact: "Controls Apple generative AI training without removing Siri or Spotlight search.",
    docUrl: "https://support.apple.com/en-us/120320"
  },
  {
    token: "Meta-WebIndexer",
    vendor: "Meta",
    role: "search",
    roleLabel: "AI Search Index",
    compliance: "Respected",
    impact: "Indexes web pages for Meta AI search results and citations.",
    docUrl: "https://developers.facebook.com/docs/sharing/webmasters/web-crawlers"
  },
  {
    token: "Meta-ExternalAgent",
    vendor: "Meta",
    role: "training",
    roleLabel: "Model Training",
    compliance: "Respected (24h cache)",
    impact: "Crawls content for Meta AI model training and direct product indexing.",
    docUrl: "https://developers.facebook.com/docs/sharing/webmasters/web-crawlers"
  },
  {
    token: "Bingbot",
    vendor: "Microsoft",
    role: "search",
    roleLabel: "Web & Copilot Index",
    compliance: "Respected",
    impact: "Powers Microsoft Bing search and Copilot web grounding.",
    docUrl: "https://www.bing.com/webmasters/help/which-crawlers-does-bing-use-8c184ec0"
  }
];
