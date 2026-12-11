/**
 * Live SPF, DMARC, MX & DKIM Checker using Cloudflare DoH with Google DoH fallback.
 * Runs 100% client-side with $0 backend infrastructure cost.
 */
(function () {
  const esc = (s) => window.InboxPulse.escapeHtml(s);

  function cleanDomain(raw) {
    let d = String(raw || "").trim().toLowerCase();
    if (d.includes("@")) d = d.split("@").pop();
    d = d.replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/^www\./, "").replace(/:\d+$/, "");
    return d;
  }

  function isValidDomain(d) {
    return /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/.test(d);
  }

  async function queryDoH(name, type) {
    const endpoints = [
      `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${encodeURIComponent(type)}`,
      `https://dns.google/resolve?name=${encodeURIComponent(name)}&type=${encodeURIComponent(type)}`
    ];
    for (const url of endpoints) {
      try {
        const res = await fetch(url, { headers: { Accept: "application/dns-json" } });
        if (!res.ok) continue;
        const data = await res.json();
        return Array.isArray(data.Answer) ? data.Answer : [];
      } catch (_) {}
    }
    throw new Error("Unable to reach public DNS-over-HTTPS resolvers. Please check your network connection.");
  }

  function stripQuotes(txt) {
    return String(txt || "").replace(/^"|"$/g, "").replace(/"\s*"/g, "");
  }

  function analyzeSPF(txtRecords) {
    const spfRecords = txtRecords
      .map((r) => stripQuotes(r.data))
      .filter((t) => /^v=spf1(\s|$)/i.test(t));

    if (spfRecords.length === 0) {
      return {
        status: "err",
        score: 0,
        summary: "No SPF record found. Receiving servers cannot verify authorized senders.",
        record: null,
        issues: ["Missing v=spf1 TXT record at domain root."],
        fix: "v=spf1 include:_spf.google.com ~all"
      };
    }

    const record = spfRecords[0];
    const issues = [];
    let status = "ok";
    let score = 30;

    if (spfRecords.length > 1) {
      issues.push(`Multiple SPF records detected (${spfRecords.length}). RFC 7208 requires exactly ONE SPF record.`);
      status = "err";
      score = 10;
    }

    const lookupMechanisms = record.match(/\b(include:|a:|a\b|mx:|mx\b|ptr:|exists:|redirect=)/gi) || [];
    const lookupCount = lookupMechanisms.length;
    if (lookupCount > 10) {
      issues.push(`SPF has ~${lookupCount} DNS lookup mechanisms (limit is 10). Excess lookups cause PermError.`);
      status = "err";
      score = Math.min(score, 12);
    } else if (lookupCount >= 8) {
      issues.push(`SPF uses ${lookupCount}/10 DNS lookups. Consider flattening before adding new sending tools.`);
      if (status === "ok") status = "warn";
      score = Math.min(score, 24);
    }

    if (/\+all\b/i.test(record)) {
      issues.push("Dangerous '+all' qualifier allows ANY server on the internet to spoof your domain.");
      status = "err";
      score = 5;
    } else if (!/[~?-]all\b/i.test(record)) {
      issues.push("No explicit '~all' or '-all' fallback mechanism found.");
      if (status === "ok") status = "warn";
      score = Math.min(score, 22);
    }

    return {
      status,
      score,
      summary: status === "ok"
        ? `Valid SPF record found (${lookupCount}/10 estimated DNS lookups).`
        : issues[0],
      record,
      issues,
      fix: null
    };
  }

  function analyzeDMARC(dmarcRecords, domain) {
    const records = dmarcRecords
      .map((r) => stripQuotes(r.data))
      .filter((t) => /^v=DMARC1/i.test(t));

    if (records.length === 0) {
      return {
        status: "err",
        score: 0,
        summary: "No DMARC record found at _dmarc." + domain,
        record: null,
        issues: ["Google & Yahoo require a valid DMARC record for bulk and outbound senders."],
        fix: `v=DMARC1; p=quarantine; pct=100; rua=mailto:dmarc@${domain}; adkim=r; aspf=r;`
      };
    }

    const record = records[0];
    const pMatch = record.match(/\bp=(none|quarantine|reject)/i);
    const policy = pMatch ? pMatch[1].toLowerCase() : "unknown";
    const hasRua = /\brua=/i.test(record);
    const issues = [];
    let status = "ok";
    let score = 30;

    if (policy === "none") {
      status = "warn";
      score = 22;
      issues.push("Policy is set to p=none (monitoring only). Upgrade to p=quarantine or p=reject once reports look clean.");
    } else if (policy === "unknown") {
      status = "err";
      score = 10;
      issues.push("Could not parse a valid DMARC policy (p=none|quarantine|reject).");
    }

    if (!hasRua) {
      issues.push("No aggregate reporting address (rua=mailto:...) configured.");
      score = Math.max(score - 3, 10);
    }

    return {
      status,
      score,
      summary: `DMARC active with policy p=${policy}${hasRua ? " and aggregate reporting enabled." : "."}`,
      record,
      issues,
      fix: null
    };
  }

  function analyzeMX(mxAnswers) {
    if (!mxAnswers.length) {
      return {
        status: "err",
        score: 0,
        summary: "No MX records found. This domain cannot receive replies or bounce notifications.",
        records: [],
        provider: "None detected"
      };
    }

    const records = mxAnswers.map((r) => String(r.data || "")).sort();
    const joined = records.join(" ").toLowerCase();
    let provider = "Custom / Other Mail Server";
    if (joined.includes("google.com") || joined.includes("googlemail.com")) provider = "Google Workspace";
    else if (joined.includes("outlook.com") || joined.includes("protection.outlook")) provider = "Microsoft 365";
    else if (joined.includes("zoho.")) provider = "Zoho Mail";
    else if (joined.includes("protonmail.ch")) provider = "Proton Mail";
    else if (joined.includes("mimecast") || joined.includes("pphosted")) provider = "Enterprise Gateway (Proofpoint/Mimecast)";
    else if (joined.includes("cloudflare.net")) provider = "Cloudflare Email Routing";

    return {
      status: "ok",
      score: 20,
      summary: `${records.length} MX record(s) found — Mail Provider: ${provider}.`,
      records,
      provider
    };
  }

  async function probeDKIM(domain, customSelector) {
    const selectors = customSelector
      ? [customSelector.trim()]
      : ["google", "selector1", "selector2", "default", "k1", "s1", "dkim"];

    const checks = await Promise.all(
      selectors.map(async (sel) => {
        try {
          const ans = await queryDoH(`${sel}._domainkey.${domain}`, "TXT");
          const match = ans.map((r) => stripQuotes(r.data)).find((t) => /v=DKIM1|p=/i.test(t));
          if (match) return { selector: sel, record: match };
        } catch (_) {}
        return null;
      })
    );

    const found = checks.filter(Boolean);
    if (found.length > 0) {
      return {
        status: "ok",
        score: 20,
        summary: `DKIM public key detected on selector "${found[0].selector}".`,
        found
      };
    }

    return {
      status: "warn",
      score: 10,
      summary: customSelector
        ? `No DKIM record found for selector "${customSelector}".`
        : "No DKIM key found on common selectors (google, selector1, default, k1). If you use a custom selector, enter it above.",
      found: []
    };
  }

  function badgeHtml(status, label) {
    const map = { ok: "badge-ok", warn: "badge-warn", err: "badge-err" };
    return `<span class="badge ${map[status] || "badge-info"}">${esc(label)}</span>`;
  }

  function renderCodeBlock(text) {
    const id = "cb-" + Math.random().toString(36).slice(2, 9);
    return `
      <div class="code-block mt-16">
        <button type="button" class="copy-btn" data-copy-target="${id}">Copy</button>
        <code id="${id}">${esc(text)}</code>
      </div>
    `;
  }

  async function runAudit(rawDomain, customSelector) {
    const domain = cleanDomain(rawDomain);
    const errEl = document.getElementById("dns-error");
    const loadEl = document.getElementById("dns-loading");
    const resEl = document.getElementById("dns-results");
    const btn = document.getElementById("check-btn");

    errEl.style.display = "none";
    if (!isValidDomain(domain)) {
      errEl.textContent = "Please enter a valid domain name (for example: stripe.com or yourcompany.io).";
      errEl.style.display = "block";
      resEl.style.display = "none";
      return;
    }

    document.getElementById("domain-input").value = domain;
    loadEl.style.display = "block";
    resEl.style.display = "none";
    btn.disabled = true;

    try {
      const [txtAns, dmarcAns, mxAns, dkimRes] = await Promise.all([
        queryDoH(domain, "TXT"),
        queryDoH(`_dmarc.${domain}`, "TXT"),
        queryDoH(domain, "MX"),
        probeDKIM(domain, customSelector)
      ]);

      const spf = analyzeSPF(txtAns);
      const dmarc = analyzeDMARC(dmarcAns, domain);
      const mx = analyzeMX(mxAns);
      const totalScore = Math.min(100, spf.score + dmarc.score + mx.score + dkimRes.score);

      const scoreTheme = totalScore >= 85
        ? { bg: "var(--ok-bg)", color: "var(--ok)", label: "Cold-Email Ready" }
        : totalScore >= 60
        ? { bg: "var(--warn-bg)", color: "var(--warn)", label: "Needs Hardening" }
        : { bg: "var(--err-bg)", color: "var(--err)", label: "High Spam Risk" };

      document.getElementById("score-banner-mount").innerHTML = `
        <div class="score-banner">
          <div style="display:flex; align-items:center; gap:18px;">
            <div class="score-circle" style="background:${scoreTheme.bg}; color:${scoreTheme.color}; border:2px solid ${scoreTheme.color};">
              ${totalScore}
              <small>/ 100</small>
            </div>
            <div>
              <div style="font-size:13px; color:var(--ink-muted); font-family:var(--font-mono);">${esc(domain)}</div>
              <h2 style="margin:2px 0 4px; font-size:22px;">Deliverability Health: ${esc(scoreTheme.label)}</h2>
              <div style="font-size:14px; color:var(--ink-secondary);">
                MX Provider: <strong>${esc(mx.provider)}</strong> &bull;
                SPF: <strong>${spf.status.toUpperCase()}</strong> &bull;
                DMARC: <strong>${dmarc.status.toUpperCase()}</strong>
              </div>
            </div>
          </div>
          <a href="./spf-dmarc-generator.html" class="btn btn-secondary btn-sm">Open Record Generator →</a>
        </div>
      `;

      document.getElementById("card-spf").innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
          <h3 style="margin:0;">SPF Record</h3>
          ${badgeHtml(spf.status, spf.status === "ok" ? "Pass" : spf.status === "warn" ? "Warning" : "Fail")}
        </div>
        <p style="margin:0; font-size:14px; color:var(--ink-secondary);">${esc(spf.summary)}</p>
        ${spf.record ? renderCodeBlock(spf.record) : ""}
        ${spf.issues.length ? `<ul style="margin:12px 0 0; padding-left:18px; font-size:13.5px; color:var(--ink-secondary);">${spf.issues.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>` : ""}
        ${spf.fix ? `<div class="mt-16" style="font-size:13px; font-weight:600;">Recommended TXT Record (@):</div>${renderCodeBlock(spf.fix)}` : ""}
      `;

      document.getElementById("card-dmarc").innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
          <h3 style="margin:0;">DMARC Record</h3>
          ${badgeHtml(dmarc.status, dmarc.status === "ok" ? "Pass" : dmarc.status === "warn" ? "Monitoring" : "Missing")}
        </div>
        <p style="margin:0; font-size:14px; color:var(--ink-secondary);">${esc(dmarc.summary)}</p>
        ${dmarc.record ? renderCodeBlock(dmarc.record) : ""}
        ${dmarc.issues.length ? `<ul style="margin:12px 0 0; padding-left:18px; font-size:13.5px; color:var(--ink-secondary);">${dmarc.issues.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>` : ""}
        ${dmarc.fix ? `<div class="mt-16" style="font-size:13px; font-weight:600;">Recommended TXT Record (_dmarc):</div>${renderCodeBlock(dmarc.fix)}` : ""}
      `;

      document.getElementById("card-mx").innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
          <h3 style="margin:0;">MX Records</h3>
          ${badgeHtml(mx.status, mx.status === "ok" ? "Valid" : "Missing")}
        </div>
        <p style="margin:0; font-size:14px; color:var(--ink-secondary);">${esc(mx.summary)}</p>
        ${mx.records.length ? renderCodeBlock(mx.records.join("\n")) : ""}
      `;

      document.getElementById("card-dkim").innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
          <h3 style="margin:0;">DKIM Signature</h3>
          ${badgeHtml(dkimRes.status, dkimRes.status === "ok" ? "Detected" : "Check Selector")}
        </div>
        <p style="margin:0; font-size:14px; color:var(--ink-secondary);">${esc(dkimRes.summary)}</p>
        ${dkimRes.found.length ? renderCodeBlock(`${dkimRes.found[0].selector}._domainkey.${domain}\n${dkimRes.found[0].record}`) : ""}
      `;

      // Bind copy buttons
      resEl.querySelectorAll("[data-copy-target]").forEach((copyBtn) => {
        copyBtn.addEventListener("click", () => {
          const codeEl = document.getElementById(copyBtn.getAttribute("data-copy-target"));
          if (codeEl) window.InboxPulse.copyText(codeEl.textContent, copyBtn);
        });
      });

      // Contextual high-converting affiliate box tailored to the audit score
      const affHeadline = totalScore < 85
        ? "Fix Your Reputation & Warm Up This Domain Automatically"
        : "Your DNS Looks Solid — Now Protect Your Sender Reputation";
      const affSub = totalScore < 85
        ? "Even after adding SPF & DMARC, cold domains land in spam without 14+ days of automated warmup and inbox rotation."
        : "Top outbound teams rotate across multiple warmed inboxes so no single domain exceeds 30–50 cold emails per day.";

      window.InboxPulse.renderContextualAff(
        document.getElementById("dns-aff-mount"),
        ["instantly", "smartlead", "warmupinbox"],
        affHeadline,
        affSub
      );

      resEl.style.display = "block";
    } catch (e) {
      errEl.textContent = e.message || "DNS lookup failed. Please try again.";
      errEl.style.display = "block";
    } finally {
      loadEl.style.display = "none";
      btn.disabled = false;
    }
  }

  document.getElementById("dns-form").addEventListener("submit", function (e) {
    e.preventDefault();
    runAudit(
      document.getElementById("domain-input").value,
      document.getElementById("selector-input").value
    );
  });

  document.querySelectorAll("[data-quick-domain]").forEach((btn) => {
    btn.addEventListener("click", () => {
      runAudit(btn.getAttribute("data-quick-domain"), "");
    });
  });

  const params = new URLSearchParams(window.location.search);
  const prefill = params.get("domain");
  if (prefill) {
    document.getElementById("domain-input").value = prefill;
    window.InboxPulse.onReady(() => runAudit(prefill, params.get("selector") || ""));
  }
})();
