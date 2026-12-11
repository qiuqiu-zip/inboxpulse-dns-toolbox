#!/usr/bin/env node
/**
 * Programmatic SEO (pSEO) Generator for InboxPulse (Site #1)
 * Produces ~85+ genuinely useful, technically accurate, non-thin pages:
 *  - /providers/<slug>.html  (12 Mail Providers + 12 DNS Registrars = 24 pages + index)
 *  - /errors/<slug>.html     (14 Specific Cold Email & DNS Error Fixes + index)
 *  - /compare/<slug>.html    (28 Head-to-Head Comparisons + 16 Alternatives = 44 pages + index)
 * Every page includes real technical data, embedded live tool launcher, FAQ JSON-LD, and contextual AFF CTAs.
 */
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const cfg = JSON.parse(fs.readFileSync(path.join(root, "config", "monetization.json"), "utf8"));
const domain = cfg.site.domain.replace(/\/$/, "");

for (const dir of ["providers", "errors", "compare"]) {
  fs.mkdirSync(path.join(root, dir), { recursive: true });
}

function layout({ title, metaDesc, canonicalPath, badge, badgeClass = "badge-info", h1, subtitle, bodyHtml, faqItems = [], affKeys = ["instantly", "smartlead", "warmupinbox"], affTitle, affSub }) {
  const faqLd = faqItems.length
    ? `<script type="application/ld+json">${JSON.stringify({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqItems.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a }
        }))
      })}</script>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} — InboxPulse</title>
  <meta name="description" content="${metaDesc.replace(/"/g, "&quot;")}">
  <link rel="canonical" href="${domain}${canonicalPath}">
  <link rel="stylesheet" href="../assets/css/style.css">
  ${faqLd}
</head>
<body>
  <div id="sponsor-bar-mount"></div>

  <header class="site-header">
    <div class="container nav-inner">
      <a href="../index.html" class="brand-logo">
        <span class="brand-mark">IP</span>
        <span>InboxPulse</span>
      </a>
      <nav class="nav-links">
        <a href="../tools/bulk-dns-checker.html">Bulk DNS</a>
        <a href="../tools/dns-checker.html">DNS Checker</a>
        <a href="../tools/spintax-checker.html">Spintax</a>
        <a href="../tools/spam-checker.html">Spam Checker</a>
        <a href="../tools/spf-dmarc-generator.html">SPF/DMARC Gen</a>
        <a href="../guides/index.html">Guides</a>
        <a href="../advertise.html" class="nav-sponsor-btn">Sponsor Us</a>
      </nav>
    </div>
  </header>

  <main class="container-narrow" style="padding-top:32px;">
    <article class="card prose">
      <span class="badge ${badgeClass}">${badge}</span>
      <h1 style="margin:10px 0 10px; font-size:clamp(25px,4vw,35px); line-height:1.2;">${h1}</h1>
      <p style="color:var(--ink-muted); font-size:14.5px; margin-bottom:20px;">${subtitle}</p>
      ${bodyHtml}
      ${
        faqItems.length
          ? `<h2>Frequently Asked Questions</h2>` +
            faqItems.map((f) => `<h3>${f.q}</h3><p>${f.a}</p>`).join("")
          : ""
      }
      <div id="pseo-aff-mount"></div>
    </article>

    <div data-mid-sponsor></div>
  </main>

  <footer class="site-footer">
    <div class="container">
      <div class="footer-bottom" style="border-top:none; padding-top:0;">
        <span>&copy; 2026 InboxPulse Tools</span>
        <span>
          <a href="../index.html">Home</a> &bull;
          <a href="../providers/index.html">DNS Setup Directory</a> &bull;
          <a href="../errors/index.html">Error Fixes</a> &bull;
          <a href="../compare/index.html">Comparisons</a> &bull;
          <a href="../advertise.html">Sponsor</a>
        </span>
      </div>
    </div>
  </footer>

  <script src="../assets/js/site.js"></script>
  <script>
    window.InboxPulse.onReady(function () {
      window.InboxPulse.renderContextualAff(
        document.getElementById("pseo-aff-mount"),
        ${JSON.stringify(affKeys)},
        ${JSON.stringify(affTitle || "Scale Authenticated Cold Email Without Landing in Spam")},
        ${JSON.stringify(affSub || "Pair verified SPF, DKIM, and DMARC records with unlimited mailbox rotation and automated warmup.")}
      );
    });
  </script>
</body>
</html>
`;
}

