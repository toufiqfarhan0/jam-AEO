import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright-core";

const ROOT = process.cwd();
const SCREENSHOT_DIR = path.join(ROOT, ".impeccable", "review");
fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml"
};

function startStaticServer() {
  const server = http.createServer((req, res) => {
    const reqPath = (req.url || "/").split("?")[0];
    let filePath = path.join(ROOT, reqPath === "/" ? "index.html" : reqPath);
    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
      filePath = path.join(filePath, "index.html");
    }
    if (!filePath.startsWith(ROOT) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
    fs.createReadStream(filePath).pipe(res);
  });

  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

function findBrowserExecutable() {
  const candidates = [
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error("No local Chrome or Edge binary found");
}

async function run() {
  const { server, baseUrl } = await startStaticServer();
  const executablePath = findBrowserExecutable();
  const browser = await chromium.launch({ executablePath, headless: true });

  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];

  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      acceptDownloads: true
    });
    const page = await context.newPage();

    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => pageErrors.push(err.message));
    page.on("response", (resp) => {
      if (resp.status() >= 400) {
        failedRequests.push(`${resp.status()} ${resp.url()}`);
      }
    });

    // 1. Check all pages load cleanly and have zero overflow on desktop
    const routes = ["/", "/ai-crawlers.html", "/guides/llms-txt-guide.html", "/compare.html", "/pricing/"];
    for (const route of routes) {
      await page.goto(`${baseUrl}${route}`, { waitUntil: "networkidle" });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
      assert.equal(overflow, false, `Horizontal overflow detected on desktop for ${route}`);
      const h1Count = await page.locator("h1").count();
      assert.equal(h1Count, 1, `Expected single H1 on ${route}`);
    }

    // Check machine-readable root files
    for (const asset of ["/robots.txt", "/sitemap.xml", "/llms.txt"]) {
      const res = await page.request.get(`${baseUrl}${asset}`);
      assert.equal(res.status(), 200, `${asset} did not return 200`);
    }

    // 2. Desktop Hero & Header geometry checks on /
    await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
    const headerHeight = await page.locator(".site-header").evaluate((el) => el.getBoundingClientRect().height);
    assert.ok(headerHeight <= 80, `Header height ${headerHeight}px exceeds 80px`);

    const heroCheck = await page.evaluate(() => {
      const h1 = document.getElementById("hero-title").getBoundingClientRect();
      const cta = document.getElementById("heroRunSample").getBoundingClientRect();
      return { h1Top: h1.top, ctaBottom: cta.bottom, vh: window.innerHeight };
    });
    assert.ok(heroCheck.ctaBottom <= heroCheck.vh, "Primary CTA must fit inside initial 1440x900 desktop viewport");

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "desktop.png"), fullPage: true });
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "desktop-fold.png"), fullPage: false });

    // 3. Tab 1: robots.txt Linter & Builder E2E
    assert.equal(await page.locator("#robotsBotList .bot-row").count(), 14, "Expected 14 AI/Search bots");
    assert.match(await page.locator("#robotsAlert").textContent(), /AI search retrieval crawlers are allowed/);

    await page.click("[data-robots-preset='accidentalBlock']");
    assert.match(await page.locator("#robotsAlert").textContent(), /Blocked AI search bots:/);

    await page.click("[data-robots-preset='searchOnly']");
    const toggleBtn = page.locator("[data-toggle-bot='GPTBot']");
    assert.equal(await toggleBtn.textContent(), "Allow /");
    await toggleBtn.click();
    assert.match(await page.locator("#robotsInput").inputValue(), /User-agent: GPTBot\s+Allow: \//);

    // Empty state
    await page.fill("#robotsInput", "");
    assert.match(await page.locator("#robotsSummary").textContent(), /Empty input/);

    // Restore clean preset & test download
    await page.click("[data-robots-preset='searchOnly']");
    const [robotsDownload] = await Promise.all([
      page.waitForEvent("download"),
      page.click("#robotsDownloadBtn")
    ]);
    assert.equal(robotsDownload.suggestedFilename(), "robots.txt");

    // 4. Tab 2: llms.txt Builder & Validator E2E
    await page.click("#tab-llms");
    await page.waitForSelector("#panel-llms:not([hidden])");
    assert.match(await page.locator("#llmsStats").textContent(), /Spec valid/);

    await page.fill("#llmsTitle", "Acme Docs");
    assert.match(await page.locator("#llmsRawInput").inputValue(), /^# Acme Docs/);

    const initialRowCount = await page.locator("#llmsRows .llms-link-row").count();
    await page.click("#llmsAddRowBtn");
    assert.equal(await page.locator("#llmsRows .llms-link-row").count(), initialRowCount + 1);

    await page.click("[data-remove-row='0']");
    assert.equal(await page.locator("#llmsRows .llms-link-row").count(), initialRowCount);

    // Invalid raw markdown check
    await page.fill("#llmsRawInput", "Not an H1\n- plain broken bullet");
    assert.match(await page.locator("#llmsStats").textContent(), /Spec errors/);

    // Download llms.txt
    await page.fill("#llmsTitle", "CrawlSpec");
    const [llmsDownload] = await Promise.all([
      page.waitForEvent("download"),
      page.click("#llmsDownloadBtn")
    ]);
    assert.equal(llmsDownload.suggestedFilename(), "llms.txt");

    // 5. Tab 3: HTML AI-Readability Inspector E2E (also keyboard arrow navigation)
    await page.focus("#tab-llms");
    await page.keyboard.press("ArrowRight");
    await page.waitForSelector("#panel-html:not([hidden])");
    assert.match(await page.locator("#htmlStats").textContent(), /7\/7 checks passed/);

    await page.click("[data-html-sample='brokenSpa']");
    assert.match(await page.locator("#htmlResults").textContent(), /noindex/);
    assert.match(await page.locator("#htmlResults").textContent(), /High JS-hydration risk/);

    await page.fill("#htmlInput", "<html><head><title>Bad JSON</title><script type='application/ld+json'>{broken}</script></head><body><h1>Hi</h1></body></html>");
    assert.match(await page.locator("#htmlResults").textContent(), /Invalid JSON-LD block/);

    await page.click("[data-html-sample='cleanStatic']");
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "desktop-html-tab.png"), fullPage: false });

    // 6. Mobile 390x844 responsive & nav drawer E2E
    const mobileCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const mobilePage = await mobileCtx.newPage();
    mobilePage.on("console", (msg) => { if (msg.type() === "error") consoleErrors.push(msg.text()); });
    mobilePage.on("pageerror", (err) => pageErrors.push(err.message));

    for (const route of routes) {
      await mobilePage.goto(`${baseUrl}${route}`, { waitUntil: "networkidle" });
      const overflow = await mobilePage.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
      assert.equal(overflow, false, `Horizontal overflow on mobile 390px for ${route}`);
    }

    await mobilePage.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
    await mobilePage.click("#navToggle");
    const navOpen = await mobilePage.locator("#siteNav").evaluate((el) => el.classList.contains("is-open"));
    assert.equal(navOpen, true, "Mobile nav drawer failed to open");
    await mobilePage.screenshot({ path: path.join(SCREENSHOT_DIR, "mobile-nav.png"), fullPage: false });
    await mobilePage.click("#navToggle");
    await mobilePage.screenshot({ path: path.join(SCREENSHOT_DIR, "mobile.png"), fullPage: true });
    await mobileCtx.close();

    assert.deepEqual(consoleErrors, [], `Console errors: ${consoleErrors.join("; ")}`);
    assert.deepEqual(pageErrors, [], `Page errors: ${pageErrors.join("; ")}`);
    assert.deepEqual(failedRequests, [], `Failed HTTP requests: ${failedRequests.join("; ")}`);

    console.log("ALL E2E CHECKS PASSED (5 routes, 3 workbench tabs, desktop 1440px + mobile 390px, 0 console/network errors).");
  } finally {
    await browser.close();
    server.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
