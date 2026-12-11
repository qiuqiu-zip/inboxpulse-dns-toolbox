/**
 * Real-time Cold Email Spam Word & Deliverability Analyzer
 */
(function () {
  const SPAM_CATEGORIES = {
    Urgency: [
      "act now", "urgent", "limited time", "expires today", "last chance", "don't miss out",
      "instant access", "hurry", "order now", "apply now", "do it today", "exclusive deal",
      "offer expires", "once in a lifetime", "time sensitive", "final notice", "immediate"
    ],
    Financial: [
      "100% free", "free money", "make money", "guaranteed income", "cash bonus", "earn extra",
      "double your", "fast cash", "no hidden costs", "no obligation", "risk-free", "risk free",
      "save big", "lowest price", "billion", "million dollars", "wire transfer", "credit card",
      "crypto", "passive income", "financial freedom", "profit", "discount", "cheap", "bargain"
    ],
    Overpromise: [
      "100% guaranteed", "guaranteed", "miracle", "no catch", "promise you", "proven results",
      "revolutionary", "secret", "winner", "congratulations", "you have been selected",
      "amazing", "incredible deal", "life-changing", "best price", "unbelievable", "10x"
    ],
    Clickbait: [
      "click here", "click below", "open immediately", "free trial", "free gift", "free consultation",
      "sign up free", "unsubscribe here", "buy direct", "call now", "dear friend", "opt in",
      "special promotion", "marketing solution", "increase sales", "increase traffic", "seo",
      "web traffic", "bulk email", "direct email", "mass email"
    ]
  };

  const ALL_TRIGGERS = [];
  Object.entries(SPAM_CATEGORIES).forEach(([category, words]) => {
    words.forEach((word) => ALL_TRIGGERS.push({ word, category }));
  });
  ALL_TRIGGERS.sort((a, b) => b.word.length - a.word.length);

  const subjectEl = document.getElementById("subject-input");
  const bodyEl = document.getElementById("body-input");
  const previewEl = document.getElementById("spam-preview");
  const findingsEl = document.getElementById("spam-findings");
  const tagsEl = document.getElementById("trigger-tags");
  const scoreEl = document.getElementById("spam-score-big");
  const badgeEl = document.getElementById("spam-badge");

  function escapeRegex(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function analyze() {
    const subject = subjectEl.value || "";
    const body = bodyEl.value || "";
    const combined = (subject ? "Subject: " + subject + "\n\n" : "") + body;

    if (!subject.trim() && !body.trim()) {
      scoreEl.innerHTML = '-- <span style="font-size:16px; color:var(--ink-muted); font-weight:600;">/ 100</span>';
      badgeEl.className = "badge badge-info";
      badgeEl.textContent = "Waiting for input";
      previewEl.innerHTML = '<span style="color:var(--ink-muted);">Your highlighted email copy will appear here in real time...</span>';
      findingsEl.innerHTML = "<li>Start typing or click a sample button to see live deliverability diagnostics.</li>";
      tagsEl.innerHTML = "";
      document.getElementById("stat-words").textContent = "0";
      document.getElementById("stat-triggers").textContent = "0";
      document.getElementById("stat-links").textContent = "0";
      document.getElementById("stat-readtime").textContent = "0s";
      return;
    }

    const words = body.trim() ? body.trim().split(/\s+/).length : 0;
    const links = (body.match(/https?:\/\/\S+|www\.\S+/gi) || []).length;
    const exclamations = (combined.match(/!/g) || []).length;
    const allCapsWords = (combined.match(/\b[A-Z]{4,}\b/g) || []).filter(
      (w) => !["HTTP", "HTTPS", "HTML", "DMARC", "DKIM", "SAAS", "GDPR", "SMTP", "ASAP"].includes(w)
    );

    const foundMap = new Map();
    const lowerCombined = combined.toLowerCase();
    ALL_TRIGGERS.forEach((item) => {
      const rx = new RegExp("\\b" + escapeRegex(item.word) + "\\b", "gi");
      const matches = lowerCombined.match(rx);
      if (matches && matches.length) {
        foundMap.set(item.word, { category: item.category, count: matches.length });
      }
    });

    const triggerCount = Array.from(foundMap.values()).reduce((sum, v) => sum + v.count, 0);
    let score = 100;
    const findings = [];

    if (triggerCount > 0) {
      score -= Math.min(45, triggerCount * 7);
      findings.push(`Found ${triggerCount} spam trigger phrase(s). Replace promotional terms with plain conversational language.`);
    } else {
      findings.push("Zero high-risk spam trigger phrases detected.");
    }

    if (subject.length > 60) {
      score -= 8;
      findings.push(`Subject line is ${subject.length} characters. Keep B2B cold subjects under 45–55 characters.`);
    } else if (!subject.trim()) {
      findings.push("Tip: Add a short, lowercase subject line (2–5 words) to test subject deliverability.");
    }

    if (links > 1) {
      score -= Math.min(20, (links - 1) * 10);
      findings.push(`${links} links detected. Cold first-touch emails with 2+ links have significantly higher spam placement.`);
    } else if (links === 1) {
      score -= 4;
      findings.push("1 link detected. For first-touch cold emails, plain text without links delivers highest inbox placement.");
    }

    if (allCapsWords.length > 0) {
      score -= Math.min(15, allCapsWords.length * 5);
      findings.push(`ALL-CAPS shouting detected (${allCapsWords.slice(0, 4).join(", ")}). Switch to normal sentence case.`);
    }

    if (exclamations >= 3) {
      score -= 10;
      findings.push(`${exclamations} exclamation marks found. Stick to 0–1 exclamation marks in cold outreach.`);
    }

    if (words > 150) {
      score -= 8;
      findings.push(`Email is ${words} words long. Top-performing B2B cold emails stay between 50 and 120 words.`);
    } else if (words > 0 && words <= 120) {
      findings.push(`Great length (${words} words) — concise emails get higher reply rates and fewer spam reports.`);
    }

    score = Math.max(5, Math.min(100, score));

    const badgeInfo = score >= 85
      ? { cls: "badge-ok", text: "Inbox Ready", color: "var(--ok)" }
      : score >= 60
      ? { cls: "badge-warn", text: "Moderate Risk", color: "var(--warn)" }
      : { cls: "badge-err", text: "High Spam Risk", color: "var(--err)" };

    scoreEl.innerHTML = `<span style="color:${badgeInfo.color};">${score}</span> <span style="font-size:16px; color:var(--ink-muted); font-weight:600;">/ 100</span>`;
    badgeEl.className = "badge " + badgeInfo.cls;
    badgeEl.textContent = badgeInfo.text;

    document.getElementById("stat-words").textContent = String(words);
    document.getElementById("stat-triggers").textContent = String(triggerCount);
    document.getElementById("stat-links").textContent = String(links);
    document.getElementById("stat-readtime").textContent = Math.max(1, Math.round((words / 220) * 60)) + "s";

    findingsEl.innerHTML = findings.map((f) => `<li>${window.InboxPulse.escapeHtml(f)}</li>`).join("");

    // Render highlighted preview safely
    let highlighted = window.InboxPulse.escapeHtml(combined);
    if (foundMap.size > 0) {
      const pattern = Array.from(foundMap.keys()).map(escapeRegex).join("|");
      const rx = new RegExp("\\b(" + pattern + ")\\b", "gi");
      highlighted = highlighted.replace(rx, '<mark class="spam-mark">$1</mark>');
    }
    previewEl.innerHTML = highlighted;

    tagsEl.innerHTML = Array.from(foundMap.entries())
      .map(([word, info]) => `<span class="badge badge-err">${window.InboxPulse.escapeHtml(word)} (${window.InboxPulse.escapeHtml(info.category)})</span>`)
      .join("");
  }

  subjectEl.addEventListener("input", analyze);
  bodyEl.addEventListener("input", analyze);

  document.getElementById("load-bad-sample").addEventListener("click", () => {
    subjectEl.value = "URGENT!! 100% FREE Limited Time Offer to DOUBLE YOUR Sales!!";
    bodyEl.value =
      "Dear friend,\n\nAct now! You have been selected for an exclusive deal that is 100% guaranteed to increase sales and give you 10x proven results with ZERO risk-free obligation!\n\nClick here to claim your free consultation: https://example.com/offer\nOr check our lowest price discount here: https://example.com/buy\n\nHurry, offer expires today!!";
    analyze();
  });

  document.getElementById("load-good-sample").addEventListener("click", () => {
    subjectEl.value = "quick question about Acme's outbound setup";
    bodyEl.value =
      "Hi Sarah,\n\nNoticed your SDR team is hiring two new AEs in Austin this quarter.\n\nWhen teams scale past 5 sending mailboxes, SPF lookup limits and un-warmed domains usually start hurting reply rates.\n\nWe helped a similar Series B SaaS lift primary inbox placement from 68% to 94% in two weeks.\n\nOpen to a 2-minute walkthrough video tailored to your domain?\n\nBest,\nAlex";
    analyze();
  });

  document.getElementById("clear-spam").addEventListener("click", () => {
    subjectEl.value = "";
    bodyEl.value = "";
    analyze();
  });

  window.InboxPulse.onReady(() => {
    window.InboxPulse.renderContextualAff(
      document.getElementById("spam-aff-mount"),
      ["instantly", "lemlist", "smartlead"],
      "Scale Clean Copy Across Rotated, Warmed Inboxes",
      "Even spam-free copy gets filtered if you blast 200 emails/day from a single inbox. Automate spintax, A/B testing, and warmup."
    );
  });
})();