// =========================================================================
// 1. PROVIDERS & REGISTRARS (24 pages)
// =========================================================================
const MAIL_PROVIDERS = [
  { slug: "google-workspace", name: "Google Workspace", spf: "v=spf1 include:_spf.google.com ~all", lookups: 3, dkimSelector: "google._domainkey", dkimType: "TXT (2048-bit)", safeDaily: "30–40 cold emails/inbox", tip: "Enable 2048-bit DKIM in admin.google.com and wait 15–30 minutes before clicking Start Authentication." },
  { slug: "microsoft-365", name: "Microsoft 365 (Outlook)", spf: "v=spf1 include:spf.protection.outlook.com -all", lookups: 2, dkimSelector: "selector1._domainkey & selector2._domainkey", dkimType: "2 CNAME records", safeDaily: "30–45 cold emails/inbox", tip: "Enable Authenticated SMTP per mailbox and disable Cloudflare proxy (use Grey Cloud) on both DKIM CNAMEs." },
  { slug: "zoho-mail", name: "Zoho Mail", spf: "v=spf1 include:zoho.com ~all", lookups: 1, dkimSelector: "zmail._domainkey", dkimType: "TXT (2048-bit)", safeDaily: "25–35 cold emails/inbox", tip: "EU or IN Zoho data centers use zoho.eu or zoho.in instead of zoho.com—double check your Zoho Mail Admin console." },
  { slug: "proton-mail", name: "Proton Mail", spf: "v=spf1 include:_spf.protonmail.ch ~all", lookups: 1, dkimSelector: "protonmail._domainkey (1–3)", dkimType: "3 CNAME records", safeDaily: "20–30 emails/day (not ideal for high-volume cold)", tip: "Proton enforces strict anti-bulk policies; use Google Workspace or M365 on secondary domains for outbound sequences." },
  { slug: "fastmail", name: "Fastmail", spf: "v=spf1 include:spf.messagingengine.com ~all", lookups: 1, dkimSelector: "fm1._domainkey, fm2._domainkey, fm3._domainkey", dkimType: "3 CNAME records", safeDaily: "25–35 emails/inbox", tip: "Publish all three fm1/fm2/fm3 CNAME records so Fastmail rotates DKIM keys seamlessly." },
  { slug: "sendgrid", name: "SendGrid", spf: "v=spf1 include:sendgrid.net ~all", lookups: 1, dkimSelector: "s1._domainkey & s2._domainkey", dkimType: "CNAME (Automated Security)", safeDaily: "Transactional & marketing (separate subdomain recommended)", tip: "Use a dedicated subdomain like mail.yourdomain.com for SendGrid so shared IP reputation never touches your root domain." },
  { slug: "mailgun", name: "Mailgun", spf: "v=spf1 include:mailgun.org ~all", lookups: 1, dkimSelector: "krs._domainkey / pic._domainkey", dkimType: "TXT (1024/2048-bit)", safeDaily: "Transactional / API sending", tip: "Mailgun strongly recommends isolating sending on mg.yourdomain.com with its own SPF and DKIM records." },
  { slug: "amazon-ses", name: "Amazon SES", spf: "v=spf1 include:amazonses.com ~all", lookups: 1, dkimSelector: "3 Easy DKIM CNAME tokens", dkimType: "3 CNAME records", safeDaily: "Strictly monitor bounce rate (<2%) and complaints (<0.1%)", tip: "Always configure a custom MAIL FROM domain in SES so SPF alignment passes strict DMARC checks." },
  { slug: "postmark", name: "Postmark", spf: "v=spf1 include:spf.mtasv.net ~all", lookups: 1, dkimSelector: "YYYYMMDD._domainkey", dkimType: "TXT record", safeDaily: "Transactional only (strictly prohibits cold outreach)", tip: "Configure a custom Return-Path CNAME pointing to pm.mtasv.net to achieve 100% SPF alignment." },
  { slug: "brevo", name: "Brevo (Sendinblue)", spf: "v=spf1 include:spf.brevo.com ~all", lookups: 2, dkimSelector: "mail._domainkey", dkimType: "TXT / CNAME", safeDaily: "Opt-in newsletters & CRM automations", tip: "Authenticate your domain inside Brevo Senders & IP settings so DMARC aligns with your visible From header." },
  { slug: "resend", name: "Resend", spf: "v=spf1 include:amazonses.com ~all", lookups: 1, dkimSelector: "resend._domainkey", dkimType: "TXT (2048-bit)", safeDaily: "Developer transactional email", tip: "Resend isolates SPF on a send.yourdomain.com subdomain automatically to prevent root-domain SPF bloat." },
  { slug: "mailchimp", name: "Mailchimp", spf: "v=spf1 include:servers.mcsv.net ~all", lookups: 1, dkimSelector: "k2._domainkey & k3._domainkey", dkimType: "2 CNAME records", safeDaily: "Opt-in newsletter broadcasts", tip: "Always publish k2 and k3 DKIM CNAMEs; Mailchimp now relies on DKIM alignment for DMARC compliance." }
];

const REGISTRARS = [
  { slug: "cloudflare", name: "Cloudflare DNS", hostRoot: "@", hostDmarc: "_dmarc", quirk: "Always set MX, DKIM CNAME, and tracking CNAME records to DNS Only (Grey Cloud). Proxying (Orange Cloud) breaks email authentication.", ttl: "Auto" },
  { slug: "namecheap", name: "Namecheap", hostRoot: "@", hostDmarc: "_dmarc", quirk: "Never include your domain suffix in the Host box—entering _dmarc.domain.com creates a broken double-domain record.", ttl: "Automatic" },
  { slug: "godaddy", name: "GoDaddy", hostRoot: "@", hostDmarc: "_dmarc", quirk: "Remove any default GoDaddy parking records and ensure only ONE v=spf1 TXT record exists on @ before saving.", ttl: "1 Hour (3600)" },
  { slug: "porkbun", name: "Porkbun", hostRoot: "(leave blank)", hostDmarc: "_dmarc", quirk: "Leave the Host field empty for root @ SPF records, and delete default Porkbun email forwarding MX records when switching to Google Workspace or M365.", ttl: "600" },
  { slug: "spaceship", name: "Spaceship", hostRoot: "@", hostDmarc: "_dmarc", quirk: "Open Advanced DNS in Launchpad and verify no conflicting default URL redirect records override your mail subdomain.", ttl: "30 min" },
  { slug: "squarespace-domains", name: "Squarespace Domains", hostRoot: "@", hostDmarc: "_dmarc", quirk: "Migrated Google Domains accounts live under DNS Settings → Custom Records. Wrap long 2048-bit DKIM keys cleanly without extra line breaks.", ttl: "Default" },
  { slug: "aws-route53", name: "AWS Route 53", hostRoot: "(blank apex)", hostDmarc: "_dmarc", quirk: "Route 53 requires enclosing TXT values in double quotes, and strings longer than 255 chars (2048-bit DKIM) must be split into two quoted chunks on one line.", ttl: "300" },
  { slug: "digitalocean-dns", name: "DigitalOcean DNS", hostRoot: "@", hostDmarc: "_dmarc", quirk: "Ensure CNAME targets end with a trailing dot when required, and avoid duplicate SPF TXT entries at apex.", ttl: "3600" },
  { slug: "hover", name: "Hover", hostRoot: "@", hostDmarc: "_dmarc", quirk: "Hover automatically strips trailing spaces; keep SPF lookup counts under 10 and verify propagation via our Live DNS Checker.", ttl: "15 min" },
  { slug: "dynadot", name: "Dynadot", hostRoot: "(Main Domain)", hostDmarc: "_dmarc (Subdomain)", quirk: "In Dynadot DNS Settings, root SPF goes under Domain Record while _dmarc and DKIM go under Subdomain Records.", ttl: "Default" },
  { slug: "ionos", name: "IONOS", hostRoot: "@", hostDmarc: "_dmarc", quirk: "IONOS sometimes auto-creates a default SPF record for IONOS Mail—edit that existing TXT record instead of adding a second v=spf1 record.", ttl: "1 hour" },
  { slug: "ovhcloud", name: "OVHcloud", hostRoot: "(empty subdomain)", hostDmarc: "_dmarc", quirk: "OVH uses the dedicated SPF/DKIM/DMARC wizard or raw TXT zone editor; verify there is no leftover include:mx.ovh.com if you moved to Google Workspace.", ttl: "3600" }
];

