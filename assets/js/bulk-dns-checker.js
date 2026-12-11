/**
 * Bulk Multi-Domain SPF, DMARC & MX Auditor (Up to 50 domains via Cloudflare/Google DoH)
 */
(function () {
  const esc = (s) => window.InboxPulse.escapeHtml(s);
  let latestRows = [];

  function parseDomains(raw) {
    const tokens = String(raw || "")
      .split(/[\r\n,;\t ]+/)
      .map((s) => s.trim().toLowerCase())
      .map((s) => (s.includes("@") ? s.split("@").pop() : s))
      .map((s) => s.replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/^www\./, "").replace(/:\d+$/, ""))
      .filter((s) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/.test(s));
    return Array.from(new Set(tokens)).slice(0, 50);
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
    return [];
  }

  function stripQuotes(txt) {
    return String(txt || "").replace(/^"|"$/g, "").replace(/"\s*"/g, "");
  }

  async function auditSingleDomain(domain) {
    const [txtAns, dmarcAns, mxAns] = await Promise.all([
      queryDoH(domain, "TXT"),
      queryDoH(`_dmarc.${domain}`, "TXT"),
      queryDoH(domain, "MX")
    ]);

    // SPF
    const spfRecs = txtAns.map((r) => stripQuotes(r.data)).filter((t) => /^v=spf1(\s|$)/i.test(t));
    let spfStatus = "err";
    let spfLabel = "Missing";
    let spfScore = 0;
    const fixes = [];

    if (spfRecs.length > 1) {
      spfLabel = `Duplicate (${spfRecs.length})`;
      spfScore = 10;
      fixes.push("Merge duplicate SPF records into one");
    } else if (spfRecs.length === 1) {
      const rec = spfRecs[0];
      const lookups = (rec.match(/\b(include:|a:|a\b|mx:|mx\b|ptr:|exists:|redirect=)/gi) || []).length;
      if (/\+all\b/i.test(rec)) {
        spfStatus = "err";
        spfLabel = "Unsafe (+all)";
        spfScore = 5;
        fixes.push("Replace +all with ~all");
      } else if (lookups > 10) {
        spfStatus = "err";
        spfLabel = `PermError (${lookups}/10)`;
        spfScore = 12;
        fixes.push(`Reduce SPF lookups (${lookups} > 10)`);
      } else if (lookups >= 8) {
        spfStatus = "warn";
        spfLabel = `Near Cap (${lookups}/10)`;
        spfScore = 30;
        fixes.push("Watch SPF lookup budget");
      } else {
        spfStatus = "ok";
        spfLabel = `Pass (${lookups}/10)`;
        spfScore = 38;
      }
    } else {
      fixes.push("Publish v=spf1 TXT record");
    }

    // DMARC
    const dmarcRecs = dmarcAns.map((r) => stripQuotes(r.data)).filter((t) => /^v=DMARC1/i.test(t));
    let dmarcStatus = "err";
    let dmarcLabel = "Missing";
    let dmarcScore = 0;
    if (dmarcRecs.length > 0) {
      const m = dmarcRecs[0].match(/\bp=(none|quarantine|reject)/i);
      const pol = m ? m[1].toLowerCase() : "unknown";
      if (pol === "reject" || pol === "quarantine") {
        dmarcStatus = "ok";
        dmarcLabel = `p=${pol}`;
        dmarcScore = 38;
      } else if (pol === "none") {
        dmarcStatus = "warn";
        dmarcLabel = "p=none";
        dmarcScore = 26;
        fixes.push("Upgrade DMARC from p=none to p=quarantine");
      } else {
        dmarcLabel = "Invalid";
        dmarcScore = 10;
        fixes.push("Fix DMARC syntax");
      }
    } else {
      fixes.push("Add _dmarc TXT record");
    }

    // MX
    let mxProvider = "Missing MX";
    let mxScore = 0;
    if (mxAns.length > 0) {
      mxScore = 24;
      const joined = mxAns.map((r) => String(r.data || "")).join(" ").toLowerCase();
      if (joined.includes("google.com") || joined.includes("googlemail.com")) mxProvider = "Google Workspace";
      else if (joined.includes("outlook.com") || joined.includes("protection.outlook")) mxProvider = "Microsoft 365";
      else if (joined.includes("zoho.")) mxProvider = "Zoho Mail";
      else if (joined.includes("protonmail.ch")) mxProvider = "Proton Mail";
      else if (joined.includes("mimecast") || joined.includes("pphosted")) mxProvider = "Enterprise Gateway";
      else if (joined.includes("cloudflare.net")) mxProvider = "Cloudflare Routing";
      else mxProvider = "Custom SMTP";
    } else {
      fixes.push("Configure MX records");
    }

    const score = Math.min(100, spfScore + dmarcScore + mxScore);
    return {
      domain,
      score,
      mxProvider,
      spfStatus,
      spfLabel,
      dmarcStatus,
      dmarcLabel,
      action: fixes.length ? fixes.join("; ") : "Ready for warmup & outreach"
    };
  }

  function badge(status, text) {
    const cls = status === "ok" ? "badge-ok" : status === "warn" ? "badge-warn" : "badge-err";
    return `<span class="badge ${cls}">${esc(text)}</span>`;
  }

  function renderTable() {
    const tbody = document.getElementById("bulk-table-body");
    tbody.innerHTML = latestRows.map((r) => {
      const scoreStatus = r.score >= 85 ? "ok" : r.score >= 60 ? "warn" : "err";
      return `
        <tr>
          <td>
            <a href="./dns-checker.html?domain=${encodeURIComponent(r.domain)}" style="font-family:var(--font-mono); font-weight:600;">
              ${esc(r.domain)}
            </a>
          </td>
          <td>${badge(scoreStatus, r.score + "/100")}</td>
          <td>${esc(r.mxProvider)}</td>
          <td>${badge(r.spfStatus, r.spfLabel)}</td>
          <td>${badge(r.dmarcStatus, r.dmarcLabel)}</td>
          <td style="font-size:13.5px; color:var(--ink-secondary);">${esc(r.action)}</td>
        </tr>
      `;
    }).join("");

    document.getElementById("bk-total").textContent = String(latestRows.length);
    document.getElementById("bk-ready").textContent = String(latestRows.filter((r) => r.score >= 85).length);
    document.getElementById("bk-warn").textContent = String(latestRows.filter((r) => r.score >= 60 && r.score < 85).length);
    document.getElementById("bk-fail").textContent = String(latestRows.filter((r) => r.score < 60).length);
  }

  async function runBulk() {
    const domains = parseDomains(document.getElementById("bulk-domains-input").value);
    const statusEl = document.getElementById("bulk-status-text");
    if (!domains.length) {
      statusEl.textContent = "Please paste at least one valid domain name.";
      return;
    }

    const btn = document.getElementById("run-bulk-btn");
    const progWrap = document.getElementById("bulk-progress-wrap");
    const progBar = document.getElementById("bulk-progress-bar");
    const resSec = document.getElementById("bulk-results-section");

    btn.disabled = true;
    latestRows = [];
    progWrap.style.display = "block";
    progBar.style.width = "5%";
    resSec.style.display = "block";
    statusEl.textContent = `Auditing 0 / ${domains.length} domains...`;

    const concurrency = 5;
    let completed = 0;
    const queue = domains.slice();

    async function worker() {
      while (queue.length > 0) {
        const d = queue.shift();
        const row = await auditSingleDomain(d);
        latestRows.push(row);
        completed++;
        progBar.style.width = Math.round((completed / domains.length) * 100) + "%";
        statusEl.textContent = `Audited ${completed} / ${domains.length} domains`;
        renderTable();
      }
    }

    await Promise.all(Array.from({ length: Math.min(concurrency, domains.length) }, () => worker()));

    // Sort worst score first so broken domains stand out immediately
    latestRows.sort((a, b) => a.score - b.score);
    renderTable();

    window.InboxPulse.renderContextualAff(
      document.getElementById("bulk-aff-mount"),
      ["smartlead", "instantly", "warmupinbox"],
      "Managing 10–50+ Cold Email Domains? Automate Rotation & Warmup",
      "Connect all your audited secondary domains with unlimited mailboxes, auto-rotating IPs, and automated warmup pools."
    );

    btn.disabled = false;
  }

  document.getElementById("run-bulk-btn").addEventListener("click", runBulk);

  document.getElementById("load-bulk-sample").addEventListener("click", () => {
    document.getElementById("bulk-domains-input").value = [
      "stripe.com",
      "hubspot.com",
      "instantly.ai",
      "smartlead.ai",
      "notion.so",
      "example.com"
    ].join("\n");
    runBulk();
  });

  document.getElementById("clear-bulk-btn").addEventListener("click", () => {
    document.getElementById("bulk-domains-input").value = "";
    document.getElementById("bulk-results-section").style.display = "none";
    document.getElementById("bulk-progress-wrap").style.display = "none";
    document.getElementById("bulk-status-text").textContent = "";
    latestRows = [];
  });

  document.getElementById("copy-failed-btn").addEventListener("click", function () {
    const failed = latestRows.filter((r) => r.score < 85).map((r) => r.domain).join("\n");
    window.InboxPulse.copyText(failed || "All domains scored 85+!", this);
  });

  document.getElementById("export-bulk-csv").addEventListener("click", () => {
    const header = "domain,score,mx_provider,spf,dmarc,action_needed";
    const lines = latestRows.map((r) =>
      [r.domain, r.score, r.mxProvider, r.spfLabel, r.dmarcLabel, r.action]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(",")
    );
    const blob = new Blob([header + "\n" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "bulk-dns-deliverability-audit.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  });
})();
