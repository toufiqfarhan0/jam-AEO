/* CrawlSpec Interactive Workbench — robots.txt linter, llms.txt builder, HTML AI-readability inspector */
(function () {
  "use strict";

  var BOTS = window.CRAWLSPEC_BOTS || [];

  var ROBOTS_PRESETS = {
    searchOnly: [
      "# CrawlSpec policy: allow AI search retrieval, opt out of model training",
      "User-agent: OAI-SearchBot",
      "Allow: /",
      "",
      "User-agent: ChatGPT-User",
      "Allow: /",
      "",
      "User-agent: Claude-SearchBot",
      "Allow: /",
      "",
      "User-agent: Claude-User",
      "Allow: /",
      "",
      "User-agent: PerplexityBot",
      "Allow: /",
      "",
      "User-agent: Googlebot",
      "Allow: /",
      "",
      "User-agent: Bingbot",
      "Allow: /",
      "",
      "User-agent: Meta-WebIndexer",
      "Allow: /",
      "",
      "User-agent: GPTBot",
      "Disallow: /",
      "",
      "User-agent: ClaudeBot",
      "Disallow: /",
      "",
      "User-agent: Google-Extended",
      "Disallow: /",
      "",
      "User-agent: Applebot-Extended",
      "Disallow: /",
      "",
      "User-agent: Meta-ExternalAgent",
      "Disallow: /",
      "",
      "User-agent: *",
      "Allow: /",
      "",
      "Sitemap: https://example.com/sitemap.xml"
    ].join("\n"),
    allowAll: [
      "# CrawlSpec policy: allow all search and AI training crawlers",
      "User-agent: OAI-SearchBot",
      "Allow: /",
      "",
      "User-agent: ChatGPT-User",
      "Allow: /",
      "",
      "User-agent: GPTBot",
      "Allow: /",
      "",
      "User-agent: Claude-SearchBot",
      "Allow: /",
      "",
      "User-agent: Claude-User",
      "Allow: /",
      "",
      "User-agent: ClaudeBot",
      "Allow: /",
      "",
      "User-agent: PerplexityBot",
      "Allow: /",
      "",
      "User-agent: Google-Extended",
      "Allow: /",
      "",
      "User-agent: *",
      "Allow: /",
      "",
      "Sitemap: https://example.com/sitemap.xml"
    ].join("\n"),
    accidentalBlock: [
      "# Common misconfiguration: wildcard Disallow blocks AI search bots too",
      "User-agent: Googlebot",
      "Allow: /",
      "",
      "User-agent: *",
      "Disallow: /"
    ].join("\n")
  };

  var HTML_SAMPLES = {
    brokenSpa: [
      "<!doctype html>",
      "<html lang=\"en\">",
      "<head>",
      "  <meta charset=\"utf-8\">",
      "  <title>App</title>",
      "  <meta name=\"robots\" content=\"noindex, nofollow\">",
      "</head>",
      "<body>",
      "  <div id=\"root\"></div>",
      "  <script src=\"/assets/bundle.js\"></script>",
      "</body>",
      "</html>"
    ].join("\n"),
    cleanStatic: [
      "<!doctype html>",
      "<html lang=\"en\">",
      "<head>",
      "  <meta charset=\"utf-8\">",
      "  <title>CrawlSpec — Open-Source AI Crawler &amp; llms.txt Workbench</title>",
      "  <meta name=\"description\" content=\"Validate robots.txt AI crawler access, generate llmstxt.org compliant llms.txt files, and inspect HTML readability in your browser.\">",
      "  <meta name=\"robots\" content=\"index, follow\">",
      "  <link rel=\"canonical\" href=\"https://toufiqfarhan0.github.io/jam-AEO/\">",
      "  <script type=\"application/ld+json\">",
      "  {",
      "    \"@context\": \"https://schema.org\",",
      "    \"@type\": \"SoftwareApplication\",",
      "    \"name\": \"CrawlSpec\",",
      "    \"applicationCategory\": \"DeveloperApplication\",",
      "    \"operatingSystem\": \"Web\"",
      "  }",
      "  </script>",
      "</head>",
      "<body>",
      "  <main>",
      "    <h1>Check what AI crawlers read before citing you</h1>",
      "    <h2>AI Search Crawler Rules</h2>",
      "    <p>Separate retrieval bots such as OAI-SearchBot, Claude-SearchBot, and PerplexityBot from foundation model training bots like GPTBot and ClaudeBot.</p>",
      "    <p>Plain-text documentation, clear pricing, canonical URLs, valid JSON-LD structured data, and a root llms.txt index help answer engines quote accurate facts directly from static HTML without executing client-side JavaScript.</p>",
      "  </main>",
      "</body>",
      "</html>"
    ].join("\n")
  };

  /* ---- Utilities ---- */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function downloadTextFile(filename, content) {
    var blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 500);
  }

  function copyWithFeedback(button, text) {
    var original = button.getAttribute("data-label") || button.textContent.trim();
    button.setAttribute("data-label", original);

    function markCopied() {
      button.textContent = "Copied";
      setTimeout(function () {
        button.textContent = original;
      }, 1500);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(markCopied).catch(function () {
        fallbackCopy(text);
        markCopied();
      });
    } else {
      fallbackCopy(text);
      markCopied();
    }
  }

  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
    } catch (e) {
      /* noop */
    }
    document.body.removeChild(ta);
  }

  /* ---- Mobile Nav ---- */
  function initNav() {
    var toggle = document.getElementById("navToggle");
    var nav = document.getElementById("siteNav");
    if (!toggle || !nav) return;

    toggle.addEventListener("click", function () {
      var expanded = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!expanded));
      nav.classList.toggle("is-open", !expanded);
    });
  }

  /* ---- Tab Switching ---- */
  function initTabs() {
    var tabList = document.querySelector("[role='tablist']");
    if (!tabList) return;
    var tabs = Array.prototype.slice.call(tabList.querySelectorAll("[role='tab']"));
    var panels = Array.prototype.slice.call(document.querySelectorAll("[role='tabpanel']"));

    function activateTab(tab) {
      tabs.forEach(function (t) {
        var selected = t === tab;
        t.setAttribute("aria-selected", String(selected));
        t.setAttribute("tabindex", selected ? "0" : "-1");
      });
      var targetId = tab.getAttribute("aria-controls");
      panels.forEach(function (p) {
        p.hidden = p.id !== targetId;
      });
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener("click", function () {
        activateTab(tab);
      });
      tab.addEventListener("keydown", function (e) {
        var nextIndex = null;
        if (e.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
        if (e.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
        if (nextIndex !== null) {
          e.preventDefault();
          activateTab(tabs[nextIndex]);
          tabs[nextIndex].focus();
        }
      });
    });

    var heroStart = document.getElementById("heroRunSample");
    if (heroStart) {
      heroStart.addEventListener("click", function () {
        activateTab(tabs[0]);
        var input = document.getElementById("robotsInput");
        if (input) {
          input.value = ROBOTS_PRESETS.accidentalBlock;
          input.dispatchEvent(new Event("input"));
          input.focus();
        }
      });
    }
  }

  /* ---- Tab 1: robots.txt Parser & Linter ---- */
  function parseRobotsTxt(raw) {
    var lines = raw.split(/\r?\n/);
    var groups = [];
    var currentAgents = [];
    var currentRules = [];
    var seenRuleInGroup = false;
    var sitemaps = [];

    function flushGroup() {
      if (currentAgents.length > 0) {
        groups.push({ agents: currentAgents.slice(), rules: currentRules.slice() });
      }
      currentAgents = [];
      currentRules = [];
      seenRuleInGroup = false;
    }

    lines.forEach(function (line) {
      var clean = line.replace(/#.*$/, "").trim();
      if (!clean) return;
      var colon = clean.indexOf(":");
      if (colon === -1) return;
      var key = clean.slice(0, colon).trim().toLowerCase();
      var val = clean.slice(colon + 1).trim();

      if (key === "user-agent") {
        if (seenRuleInGroup) {
          flushGroup();
        }
        if (val) currentAgents.push(val.toLowerCase());
      } else if (key === "allow" || key === "disallow") {
        seenRuleInGroup = true;
        currentRules.push({ type: key, path: val });
      } else if (key === "sitemap" && val) {
        sitemaps.push(val);
      }
    });
    flushGroup();
    return { groups: groups, sitemaps: sitemaps };
  }

  function evaluateBotRootAccess(parsed, botToken) {
    var target = botToken.toLowerCase();
    var matchedGroups = parsed.groups.filter(function (g) {
      return g.agents.indexOf(target) !== -1;
    });
    var viaWildcard = false;

    if (matchedGroups.length === 0) {
      matchedGroups = parsed.groups.filter(function (g) {
        return g.agents.indexOf("*") !== -1;
      });
      viaWildcard = matchedGroups.length > 0;
    }

    if (matchedGroups.length === 0) {
      return { status: "allowed", reason: "No rule (default allow)", explicit: false };
    }

    var rules = [];
    matchedGroups.forEach(function (g) {
      g.rules.forEach(function (r) {
        rules.push(r);
      });
    });

    // Determine effective decision at "/" using longest path match, Allow wins ties.
    var bestRule = null;
    rules.forEach(function (r) {
      if (r.type === "disallow" && r.path === "") {
        // Empty Disallow means allow all; track as lowest-specificity allow if nothing else matches.
        if (!bestRule) bestRule = { type: "allow", path: "" };
        return;
      }
      var appliesToRoot = r.path === "/" || r.path === "/*";
      if (!appliesToRoot) return;
      if (!bestRule || r.path.length > bestRule.path.length || (r.path.length === bestRule.path.length && r.type === "allow")) {
        bestRule = r;
      }
    });

    if (!bestRule || bestRule.type === "allow") {
      return {
        status: "allowed",
        reason: viaWildcard ? "Allowed via *" : "Allowed explicitly",
        explicit: !viaWildcard
      };
    }

    return {
      status: "blocked",
      reason: viaWildcard ? "Blocked via *" : "Blocked explicitly",
      explicit: !viaWildcard
    };
  }

  function setBotRuleInRobots(raw, botToken, allowBot) {
    var lines = raw.split(/\r?\n/);
    var out = [];
    var skippingTarget = false;
    var targetLower = botToken.toLowerCase();

    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      var clean = line.replace(/#.*$/, "").trim();
      var lower = clean.toLowerCase();
      if (lower.indexOf("user-agent:") === 0) {
        var agent = clean.slice(11).trim().toLowerCase();
        skippingTarget = agent === targetLower;
        if (!skippingTarget) out.push(line);
      } else if (skippingTarget) {
        if (clean === "") {
          skippingTarget = false;
        }
      } else {
        out.push(line);
      }
    }

    while (out.length && out[out.length - 1].trim() === "") out.pop();

    // Insert explicit rule before wildcard group if present, else append
    var newBlock = [
      "User-agent: " + botToken,
      allowBot ? "Allow: /" : "Disallow: /",
      ""
    ];

    var wildcardIdx = -1;
    for (var j = 0; j < out.length; j++) {
      if (out[j].replace(/#.*$/, "").trim().toLowerCase() === "user-agent: *") {
        wildcardIdx = j;
        break;
      }
    }

    if (wildcardIdx !== -1) {
      out.splice.apply(out, [wildcardIdx, 0].concat(newBlock));
    } else {
      if (out.length) out.push("");
      out = out.concat(newBlock);
    }

    return out.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
  }

  function initRobotsTab() {
    var input = document.getElementById("robotsInput");
    var botList = document.getElementById("robotsBotList");
    var summary = document.getElementById("robotsSummary");
    var alertBox = document.getElementById("robotsAlert");
    var copyBtn = document.getElementById("robotsCopyBtn");
    var downloadBtn = document.getElementById("robotsDownloadBtn");
    var presetBtns = document.querySelectorAll("[data-robots-preset]");
    if (!input || !botList) return;

    function render() {
      var raw = input.value;
      var trimmed = raw.trim();

      if (!trimmed) {
        summary.innerHTML = "<span class=\"badge badge-warn\">Empty input</span>";
        alertBox.className = "alert-box is-warn";
        alertBox.textContent = "No robots.txt directives entered. Without a robots.txt file, crawlers assume full access unless blocked by your CDN or WAF.";
        botList.innerHTML = "";
        return;
      }

      var parsed = parseRobotsTxt(raw);
      if (parsed.groups.length === 0) {
        summary.innerHTML = "<span class=\"badge badge-fail\">No User-agent directives found</span>";
        alertBox.className = "alert-box is-fail";
        alertBox.textContent = "Valid robots.txt rules require at least one User-agent: line followed by Allow: or Disallow:.";
        botList.innerHTML = "";
        return;
      }

      var searchAllowed = 0;
      var searchBlocked = 0;
      var trainingBlocked = 0;
      var blockedSearchNames = [];

      var rowsHtml = BOTS.map(function (bot) {
        var result = evaluateBotRootAccess(parsed, bot.token);
        var isBlocked = result.status === "blocked";
        if (bot.role === "search") {
          if (isBlocked) {
            searchBlocked++;
            blockedSearchNames.push(bot.token);
          } else {
            searchAllowed++;
          }
        } else if (isBlocked) {
          trainingBlocked++;
        }

        var badgeClass = isBlocked
          ? (bot.role === "search" ? "badge-fail" : "badge-neutral")
          : "badge-pass";
        var badgeText = isBlocked ? "Blocked" : "Allowed";
        var toggleLabel = isBlocked ? "Allow /" : "Disallow /";

        return [
          "<div class=\"bot-row\">",
          "  <div>",
          "    <span class=\"bot-name\">" + escapeHtml(bot.token) + "</span>",
          "    <span class=\"bot-meta\">" + escapeHtml(bot.vendor) + " · " + escapeHtml(bot.roleLabel) + " · " + escapeHtml(result.reason) + "</span>",
          "  </div>",
          "  <span class=\"badge " + badgeClass + "\">" + badgeText + "</span>",
          "  <button type=\"button\" class=\"bot-toggle\" data-toggle-bot=\"" + escapeHtml(bot.token) + "\" data-next-allow=\"" + String(isBlocked) + "\">" + toggleLabel + "</button>",
          "</div>"
        ].join("\n");
      }).join("\n");

      botList.innerHTML = rowsHtml;

      summary.innerHTML = [
        "<span class=\"badge " + (searchBlocked > 0 ? "badge-fail" : "badge-pass") + "\">AI Search: " + searchAllowed + "/" + (searchAllowed + searchBlocked) + " allowed</span>",
        "<span class=\"badge badge-neutral\">Training/Tokens blocked: " + trainingBlocked + "</span>",
        "<span class=\"badge " + (parsed.sitemaps.length ? "badge-pass" : "badge-warn") + "\">Sitemaps: " + parsed.sitemaps.length + "</span>"
      ].join("");

      if (blockedSearchNames.length > 0) {
        alertBox.className = "alert-box is-fail";
        alertBox.textContent = "Blocked AI search bots: " + blockedSearchNames.join(", ") + ". Blocking search/retrieval crawlers removes or degrades citations in ChatGPT, Claude, and Perplexity.";
      } else if (parsed.sitemaps.length === 0) {
        alertBox.className = "alert-box is-warn";
        alertBox.textContent = "All AI search crawlers can access /. Add a Sitemap: https://yoursite.com/sitemap.xml directive so crawlers discover new pages.";
      } else {
        alertBox.className = "alert-box is-pass";
        alertBox.textContent = "AI search retrieval crawlers are allowed and Sitemap is declared.";
      }
    }

    input.value = ROBOTS_PRESETS.searchOnly;
    render();

    input.addEventListener("input", render);

    botList.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-toggle-bot]");
      if (!btn) return;
      var token = btn.getAttribute("data-toggle-bot");
      var nextAllow = btn.getAttribute("data-next-allow") === "true";
      input.value = setBotRuleInRobots(input.value, token, nextAllow);
      render();
    });

    presetBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var key = btn.getAttribute("data-robots-preset");
        if (ROBOTS_PRESETS[key]) {
          input.value = ROBOTS_PRESETS[key];
          render();
        }
      });
    });

    copyBtn.addEventListener("click", function () {
      copyWithFeedback(copyBtn, input.value);
    });

    downloadBtn.addEventListener("click", function () {
      downloadTextFile("robots.txt", input.value);
    });
  }

  /* ---- Tab 2: llms.txt Spec Builder & Validator ---- */
  function validateLlmsMarkdown(md) {
    var checks = [];
    var trimmed = md.trim();
    if (!trimmed) {
      return {
        valid: false,
        checks: [{ level: "fail", text: "Document is empty. Add an H1 project title (# Name) to start." }],
        words: 0,
        tokensEst: 0
      };
    }

    var lines = trimmed.split(/\r?\n/);
    var firstNonEmpty = lines.find(function (l) { return l.trim() !== ""; }) || "";
    var hasH1 = /^#\s+\S+/.test(firstNonEmpty);
    checks.push({
      level: hasH1 ? "pass" : "fail",
      text: hasH1
        ? "Required H1 title found on the first line."
        : "Missing required H1 title (# Site Name) on line 1 (only required element in llmstxt.org)."
    });

    var hasBlockquote = lines.some(function (l) { return /^>\s+\S+/.test(l.trim()); });
    checks.push({
      level: hasBlockquote ? "pass" : "warn",
      text: hasBlockquote
        ? "Summary blockquote (>) present."
        : "No summary blockquote (> Short description) found after H1."
    });

    var h2Lines = lines.filter(function (l) { return /^##\s+\S+/.test(l.trim()); });
    checks.push({
      level: h2Lines.length > 0 ? "pass" : "warn",
      text: h2Lines.length > 0
        ? h2Lines.length + " H2 section heading(s) found."
        : "No ## Section headings found. Group links under ## Docs, ## Guides, or ## Optional."
    });

    var badHeadings = lines.filter(function (l) { return /^#{3,6}\s+/.test(l.trim()); });
    if (badHeadings.length > 0) {
      checks.push({
        level: "warn",
        text: "Found " + badHeadings.length + " H3+ heading(s). The llmstxt.org spec expects H1 and H2 file-list sections only."
      });
    }

    var listLinks = lines.filter(function (l) { return /^-\s+\[[^\]]+\]\([^)]+\)/.test(l.trim()); });
    var invalidBullets = lines.filter(function (l) {
      var t = l.trim();
      return /^-\s+/.test(t) && !/^-\s+\[[^\]]+\]\([^)]+\)/.test(t);
    });

    if (invalidBullets.length > 0) {
      checks.push({
        level: "fail",
        text: invalidBullets.length + " bullet item(s) do not follow Markdown link syntax - [Name](https://url): note."
      });
    } else if (listLinks.length === 0) {
      checks.push({
        level: "warn",
        text: "No resource links found yet. Add entries as - [Title](https://example.com/page): short note."
      });
    } else {
      checks.push({
        level: "pass",
        text: listLinks.length + " properly formatted Markdown link entry/entries."
      });
    }

    var words = trimmed.split(/\s+/).filter(Boolean).length;
    var tokensEst = Math.ceil(words * 1.33);
    return {
      valid: checks.every(function (c) { return c.level !== "fail"; }),
      checks: checks,
      words: words,
      tokensEst: tokensEst
    };
  }

  function initLlmsTab() {
    var titleInput = document.getElementById("llmsTitle");
    var summaryInput = document.getElementById("llmsSummary");
    var rowsContainer = document.getElementById("llmsRows");
    var addRowBtn = document.getElementById("llmsAddRowBtn");
    var rawInput = document.getElementById("llmsRawInput");
    var lintList = document.getElementById("llmsLintList");
    var statsBar = document.getElementById("llmsStats");
    var copyBtn = document.getElementById("llmsCopyBtn");
    var downloadBtn = document.getElementById("llmsDownloadBtn");
    if (!titleInput || !rawInput) return;

    var linkItems = [
      { label: "AI Crawler Reference", url: "https://toufiqfarhan0.github.io/jam-AEO/ai-crawlers.html", note: "User-agent matrix for OpenAI, Anthropic, Perplexity, Google, and Meta", optional: false },
      { label: "llms.txt Spec Guide", url: "https://toufiqfarhan0.github.io/jam-AEO/guides/llms-txt-guide.html", note: "Step-by-step llmstxt.org formatting rules and examples", optional: false },
      { label: "CrawlSpec vs Alternatives", url: "https://toufiqfarhan0.github.io/jam-AEO/compare.html", note: "Honest comparison with manual DevTools, OpenAEO, and paid suites", optional: true }
    ];

    function buildMarkdownFromFields() {
      var title = titleInput.value.trim() || "Project Name";
      var summary = summaryInput.value.trim();
      var core = linkItems.filter(function (i) { return !i.optional && (i.label || i.url); });
      var opt = linkItems.filter(function (i) { return i.optional && (i.label || i.url); });

      var out = ["# " + title];
      if (summary) {
        out.push("", "> " + summary);
      }
      if (core.length > 0) {
        out.push("", "## Documentation");
        core.forEach(function (item) {
          var notePart = item.note ? ": " + item.note : "";
          out.push("- [" + (item.label || "Link") + "](" + (item.url || "https://example.com") + ")" + notePart);
        });
      }
      if (opt.length > 0) {
        out.push("", "## Optional");
        opt.forEach(function (item) {
          var notePart = item.note ? ": " + item.note : "";
          out.push("- [" + (item.label || "Link") + "](" + (item.url || "https://example.com") + ")" + notePart);
        });
      }
      return out.join("\n") + "\n";
    }

    function renderRows() {
      var headerHtml = [
        "<div class=\"llms-rows-header\" aria-hidden=\"true\">",
        "  <span>Title</span>",
        "  <span>URL</span>",
        "  <span>Short note</span>",
        "  <span></span>",
        "</div>"
      ].join("\n");
      var rowsHtml = linkItems.map(function (item, idx) {
        return [
          "<div class=\"llms-link-row\" data-row-index=\"" + idx + "\">",
          "  <input class=\"input\" type=\"text\" aria-label=\"Link title " + (idx + 1) + "\" placeholder=\"Page title\" data-field=\"label\" value=\"" + escapeHtml(item.label) + "\">",
          "  <input class=\"input\" type=\"url\" aria-label=\"Link URL " + (idx + 1) + "\" placeholder=\"https://example.com/docs\" data-field=\"url\" value=\"" + escapeHtml(item.url) + "\">",
          "  <input class=\"input\" type=\"text\" aria-label=\"Link note " + (idx + 1) + "\" placeholder=\"Brief description\" data-field=\"note\" value=\"" + escapeHtml(item.note) + "\">",
          "  <button type=\"button\" class=\"btn btn-secondary btn-sm\" data-remove-row=\"" + idx + "\" aria-label=\"Remove link " + (idx + 1) + "\">Remove</button>",
          "</div>"
        ].join("\n");
      }).join("\n");
      rowsContainer.innerHTML = (linkItems.length ? headerHtml + "\n" : "") + rowsHtml;
    }

    function renderLint() {
      var result = validateLlmsMarkdown(rawInput.value);
      statsBar.innerHTML = [
        "<span class=\"badge " + (result.valid ? "badge-pass" : "badge-fail") + "\">" + (result.valid ? "Spec valid" : "Spec errors") + "</span>",
        "<span class=\"badge badge-neutral\">" + result.words + " words</span>",
        "<span class=\"badge badge-neutral\">~" + result.tokensEst + " tokens (est.)</span>"
      ].join("");

      lintList.innerHTML = result.checks.map(function (c) {
        var icon = c.level === "pass" ? "ph-check-circle" : (c.level === "warn" ? "ph-warning-circle" : "ph-x-circle");
        return "<li class=\"lint-item is-" + c.level + "\"><i class=\"ph " + icon + "\" aria-hidden=\"true\"></i><span>" + escapeHtml(c.text) + "</span></li>";
      }).join("");
    }

    function syncFromBuilder() {
      rawInput.value = buildMarkdownFromFields();
      renderLint();
    }

    titleInput.value = "CrawlSpec";
    summaryInput.value = "Open-source browser workbench for testing AI crawler robots.txt policies, building llmstxt.org files, and inspecting static HTML readability.";
    renderRows();
    syncFromBuilder();

    titleInput.addEventListener("input", syncFromBuilder);
    summaryInput.addEventListener("input", syncFromBuilder);

    rowsContainer.addEventListener("input", function (e) {
      var rowEl = e.target.closest("[data-row-index]");
      if (!rowEl) return;
      var idx = Number(rowEl.getAttribute("data-row-index"));
      var field = e.target.getAttribute("data-field");
      if (linkItems[idx] && field) {
        linkItems[idx][field] = e.target.value;
        syncFromBuilder();
      }
    });

    rowsContainer.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-remove-row]");
      if (!btn) return;
      var idx = Number(btn.getAttribute("data-remove-row"));
      linkItems.splice(idx, 1);
      renderRows();
      syncFromBuilder();
    });

    addRowBtn.addEventListener("click", function () {
      linkItems.push({ label: "New Page", url: "https://example.com/docs", note: "Concise page description", optional: false });
      renderRows();
      syncFromBuilder();
    });

    rawInput.addEventListener("input", renderLint);
    copyBtn.addEventListener("click", function () {
      copyWithFeedback(copyBtn, rawInput.value);
    });
    downloadBtn.addEventListener("click", function () {
      downloadTextFile("llms.txt", rawInput.value);
    });
  }

  /* ---- Tab 3: HTML AI-Readability Inspector ---- */
  function inspectHtmlForAi(raw) {
    var trimmed = raw.trim();
    if (!trimmed) {
      return { empty: true, checks: [], stats: null };
    }

    var parser = new DOMParser();
    var doc = parser.parseFromString(trimmed, "text/html");
    var checks = [];

    // 1. Title
    var titleEl = doc.querySelector("title");
    var titleText = titleEl ? titleEl.textContent.trim() : "";
    checks.push({
      level: titleText.length >= 10 ? "pass" : (titleText ? "warn" : "fail"),
      text: titleText
        ? "Title found (" + titleText.length + " chars): \"" + titleText + "\""
        : "Missing <title> tag."
    });

    // 2. Meta description
    var descEl = doc.querySelector("meta[name='description' i]");
    var descText = descEl ? (descEl.getAttribute("content") || "").trim() : "";
    checks.push({
      level: descText.length >= 40 ? "pass" : (descText ? "warn" : "fail"),
      text: descText
        ? "Meta description found (" + descText.length + " chars)."
        : "Missing <meta name=\"description\">."
    });

    // 3. Robots meta
    var robotsEls = Array.prototype.slice.call(doc.querySelectorAll("meta[name='robots' i], meta[name='googlebot' i]"));
    var robotsContent = robotsEls.map(function (el) { return (el.getAttribute("content") || "").toLowerCase(); }).join(" ");
    var hasNoindex = /\bnoindex\b/.test(robotsContent);
    var hasNosnippet = /\bnosnippet\b/.test(robotsContent);
    checks.push({
      level: hasNoindex ? "fail" : (hasNosnippet ? "warn" : "pass"),
      text: hasNoindex
        ? "Blocking directive detected: meta robots contains noindex."
        : (hasNosnippet ? "Warning: meta robots contains nosnippet (limits AI search excerpts)." : "No noindex or nosnippet meta restrictions found.")
    });

    // 4. Canonical
    var canonicalEl = doc.querySelector("link[rel='canonical' i]");
    var canonicalHref = canonicalEl ? (canonicalEl.getAttribute("href") || "").trim() : "";
    checks.push({
      level: canonicalHref ? "pass" : "warn",
      text: canonicalHref ? "Canonical link set to " + canonicalHref : "Missing <link rel=\"canonical\">."
    });

    // 5. JSON-LD
    var ldScripts = Array.prototype.slice.call(doc.querySelectorAll("script[type='application/ld+json' i]"));
    var ldTypes = [];
    var ldErrors = 0;
    ldScripts.forEach(function (s) {
      try {
        var data = JSON.parse(s.textContent);
        if (Array.isArray(data)) {
          data.forEach(function (item) { if (item && item["@type"]) ldTypes.push(item["@type"]); });
        } else if (data && data["@type"]) {
          ldTypes.push(data["@type"]);
        }
      } catch (e) {
        ldErrors++;
      }
    });
    if (ldErrors > 0) {
      checks.push({ level: "fail", text: "Invalid JSON-LD block found (" + ldErrors + " parse error)." });
    } else if (ldTypes.length > 0) {
      checks.push({ level: "pass", text: "Valid JSON-LD schema found: " + ldTypes.join(", ") + "." });
    } else {
      checks.push({ level: "warn", text: "No JSON-LD structured data found." });
    }

    // 6. Headings & visible text (excluding script/style/template/svg)
    var cloneBody = doc.body ? doc.body.cloneNode(true) : null;
    var wordCount = 0;
    var h1Count = 0;
    var hasSpaMount = false;

    if (cloneBody) {
      h1Count = cloneBody.querySelectorAll("h1").length;
      hasSpaMount = Boolean(doc.querySelector("#root, #app, #__next"));
      Array.prototype.slice.call(cloneBody.querySelectorAll("script, style, noscript, svg, template")).forEach(function (n) {
        n.remove();
      });
      var visibleText = (cloneBody.textContent || "").replace(/\s+/g, " ").trim();
      wordCount = visibleText ? visibleText.split(" ").length : 0;
    }

    checks.push({
      level: h1Count === 1 ? "pass" : (h1Count === 0 ? "fail" : "warn"),
      text: h1Count === 1
        ? "Single H1 heading present."
        : (h1Count === 0 ? "Missing <h1> heading in static HTML." : "Multiple <h1> headings (" + h1Count + ") found.")
    });

    var withoutJsonLd = trimmed.replace(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi, "");
    var hasExecutableScript = /<script\b/i.test(withoutJsonLd);
    var jsShellRisk = wordCount < 50 && (hasSpaMount || hasExecutableScript);
    checks.push({
      level: jsShellRisk ? "fail" : (wordCount < 50 ? "warn" : "pass"),
      text: jsShellRisk
        ? "High JS-hydration risk: only " + wordCount + " visible static word(s) with an app/script shell. Many AI fetchers do not execute client JS."
        : "Static HTML contains " + wordCount + " readable word(s) without JavaScript."
    });

    var passCount = checks.filter(function (c) { return c.level === "pass"; }).length;
    var failCount = checks.filter(function (c) { return c.level === "fail"; }).length;

    return {
      empty: false,
      checks: checks,
      stats: {
        passCount: passCount,
        failCount: failCount,
        wordCount: wordCount
      }
    };
  }

  function initHtmlInspectorTab() {
    var htmlInput = document.getElementById("htmlInput");
    var htmlStats = document.getElementById("htmlStats");
    var htmlResults = document.getElementById("htmlResults");
    var sampleBtns = document.querySelectorAll("[data-html-sample]");
    if (!htmlInput || !htmlResults) return;

    function render() {
      var res = inspectHtmlForAi(htmlInput.value);
      if (res.empty) {
        htmlStats.innerHTML = "<span class=\"badge badge-warn\">Waiting for HTML</span>";
        htmlResults.innerHTML = "<li class=\"lint-item is-warn\"><i class=\"ph ph-warning-circle\" aria-hidden=\"true\"></i><span>Paste raw HTML (View Page Source, not DevTools Elements) or load a sample above.</span></li>";
        return;
      }

      htmlStats.innerHTML = [
        "<span class=\"badge " + (res.stats.failCount > 0 ? "badge-fail" : "badge-pass") + "\">" + res.stats.passCount + "/" + res.checks.length + " checks passed</span>",
        "<span class=\"badge badge-neutral\">" + res.stats.wordCount + " static words</span>"
      ].join("");

      htmlResults.innerHTML = res.checks.map(function (c) {
        var icon = c.level === "pass" ? "ph-check-circle" : (c.level === "warn" ? "ph-warning-circle" : "ph-x-circle");
        return "<li class=\"lint-item is-" + c.level + "\"><i class=\"ph " + icon + "\" aria-hidden=\"true\"></i><span>" + escapeHtml(c.text) + "</span></li>";
      }).join("");
    }

    htmlInput.value = HTML_SAMPLES.cleanStatic;
    render();

    htmlInput.addEventListener("input", render);
    sampleBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var key = btn.getAttribute("data-html-sample");
        if (HTML_SAMPLES[key] !== undefined) {
          htmlInput.value = HTML_SAMPLES[key];
          render();
        }
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initNav();
    initTabs();
    initRobotsTab();
    initLlmsTab();
    initHtmlInspectorTab();
  });
})();