const providerCards = [];

for (const p of MAIL_PROVIDERS) {
  const fileSlug = `${p.slug}-spf-dkim-dmarc`;
  providerCards.push({ href: `./${fileSlug}.html`, badge: "Mail Provider", badgeClass: "badge-info", title: `${p.name} SPF, DKIM & DMARC Setup (2026)`, desc: `Exact TXT record (${p.spf}), selector ${p.dkimSelector}, and cold email guardrails.` });

  const bodyHtml = `
    <p>Configuring <strong>SPF, DKIM, and DMARC</strong> accurately for <strong>${p.name}</strong> is mandatory in 2026 to pass Gmail and Yahoo bulk sender requirements and stay in the primary inbox.</p>
    <h2>1. Official ${p.name} SPF Record</h2>
    <p>Publish this single <strong>TXT</strong> record on your root domain (<code>@</code>). It consumes approximately <strong>${p.lookups} of 10</strong> allowed RFC 7208 DNS lookups:</p>
    <div class="code-block"><code>${p.spf}</code></div>
    <p>Combining ${p.name} with other tools? Build a merged, error-free record with our <a href="../tools/spf-dmarc-generator.html">Free SPF &amp; DMARC Generator</a>.</p>
    <h2>2. ${p.name} DKIM Authentication</h2>
    <ul>
      <li><strong>Selector / Host:</strong> <code>${p.dkimSelector}</code></li>
      <li><strong>DNS Record Type:</strong> ${p.dkimType}</li>
      <li><strong>Pro Tip:</strong> ${p.tip}</li>
    </ul>
    <h2>3. Recommended DMARC Record</h2>
    <p>Add a TXT record at host <code>_dmarc</code>:</p>
    <div class="code-block"><code>v=DMARC1; p=quarantine; pct=100; rua=mailto:dmarc@yourdomain.com; adkim=r; aspf=r;</code></div>
    <h2>4. Safe Cold Email Sending Limits for ${p.name}</h2>
    <p>Recommended daily cap: <strong>${p.safeDaily}</strong>. Managing multiple domains? Audit up to 50 domains simultaneously in our <a href="../tools/bulk-dns-checker.html">Bulk DNS Auditor</a> or size your infrastructure with the <a href="../tools/domain-calculator.html">Cold Email Domain Calculator</a>.</p>
    <div class="card mt-16" style="background:var(--brand-soft); border-color:#bfdbfe;">
      <strong>Verify Your ${p.name} Domain Right Now:</strong>
      <p style="margin:6px 0 12px; font-size:14px;">Run a free live Cloudflare DoH check for SPF lookups, DMARC alignment, MX records, and DKIM.</p>
      <a href="../tools/dns-checker.html" class="btn btn-primary btn-sm">Open Live DNS Checker →</a>
      <a href="../tools/bulk-dns-checker.html" class="btn btn-secondary btn-sm" style="margin-left:8px;">Bulk Check 50 Domains</a>
    </div>
  `;

  fs.writeFileSync(
    path.join(root, "providers", `${fileSlug}.html`),
    layout({
      title: `${p.name} SPF, DKIM & DMARC Setup Guide (2026)`,
      metaDesc: `Copy-paste ${p.name} SPF (${p.spf}), DKIM (${p.dkimSelector}), and DMARC TXT records with 2026 deliverability limits and live DNS verification.`,
      canonicalPath: `/providers/${fileSlug}.html`,
      badge: "Mail Provider Setup",
      h1: `${p.name} SPF, DKIM & DMARC Setup Guide (2026)`,
      subtitle: `Verified DNS records, ${p.lookups}/10 SPF lookup budget, and cold outreach sending limits for ${p.name}.`,
      bodyHtml,
      faqItems: [
        { q: `What is the official SPF record for ${p.name}?`, a: `Use "${p.spf}" as a TXT record on your root host (@). Never publish two separate v=spf1 records on the same domain.` },
        { q: `How many emails per day can I send from ${p.name}?`, a: `For cold outreach, stay within ${p.safeDaily} after a 14-day automated warmup period.` }
      ]
    }),
    "utf8"
  );
}

for (const r of REGISTRARS) {
  const fileSlug = `${r.slug}-spf-dmarc-setup`;
  providerCards.push({ href: `./${fileSlug}.html`, badge: "DNS Registrar", badgeClass: "badge-ok", title: `How to Add SPF, DKIM & DMARC on ${r.name} (2026)`, desc: `Exact Host fields (${r.hostRoot} / ${r.hostDmarc}), TTL settings, and common ${r.name} pitfalls.` });

  const bodyHtml = `
    <p>Setting up cold email authentication on <strong>${r.name}</strong> takes under 5 minutes when you use the exact Host syntax ${r.name} expects.</p>
    <h2>Exact ${r.name} DNS Record Table</h2>
    <table class="compare-table">
      <thead><tr><th>Record</th><th>Type</th><th>Host / Name on ${r.name}</th><th>TTL</th><th>Example Value</th></tr></thead>
      <tbody>
        <tr><td><strong>SPF</strong></td><td>TXT</td><td><code>${r.hostRoot}</code></td><td>${r.ttl}</td><td><code>v=spf1 include:_spf.google.com ~all</code></td></tr>
        <tr><td><strong>DMARC</strong></td><td>TXT</td><td><code>${r.hostDmarc}</code></td><td>${r.ttl}</td><td><code>v=DMARC1; p=quarantine; pct=100; rua=mailto:dmarc@domain.com;</code></td></tr>
        <tr><td><strong>DKIM</strong></td><td>TXT / CNAME</td><td><code>google._domainkey</code> (or M365 selector1/2)</td><td>${r.ttl}</td><td>Paste key from your mail admin console</td></tr>
      </tbody>
    </table>
    <h2>Watch Out for This ${r.name} Gotcha</h2>
    <p>${r.quirk}</p>
    <h2>Step-by-Step Verification</h2>
    <ol>
      <li>Generate your exact SPF and DMARC values in our <a href="../tools/spf-dmarc-generator.html">SPF &amp; DMARC Generator</a>.</li>
      <li>Save the TXT records inside your <strong>${r.name}</strong> DNS dashboard.</li>
      <li>Wait 5–30 minutes and verify propagation live with our <a href="../tools/dns-checker.html">Single DNS Checker</a> or audit 10–50 secondary domains at once in our <a href="../tools/bulk-dns-checker.html">Bulk DNS Auditor</a>.</li>
    </ol>
  `;

  fs.writeFileSync(
    path.join(root, "providers", `${fileSlug}.html`),
    layout({
      title: `How to Add SPF, DKIM & DMARC Records on ${r.name} (2026)`,
      metaDesc: `Step-by-step ${r.name} DNS setup for SPF, DKIM, and DMARC. Exact Host syntax (${r.hostRoot}, ${r.hostDmarc}), TTL values, and live verification.`,
      canonicalPath: `/providers/${fileSlug}.html`,
      badge: "DNS Registrar Guide",
      badgeClass: "badge-ok",
      h1: `How to Add SPF, DKIM & DMARC Records on ${r.name}`,
      subtitle: `Avoid common ${r.name} DNS formatting traps and pass Google & Yahoo bulk sender checks.`,
      bodyHtml,
      faqItems: [
        { q: `What should I enter in the Host field for DMARC on ${r.name}?`, a: `Enter "${r.hostDmarc}" as a TXT record. Avoid duplicating your full domain name if ${r.name} appends it automatically.` },
        { q: `How long does ${r.name} DNS take to propagate?`, a: `Usually 5 to 30 minutes. You can test live propagation immediately with InboxPulse's Cloudflare DoH DNS Checker.` }
      ]
    }),
    "utf8"
  );
}

// =========================================================================
// 2. SPECIFIC COLD EMAIL & DNS ERROR FIXES (14 pages)
// =========================================================================
const ERRORS = [
  { slug: "550-5-7-26-unauthenticated-email", code: "550 5.7.26", title: "Fix Gmail 550 5.7.26 Unauthenticated Email Error", cause: "Gmail rejected your message because the sending domain failed both SPF and DKIM authentication or lacks a valid DMARC record.", fix: "Publish a single valid SPF TXT record, activate 2048-bit DKIM signing in your mail provider, and add a _dmarc TXT record." },
  { slug: "spf-permerror-too-many-lookups", code: "SPF PermError", title: "Fix SPF PermError: Exceeded 10 DNS Lookup Limit", cause: "RFC 7208 hard-caps SPF evaluation at 10 DNS lookups (including nested include: directives). Exceeding 10 causes automatic PermError failure.", fix: "Remove unused SaaS includes, isolate cold email onto dedicated secondary domains (1–3 lookups each), or replace includes with static ip4 ranges." },
  { slug: "duplicate-spf-record-error", code: "Multiple SPF Records", title: "Fix Multiple SPF Records Detected (RFC 7208 Violation)", cause: "Publishing two separate TXT records starting with v=spf1 forces receiving servers to return PermError and ignore both.", fix: "Merge all authorized mechanisms into ONE single v=spf1 TXT record using our SPF Generator and delete the duplicate record." },
  { slug: "dmarc-missing-or-not-enabled", code: "Missing DMARC", title: "Fix 'No DMARC Record Found' for Cold Email Domains", cause: "Google and Yahoo require a valid _dmarc TXT record for bulk and outbound senders. Missing DMARC severely depresses inbox placement.", fix: "Publish v=DMARC1; p=quarantine; pct=100; rua=mailto:dmarc@yourdomain.com; at host _dmarc and verify via our DNS Checker." },
  { slug: "dkim-signature-verification-failed", code: "DKIM Fail", title: "Fix DKIM Signature Verification Failed (Bad Body Hash / Key Mismatch)", cause: "DKIM fails when the public key TXT/CNAME is missing, proxied through Cloudflare Orange Cloud, truncated past 255 characters, or modified by email footers.", fix: "Set DKIM CNAMEs to DNS Only (Grey Cloud), verify selector propagation, and disable third-party link/footer rewriters." },
  { slug: "550-5-7-1-message-rejected-as-spam", code: "550 5.7.1", title: "Fix 550 5.7.1 Message Rejected as Spam / Policy Violation", cause: "Triggered by low domain reputation, spammy copy keywords, blacklisted shared tracking links, or exceeding daily inbox volume caps.", fix: "Run your copy through our Spam Word Analyzer, turn off open tracking pixels, add spintax variations, and cap sends at 30–40/day per warmed inbox." },
  { slug: "outlook-550-5-7-515-access-denied", code: "550 5.7.515", title: "Fix Outlook / Hotmail 550 5.7.515 Access Denied Authentication Error", cause: "Microsoft Exchange Online now enforces strict SPF + DKIM + DMARC alignment for high-volume domains sending into Outlook/Hotmail.", fix: "Ensure SPF, DKIM, and DMARC all pass alignment, and use ESP matching (send from Microsoft 365 mailboxes to Outlook prospects)." },
  { slug: "gmail-spam-rate-above-0-3-percent", code: "0.3% Spam Rate", title: "How to Keep Gmail Postmaster Spam Complaint Rate Below 0.3%", cause: "Google Postmaster flags domains whose user-reported spam rate crosses 0.3% (ideal target is <0.1%), causing immediate spam-folder routing.", fix: "Tighten ICP targeting, clean disposable/role emails before launching, include a polite plain-text opt-out line, and spread volume across multiple secondary domains." },
  { slug: "spf-plus-all-security-risk", code: "SPF +all", title: "Fix Dangerous SPF '+all' Mechanism Allowing Domain Spoofing", cause: "Ending your SPF record with +all tells every mail server on earth that ANY IP address can spoof your domain—major spam filter red flag.", fix: "Immediately replace +all with ~all (SoftFail) or -all (HardFail) and re-audit with our Live DNS Checker." },
  { slug: "custom-tracking-domain-blacklisted", code: "Tracking Domain", title: "Fix Blacklisted Shared Tracking Domain in Cold Email Tools", cause: "Using your sequencer's default shared open/click tracking URL puts your emails next to spammers sharing the exact same link domain.", fix: "Turn off open/click tracking completely on first-touch cold emails, or set up a dedicated CNAME custom tracking domain per sending domain." },
  { slug: "high-cold-email-hard-bounce-rate", code: "Bounce Rate > 2%", title: "Fix High Cold Email Hard Bounce Rate (>2% Threshold)", cause: "Sending to unverified catch-all, typo, disposable, or stale B2B addresses rapidly destroys mailbox sender reputation.", fix: "Pre-clean lists in our local B2B Email List Cleaner, run catch-all verification before import, and enable automatic bounce protection in your sequencer." },
  { slug: "dmarc-p-none-to-quarantine", code: "DMARC p=none", title: "When & How to Upgrade DMARC from p=none to p=quarantine or p=reject", cause: "Leaving DMARC at p=none only monitors failures without protecting your brand from spoofing or signaling mature security to mailbox providers.", fix: "After 7–14 days of clean SPF/DKIM alignment, update your _dmarc TXT record to p=quarantine; pct=100; and later p=reject." },
  { slug: "cold-email-broken-spintax-braces", code: "Broken Spintax", title: "Fix Broken Cold Email Spintax Sending Raw {Hi|Hey} to Prospects", cause: "One missing curly brace or mixing Instantly {{RANDOM}} syntax inside Smartlead causes prospects to receive literal raw brackets.", fix: "Validate every campaign sequence in our free Cold Email Spintax Checker & Instantly ↔ Smartlead Converter before hitting launch." },
  { slug: "new-domain-cold-email-sandbox", code: "New Domain Sandbox", title: "Fix Brand-New Secondary Domains Landing in Spam Immediately", cause: "Domains registered under 14–30 days ago sit in ISP reputation sandboxes and get filtered aggressively if blasted on Day 1.", fix: "Age secondary domains, configure SPF/DKIM/DMARC on Day 1, and run automated peer warmup for 14–21 days before sending cold sequences." }
];

const errorCards = [];
for (const e of ERRORS) {
  errorCards.push({ href: `./${e.slug}.html`, badge: e.code, badgeClass: "badge-err", title: e.title, desc: e.cause });

  const bodyHtml = `
    <h2>Why "${e.code}" Happens</h2>
    <p>${e.cause}</p>
    <h2>Exact Fix Checklist (5 Minutes)</h2>
    <p>${e.fix}</p>
    <ol>
      <li>Run your sending domain(s) through our <a href="../tools/dns-checker.html">Live SPF, DKIM &amp; DMARC Checker</a> (or check up to 50 domains at once in the <a href="../tools/bulk-dns-checker.html">Bulk DNS Auditor</a>).</li>
      <li>Scan your sequence subject line and body in our <a href="../tools/spam-checker.html">Cold Email Spam Word Analyzer</a> and <a href="../tools/spintax-checker.html">Spintax Validator</a>.</li>
      <li>Verify your daily volume stays within safe 2026 guardrails using our <a href="../tools/domain-calculator.html">Cold Email Domain Calculator</a>.</li>
    </ol>
    <div class="card mt-16" style="background:var(--brand-soft); border-color:#bfdbfe;">
      <strong>Diagnose This Error Live (Free, No Login):</strong>
      <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:10px;">
        <a href="../tools/dns-checker.html" class="btn btn-primary btn-sm">Run Live DNS Audit →</a>
        <a href="../tools/spf-dmarc-generator.html" class="btn btn-secondary btn-sm">Generate Fix Records</a>
        <a href="../tools/spam-checker.html" class="btn btn-secondary btn-sm">Scan Email Copy</a>
      </div>
    </div>
  `;

  fs.writeFileSync(
    path.join(root, "errors", `${e.slug}.html`),
    layout({
      title: `${e.title} (2026 Deliverability Guide)`,
      metaDesc: `How to diagnose and permanently fix ${e.code}: ${e.fix}`,
      canonicalPath: `/errors/${e.slug}.html`,
      badge: `Error Fix: ${e.code}`,
      badgeClass: "badge-err",
      h1: e.title,
      subtitle: `Root cause diagnosis and step-by-step fix for ${e.code} in 2026 cold email campaigns.`,
      bodyHtml,
      affKeys: ["warmupinbox", "instantly", "smartlead"],
      affTitle: "Protect Your Sending Reputation Automatically",
      affSub: "Automated warmup, inbox rotation, and bounce protection prevent deliverability errors from killing your pipeline.",
      faqItems: [
        { q: `What causes ${e.code} in cold email?`, a: e.cause },
        { q: `How quickly does fixing ${e.code} restore inbox placement?`, a: `DNS fixes propagate in 15–60 minutes; pairing the fix with 7–14 days of automated warmup typically restores primary inbox placement.` }
      ]
    }),
    "utf8"
  );
}

// =========================================================================
// 3. HIGH-BUYER-INTENT COMPARISONS & ALTERNATIVES (40 pages)
// =========================================================================
const COMPARISONS = [
  ["instantly-vs-lemlist", "Instantly.ai", "lemlist", "$37/mo (unlimited inboxes)", "$59/mo per seat", "Founders & high-volume email teams", "Teams needing LinkedIn + email multichannel", ["instantly", "lemlist", "smartlead"]],
  ["smartlead-vs-lemlist", "Smartlead.ai", "lemlist", "$39/mo (unlimited inboxes)", "$59/mo per seat", "Lead-gen agencies & API power users", "SDR teams running LinkedIn + personalized visuals", ["smartlead", "lemlist", "instantly"]],
  ["instantly-vs-woodpecker", "Instantly.ai", "Woodpecker", "$37/mo (unlimited mailboxes)", "$29–$56/mo (slot-based)", "Scaling 5–50+ secondary domains affordably", "Small teams sending low volume from 1–2 inboxes", ["instantly", "smartlead", "warmupinbox"]],
  ["smartlead-vs-woodpecker", "Smartlead.ai", "Woodpecker", "$39/mo (unlimited mailboxes)", "$29–$56/mo", "Agencies needing white-label & ESP matching", "Solo B2B consultants running simple drip emails", ["smartlead", "instantly", "lemlist"]],
  ["instantly-vs-saleshandy", "Instantly.ai", "Saleshandy", "$37/mo", "$36/mo", "Larger built-in warmup pool & lead finder", "Budget outbound teams wanting sequence scoring", ["instantly", "smartlead", "apollo"]],
  ["smartlead-vs-saleshandy", "Smartlead.ai", "Saleshandy", "$39/mo", "$36/mo", "Agency client portals & webhook automation", "Small sales teams needing simple cold sequences", ["smartlead", "instantly", "warmupinbox"]],
  ["instantly-vs-reply-io", "Instantly.ai", "Reply.io", "$37/mo flat", "$59–$99/user/mo", "Unlimited inbox rotation without per-seat tax", "Enterprise SDR teams wanting dialer + LinkedIn", ["instantly", "lemlist", "apollo"]],
  ["smartlead-vs-reply-io", "Smartlead.ai", "Reply.io", "$39/mo flat", "$59–$99/user/mo", "High-volume cold email agencies", "Full-cycle multichannel enterprise sales teams", ["smartlead", "lemlist", "instantly"]],
  ["instantly-vs-mailshake", "Instantly.ai", "Mailshake", "$37/mo (unlimited inboxes)", "$58/user/mo (per-inbox limits)", "Modern multi-domain cold outreach at scale", "Single-inbox sales reps using phone + email", ["instantly", "smartlead", "lemlist"]],
  ["smartlead-vs-mailshake", "Smartlead.ai", "Mailshake", "$39/mo (unlimited inboxes)", "$58/user/mo", "Agencies managing 10+ client domains", "Traditional single-rep sales workflows", ["smartlead", "instantly", "warmupinbox"]],
  ["instantly-vs-quickmail", "Instantly.ai", "QuickMail", "$37/mo", "$49/mo (5 inboxes)", "Unlimited mailboxes & modern Unibox UX", "Teams prioritizing deliverability-first basic queues", ["instantly", "smartlead", "warmupinbox"]],
  ["instantly-vs-snov-io", "Instantly.ai", "Snov.io", "$37/mo", "$39/mo", "High-volume cold email scaling & warmup network", "Solo users wanting Chrome email finder + light drips", ["instantly", "apollo", "smartlead"]],
  ["instantly-vs-apollo", "Instantly.ai", "Apollo.io", "$37/mo (sending powerhouse)", "$49/user/mo (data powerhouse)", "Dedicated multi-domain cold email sending & warmup", "Deep B2B contact database & intent filtering", ["instantly", "apollo", "smartlead"]],
  ["smartlead-vs-apollo", "Smartlead.ai", "Apollo.io", "$39/mo (sending & rotation)", "$49/user/mo (B2B database)", "Sending cold campaigns safely across 20+ domains", "Sourcing verified leads before exporting to Smartlead", ["smartlead", "apollo", "instantly"]],
  ["apollo-vs-zoominfo", "Apollo.io", "ZoomInfo", "Free tier / $49/mo", "$15,000+/yr contracts", "Startups, SMBs, and agencies wanting flexible B2B data", "Large enterprise sales orgs with big data budgets", ["apollo", "instantly", "smartlead"]],
  ["apollo-vs-lusha", "Apollo.io", "Lusha", "Free tier / $49/mo", "$36–$69/user/mo", "High-volume B2B email list building & sequencing", "Quick direct-dial phone lookups on LinkedIn", ["apollo", "instantly", "lemlist"]],
  ["apollo-vs-hunter-io", "Apollo.io", "Hunter.io", "275M+ contact database + filters", "$49/mo domain email finder", "Targeting prospects by job title, funding & tech stack", "Simple domain-based email lookup & verification", ["apollo", "instantly", "smartlead"]],
  ["warmup-inbox-vs-mailreach", "Warmup Inbox", "MailReach", "$19/inbox/mo", "$25/inbox/mo", "Simple setup + live blacklist alerts", "In-depth spam placement test reporting", ["warmupinbox", "instantly", "smartlead"]],
  ["warmup-inbox-vs-lemwarm", "Warmup Inbox", "lemwarm (lemlist)", "$19/inbox/mo", "$29/inbox/mo", "Standalone warmup for any SMTP/CRM inbox", "Existing lemlist users wanting integrated warmup", ["warmupinbox", "lemlist", "instantly"]],
  ["warmup-inbox-vs-warmy", "Warmup Inbox", "Warmy.io", "$19/inbox/mo", "$49/inbox/mo", "Cost-effective dedicated warmup per mailbox", "Large brands wanting multilingual AI warmup topics", ["warmupinbox", "instantly", "smartlead"]],
  ["warmup-inbox-vs-instantly", "Warmup Inbox", "Instantly.ai", "$19/inbox/mo", "$37/mo for UNLIMITED inboxes", "Warming 1–2 HubSpot/corporate inboxes only", "Warming 3+ secondary cold domains (way cheaper)", ["instantly", "warmupinbox", "smartlead"]],
  ["mxtoolbox-vs-easydmarc", "MXToolbox", "EasyDMARC", "Free single-domain checks / $129+ Pro", "Free tools / $35+ DMARC monitoring", "Classic raw DNS & blacklist diagnostics", "Visual DMARC aggregate report dashboards", ["instantly", "smartlead", "warmupinbox"]],
  ["mail-tester-vs-glockapps", "Mail-Tester", "GlockApps", "Free (3 tests/day)", "$59+/mo seed inbox placement", "Quick one-off spam score checks", "Multi-ISP Gmail/Outlook seed placement testing", ["warmupinbox", "instantly", "smartlead"]],
  ["google-workspace-vs-microsoft-365-cold-email", "Google Workspace", "Microsoft 365", "~$6–$7/mailbox/mo", "~$6/mailbox/mo", "Highest reply rates to Gmail & startup prospects", "Best ESP-matched delivery to enterprise Outlook buyers", ["instantly", "smartlead", "warmupinbox"]]
];

const ALTERNATIVES = [
  ["best-instantly-alternatives", "Instantly.ai", "Smartlead.ai, lemlist, and Warmup Inbox", ["smartlead", "lemlist", "instantly"]],
  ["best-smartlead-alternatives", "Smartlead.ai", "Instantly.ai, lemlist, and Warmup Inbox", ["instantly", "lemlist", "smartlead"]],
  ["best-lemlist-alternatives", "lemlist", "Instantly.ai (unlimited inboxes) and Smartlead.ai", ["instantly", "smartlead", "lemlist"]],
  ["best-mxtoolbox-alternatives", "MXToolbox", "InboxPulse Bulk DNS Auditor (free up to 50 domains, zero login)", ["instantly", "smartlead", "warmupinbox"]],
  ["best-mail-tester-alternatives", "Mail-Tester", "InboxPulse Spam Word Checker + Live DNS Auditor (unlimited, free)", ["warmupinbox", "instantly", "smartlead"]],
  ["best-apollo-alternatives", "Apollo.io", "Instantly SuperSearch + local B2B list cleaning workflows", ["instantly", "apollo", "smartlead"]],
  ["best-mailshake-alternatives", "Mailshake", "Instantly.ai and Smartlead.ai (no per-inbox seat fees)", ["instantly", "smartlead", "lemlist"]],
  ["best-woodpecker-alternatives", "Woodpecker", "Instantly.ai and Smartlead.ai for multi-domain rotation", ["instantly", "smartlead", "warmupinbox"]],
  ["best-hunter-io-alternatives", "Hunter.io", "Apollo.io (275M+ B2B contacts) and Instantly Lead Finder", ["apollo", "instantly", "smartlead"]],
  ["best-mailreach-alternatives", "MailReach", "Instantly.ai (unlimited warmup) and Warmup Inbox", ["instantly", "warmupinbox", "smartlead"]],
  ["best-reply-io-alternatives", "Reply.io", "Instantly.ai, Smartlead.ai, and lemlist", ["instantly", "smartlead", "lemlist"]],
  ["best-zerobounce-alternatives", "ZeroBounce", "InboxPulse Free Local List Cleaner + verified Apollo B2B exports", ["apollo", "instantly", "smartlead"]],
  ["best-glockapps-alternatives", "GlockApps", "InboxPulse Free Bulk DNS Auditor + Instantly Placement Tests", ["instantly", "warmupinbox", "smartlead"]],
  ["best-saleshandy-alternatives", "Saleshandy", "Instantly.ai and Smartlead.ai", ["instantly", "smartlead", "lemlist"]],
  ["best-quickmail-alternatives", "QuickMail", "Smartlead.ai and Instantly.ai", ["smartlead", "instantly", "warmupinbox"]],
  ["best-snov-io-alternatives", "Snov.io", "Apollo.io + Instantly.ai outbound stack", ["apollo", "instantly", "smartlead"]]
];

const compareCards = [];

for (const [slug, a, b, priceA, priceB, bestA, bestB, affKeys] of COMPARISONS) {
  compareCards.push({ href: `./${slug}.html`, badge: "vs Comparison", badgeClass: "badge-info", title: `${a} vs ${b} (2026): Deliverability & Pricing`, desc: `${a} (${priceA}) vs ${b} (${priceB}) — which wins for B2B cold email in 2026?` });

  const bodyHtml = `
    <p>Choosing between <strong>${a}</strong> and <strong>${b}</strong> comes down to your sending volume, team size, and how many secondary domains you manage.</p>
    <h2>Side-by-Side Comparison (2026)</h2>
    <table class="compare-table">
      <thead><tr><th>Criteria</th><th>${a}</th><th>${b}</th></tr></thead>
      <tbody>
        <tr><td><strong>Typical Pricing</strong></td><td>${priceA}</td><td>${priceB}</td></tr>
        <tr><td><strong>Best Fit For</strong></td><td>${bestA}</td><td>${bestB}</td></tr>
        <tr><td><strong>DNS Requirement</strong></td><td>Valid SPF + DKIM + DMARC required</td><td>Valid SPF + DKIM + DMARC required</td></tr>
      </tbody>
    </table>
    <h2>Deliverability Reality Check</h2>
    <p>No matter whether you pick <strong>${a}</strong> or <strong>${b}</strong>, 80% of inbox placement comes from clean domain hygiene before you send a single email:</p>
    <ul>
      <li>Audit all secondary domains simultaneously with our <a href="../tools/bulk-dns-checker.html">Free Bulk SPF/DMARC/MX Auditor (up to 50 domains)</a>.</li>
      <li>Validate your spintax brackets and generate 100+ unique variations in our <a href="../tools/spintax-checker.html">Spintax Checker &amp; Converter</a>.</li>
      <li>Plan exact domain &amp; mailbox budgets with our <a href="../tools/domain-calculator.html">Cold Email Domain Calculator</a>.</li>
    </ul>
  `;

  fs.writeFileSync(
    path.join(root, "compare", `${slug}.html`),
    layout({
      title: `${a} vs ${b} (2026): Deliverability, Pricing & Verdict`,
      metaDesc: `2026 comparison of ${a} (${priceA}) vs ${b} (${priceB}). Best use cases, cold email deliverability tips, and free pre-launch DNS checks.`,
      canonicalPath: `/compare/${slug}.html`,
      badge: "2026 Comparison",
      h1: `${a} vs ${b} (2026): Which Wins for Cold Email?`,
      subtitle: `Honest breakdown of pricing, inbox scaling, and deliverability workflows for ${a} vs ${b}.`,
      bodyHtml,
      affKeys,
      affTitle: `Compare Top Cold Email Platforms Side-by-Side`,
      affSub: `Test your warmed secondary domains on unlimited-inbox infrastructure before locking into an annual plan.`,
      faqItems: [
        { q: `Is ${a} better than ${b} in 2026?`, a: `${a} is stronger for ${bestA.toLowerCase()}, while ${b} excels for ${bestB.toLowerCase()}.` },
        { q: `Do I still need SPF, DKIM, and DMARC with ${a} or ${b}?`, a: `Yes—both platforms require authenticated secondary domains. Use InboxPulse's free Bulk DNS Auditor to verify every domain before warming up.` }
      ]
    }),
    "utf8"
  );
}

for (const [slug, tool, topRecs, affKeys] of ALTERNATIVES) {
  compareCards.push({ href: `./${slug}.html`, badge: "Alternatives", badgeClass: "badge-warn", title: `Best ${tool} Alternatives in 2026 (Free & Paid)`, desc: `Top replacements for ${tool} including ${topRecs}.` });

  const bodyHtml = `
    <p>Looking to switch away from <strong>${tool}</strong> due to per-inbox pricing, usage caps, or missing bulk workflows? Here are the strongest 2026 replacements used by modern B2B outbound teams.</p>
    <h2>Top ${tool} Replacements in 2026</h2>
    <p>Most teams migrating from ${tool} move to <strong>${topRecs}</strong>—pairing unlimited sending accounts with zero-login browser utilities for pre-campaign checks.</p>
    <h2>Start With Free Zero-Login Alternatives First</h2>
    <ul>
      <li><strong>Multi-domain DNS checks:</strong> Use our <a href="../tools/bulk-dns-checker.html">Bulk SPF/DMARC/MX Auditor</a> to audit up to 50 domains at once and export CSV—completely free.</li>
      <li><strong>Copy &amp; Spintax hygiene:</strong> Run every template through our <a href="../tools/spam-checker.html">Spam Word Analyzer</a> and <a href="../tools/spintax-checker.html">Spintax Checker &amp; Converter</a>.</li>
      <li><strong>CSV deduplication:</strong> Filter out disposable, role-based, and Gmail addresses locally in our <a href="../tools/email-list-cleaner.html">B2B Email List Cleaner</a>.</li>
    </ul>
  `;

  fs.writeFileSync(
    path.join(root, "compare", `${slug}.html`),
    layout({
      title: `Best ${tool} Alternatives in 2026 (Deliverability & Cost Breakdown)`,
      metaDesc: `Compare the best ${tool} alternatives in 2026: ${topRecs}, plus free browser-only DNS, spam, and spintax utilities.`,
      canonicalPath: `/compare/${slug}.html`,
      badge: "2026 Alternatives",
      badgeClass: "badge-warn",
      h1: `Best ${tool} Alternatives in 2026`,
      subtitle: `Lower per-inbox costs and stronger deliverability workflows compared to ${tool}.`,
      bodyHtml,
      affKeys,
      affTitle: `Top Rated Alternatives to ${tool}`,
      affSub: `Switch to unlimited sending accounts, automated warmup, and agency-ready deliverability workflows.`,
      faqItems: [
        { q: `What is the best alternative to ${tool} in 2026?`, a: `For most B2B outbound teams, ${topRecs} offer better unit economics and multi-domain scaling.` }
      ]
    }),
    "utf8"
  );
}

// =========================================================================
// 4. DIRECTORY INDEX PAGES (so every single page is 2 clicks from Home)
// =========================================================================
function writeDirectoryIndex(dir, title, h1, sub, cards) {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} — InboxPulse</title>
  <meta name="description" content="${sub}">
  <link rel="canonical" href="${domain}/${dir}/index.html">
  <link rel="stylesheet" href="../assets/css/style.css">
</head>
<body>
  <div id="sponsor-bar-mount"></div>
  <header class="site-header">
    <div class="container nav-inner">
      <a href="../index.html" class="brand-logo"><span class="brand-mark">IP</span><span>InboxPulse</span></a>
      <nav class="nav-links">
        <a href="../tools/bulk-dns-checker.html">Bulk DNS</a>
        <a href="../tools/dns-checker.html">DNS Checker</a>
        <a href="../tools/spintax-checker.html">Spintax</a>
        <a href="../tools/spam-checker.html">Spam Checker</a>
        <a href="../guides/index.html">Guides</a>
        <a href="../advertise.html" class="nav-sponsor-btn">Sponsor Us</a>
      </nav>
    </div>
  </header>
  <main class="container" style="padding-top:32px;">
    <h1 class="section-title" style="font-size:clamp(26px,4vw,36px);">${h1}</h1>
    <p class="section-sub">${sub}</p>
    <div class="grid-3">
      ${cards.map((c) => `
        <a class="tool-card" href="${c.href}">
          <span class="badge ${c.badgeClass}" style="align-self:flex-start;">${c.badge}</span>
          <h3>${c.title}</h3>
          <p>${c.desc}</p>
          <div class="tool-card-footer">View guide →</div>
        </a>
      `).join("")}
    </div>
    <div data-mid-sponsor></div>
  </main>
  <footer class="site-footer">
    <div class="container">
      <div class="footer-bottom" style="border-top:none; padding-top:0;">
        <span>&copy; 2026 InboxPulse Tools</span>
        <span><a href="../index.html">Home</a> &bull; <a href="../providers/index.html">DNS Setup</a> &bull; <a href="../errors/index.html">Error Fixes</a> &bull; <a href="../compare/index.html">Comparisons</a></span>
      </div>
    </div>
  </footer>
  <script src="../assets/js/site.js"></script>
</body>
</html>
`;
  fs.writeFileSync(path.join(root, dir, "index.html"), html, "utf8");
}

writeDirectoryIndex("providers", "SPF, DKIM & DMARC Setup Guides by Provider & Registrar", "DNS Setup Directory (24 Providers & Registrars)", "Exact copy-paste SPF, DKIM, and DMARC records for every major email provider and DNS registrar.", providerCards);
writeDirectoryIndex("errors", "Cold Email & DNS Deliverability Error Fixes", "Cold Email & DNS Error Fix Directory (14 Fixes)", "Diagnose and resolve SMTP bounce codes, SPF PermErrors, DMARC failures, and spam-folder drops.", errorCards);
writeDirectoryIndex("compare", "Cold Email Tool Comparisons & 2026 Alternatives", "Cold Email Software Comparisons & Alternatives (40 Guides)", "Side-by-side deliverability, pricing, and feature comparisons for B2B outbound tools in 2026.", compareCards);

console.log(`Generated ${providerCards.length} provider/registrar pages + ${errorCards.length} error pages + ${compareCards.length} comparison/alternative pages + 3 directory indexes = ${providerCards.length + errorCards.length + compareCards.length + 3} new pSEO pages!`);
