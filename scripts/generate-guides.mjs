#!/usr/bin/env node
/**
 * Generates 7 long-tail, high-buyer-intent SEO guides + /guides/index.html
 * Each guide has unique practical technical instructions, copy-paste DNS records,
 * internal links to our 5 free tools, and contextual affiliate CTAs.
 */
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const cfg = JSON.parse(fs.readFileSync(path.join(root, "config", "monetization.json"), "utf8"));
const domain = cfg.site.domain.replace(/\/$/, "");

const GUIDES = [
  {
    slug: "google-workspace-spf-dmarc-setup",
    badge: "Provider Setup",
    badgeClass: "badge-info",
    title: "Google Workspace SPF, DKIM & DMARC Setup Guide for Cold Email (2026)",
    metaDesc: "Exact 2026 copy-paste SPF, 2048-bit DKIM, and DMARC DNS setup for Google Workspace cold email domains so you pass Gmail bulk sender checks.",
    readTime: "5 min read",
    affKeys: ["instantly", "warmupinbox", "smartlead"],
    affTitle: "Warm Up Your New Google Workspace Inboxes Automatically",
    affSub: "Never launch cold outreach on a fresh Google Workspace mailbox without 14+ days of automated peer warmup.",
    body: `
      <p>Google Workspace remains the highest-deliverability mailbox provider for B2B cold email—provided your DNS authentication is configured properly before your first warmup email goes out.</p>
      <h2>1. Copy-Paste Google Workspace SPF Record</h2>
      <p>Log into your DNS registrar (Cloudflare, Namecheap, GoDaddy, or Porkbun) and add a single <strong>TXT</strong> record on the root host (<code>@</code>):</p>
      <div class="code-block"><code>v=spf1 include:_spf.google.com ~all</code></div>
      <p>If you already have an existing SPF record, merge <code>include:_spf.google.com</code> into it rather than creating a second TXT record. You can assemble multi-provider records safely with our <a href="../tools/spf-dmarc-generator.html">SPF &amp; DMARC Generator</a>.</p>
      <h2>2. Generate &amp; Activate 2048-Bit DKIM in Google Admin</h2>
      <ol>
        <li>Open <strong>admin.google.com</strong> &rarr; <em>Apps &rarr; Google Workspace &rarr; Gmail &rarr; Authenticate email</em>.</li>
        <li>Select your secondary sending domain and click <strong>Generate new record</strong>.</li>
        <li>Keep key length at <strong>2048-bit</strong> and prefix selector as <code>google</code>.</li>
        <li>Create a TXT record at your DNS host with name <code>google._domainkey</code> and paste the <code>v=DKIM1; k=rsa; p=...</code> value.</li>
        <li>Wait 15–30 minutes, then return to Google Admin and click <strong>Start Authentication</strong>.</li>
      </ol>
      <h2>3. Add Your DMARC Record</h2>
      <p>Add a TXT record with host <code>_dmarc</code>:</p>
      <div class="code-block"><code>v=DMARC1; p=quarantine; pct=100; rua=mailto:dmarc@yourdomain.com; adkim=r; aspf=r;</code></div>
      <h2>4. Verify Live Before Warmup</h2>
      <p>Run your domain through our <a href="../tools/dns-checker.html">Free Live SPF, DKIM &amp; DMARC Checker</a> until your score hits <strong>100/100</strong>. Then cap each Google Workspace inbox at 30–40 cold sends per day using our <a href="../tools/domain-calculator.html">Cold Email Domain Calculator</a>.</p>
    `
  },
  {
    slug: "microsoft-365-spf-dmarc-setup",
    badge: "Provider Setup",
    badgeClass: "badge-info",
    title: "Microsoft 365 SPF, DKIM & DMARC Setup for Cold Outreach (2026)",
    metaDesc: "Step-by-step Microsoft 365 DNS authentication guide: SPF include, selector1/selector2 DKIM CNAMEs, DMARC policy, and Outlook cold email limits.",
    readTime: "5 min read",
    affKeys: ["smartlead", "instantly", "warmupinbox"],
    affTitle: "Use ESP Matching for Microsoft 365 Cold Outreach",
    affSub: "Pairing Microsoft 365 inboxes with Outlook prospects (ESP matching) dramatically lifts B2B reply rates.",
    body: `
      <p>Enterprise buyers heavily use Microsoft 365 (Outlook / Exchange Online). Adding Microsoft 365 mailboxes alongside Google Workspace lets modern sequencers like <a href="#" data-aff="smartlead">Smartlead</a> and <a href="#" data-aff="instantly">Instantly</a> send Outlook-to-Outlook for superior primary inbox placement.</p>
      <h2>1. Microsoft 365 SPF TXT Record</h2>
      <p>Publish this TXT record on your root host (<code>@</code>):</p>
      <div class="code-block"><code>v=spf1 include:spf.protection.outlook.com -all</code></div>
      <h2>2. Publish Both Microsoft DKIM CNAME Records</h2>
      <p>Unlike Google Workspace's TXT key, Microsoft 365 uses two rotating <strong>CNAME</strong> records (<code>selector1._domainkey</code> and <code>selector2._domainkey</code>). Open <strong>security.microsoft.com</strong> &rarr; <em>Policies &amp; rules &rarr; Threat policies &rarr; Email authentication settings &rarr; DKIM</em>, click your domain, and click <strong>Create DKIM keys</strong> to copy the exact two CNAME targets.</p>
      <p>Once propagated, toggle <strong>Sign messages for this domain with DKIM signatures</strong> to <strong>Enabled</strong>.</p>
      <h2>3. Add DMARC &amp; Enable SMTP Auth for Warmup</h2>
      <p>Publish your <code>_dmarc</code> TXT record (generated via our <a href="../tools/spf-dmarc-generator.html">SPF &amp; DMARC Generator</a>), then verify your domain live in our <a href="../tools/dns-checker.html">DNS Checker</a> (it automatically probes both <code>selector1</code> and <code>selector2</code>).</p>
      <p>Finally, ensure <strong>Authenticated SMTP</strong> is enabled per user in Microsoft 365 Admin Center so your warmup and sequencing platform can connect smoothly.</p>
    `
  },
  {
    slug: "cloudflare-spf-dmarc-dns-setup",
    badge: "Registrar Guide",
    badgeClass: "badge-ok",
    title: "How to Add SPF, DKIM & DMARC Records on Cloudflare (Step-by-Step)",
    metaDesc: "Avoid Cloudflare DNS proxy pitfalls when setting up cold email SPF, DKIM, DMARC, and custom tracking CNAMEs. Exact record settings for 2026.",
    readTime: "4 min read",
    affKeys: ["instantly", "smartlead", "warmupinbox"],
    affTitle: "Fast DNS Propagation Deserves Automated Warmup",
    affSub: "Once your Cloudflare DNS records verify at 100/100, start a 14-day warmup ramp immediately.",
    body: `
      <p>Cloudflare is the favorite DNS host for outbound teams because record updates propagate globally in under 60 seconds and domain renewals are at-cost. However, one toggle—the <strong>Orange Cloud proxy</strong>—breaks cold email setups if left on by mistake.</p>
      <h2>Golden Rule: Always Use DNS Only (Grey Cloud) for Mail Records</h2>
      <ul>
        <li><strong>MX Records:</strong> Always DNS Only.</li>
        <li><strong>DKIM CNAMEs (e.g., Microsoft 365 selector1/selector2):</strong> Must be <strong>DNS Only (Grey Cloud)</strong>, otherwise DKIM verification permanently fails.</li>
        <li><strong>Custom Tracking Domain CNAME:</strong> Set to <strong>DNS Only</strong> unless your sequencer explicitly supports Cloudflare Proxied SSL.</li>
      </ul>
      <h2>Exact Cloudflare Fields for SPF &amp; DMARC</h2>
      <table class="compare-table">
        <thead><tr><th>Record</th><th>Type</th><th>Name</th><th>Content Example</th></tr></thead>
        <tbody>
          <tr><td>SPF</td><td>TXT</td><td><code>@</code></td><td><code>v=spf1 include:_spf.google.com ~all</code></td></tr>
          <tr><td>DMARC</td><td>TXT</td><td><code>_dmarc</code></td><td><code>v=DMARC1; p=quarantine; pct=100; rua=mailto:dmarc@domain.com;</code></td></tr>
          <tr><td>Google DKIM</td><td>TXT</td><td><code>google._domainkey</code></td><td><code>v=DKIM1; k=rsa; p=MIIBIjAN...</code></td></tr>
        </tbody>
      </table>
      <p>Need custom values for SendGrid, Zoho, or HubSpot? Build them in 10 seconds using our <a href="../tools/spf-dmarc-generator.html">SPF &amp; DMARC Generator</a>, then verify live in our <a href="../tools/dns-checker.html">DNS Checker</a>.</p>
    `
  },
  {
    slug: "namecheap-spf-dmarc-dns-setup",
    badge: "Registrar Guide",
    badgeClass: "badge-ok",
    title: "How to Add SPF, DKIM & DMARC Records on Namecheap (2026)",
    metaDesc: "Exact Namecheap Advanced DNS instructions for SPF, DKIM, and DMARC TXT records without the common double-domain Host mistake.",
    readTime: "4 min read",
    affKeys: ["instantly", "smartlead", "lemlist"],
    affTitle: "Launch Cold Campaigns Across Multiple Secondary Domains",
    affSub: "Connect unlimited Namecheap secondary domains with built-in warmup and rotation.",
    body: `
      <p>Namecheap is one of the easiest registrars for buying secondary outbound domains, but its <strong>Host</strong> field trips up many first-time setups because Namecheap automatically appends your root domain.</p>
      <h2>The #1 Namecheap Mistake to Avoid</h2>
      <p>Never type <code>_dmarc.yourdomain.com</code> into Namecheap's Host field—that accidentally creates <code>_dmarc.yourdomain.com.yourdomain.com</code>! Instead:</p>
      <ul>
        <li>For <strong>SPF</strong>, enter Host: <code>@</code></li>
        <li>For <strong>DMARC</strong>, enter Host: <code>_dmarc</code></li>
        <li>For <strong>Google DKIM</strong>, enter Host: <code>google._domainkey</code></li>
        <li>For <strong>Microsoft DKIM</strong>, enter Host: <code>selector1._domainkey</code> and <code>selector2._domainkey</code></li>
      </ul>
      <h2>Step-by-Step in Namecheap Advanced DNS</h2>
      <ol>
        <li>Go to <strong>Domain List</strong> &rarr; click <strong>Manage</strong> next to your secondary domain &rarr; open the <strong>Advanced DNS</strong> tab.</li>
        <li>Delete any default Namecheap parking CNAME or URL redirect records that conflict with your mail setup.</li>
        <li>Add your TXT records generated from our <a href="../tools/spf-dmarc-generator.html">SPF &amp; DMARC Generator</a> with TTL set to <strong>Automatic</strong>.</li>
        <li>Wait 10–30 minutes and confirm everything passes with our <a href="../tools/dns-checker.html">Live DNS Checker</a>.</li>
      </ol>
    `
  },
  {
    slug: "why-cold-emails-go-to-spam",
    badge: "Troubleshooting",
    badgeClass: "badge-err",
    title: "Why Are My Cold Emails Going to Spam? 12 Root Causes & Instant Fixes",
    metaDesc: "Diagnose why your B2B cold emails land in Gmail or Outlook spam folders. A 12-point technical, list-hygiene, and copy checklist with free instant tools.",
    readTime: "6 min read",
    affKeys: ["warmupinbox", "instantly", "apollo"],
    affTitle: "Rescue Your Sender Reputation Faster",
    affSub: "Combine verified B2B data, automated warmup, and strict daily sending caps to restore 90%+ inbox placement.",
    body: `
      <p>When reply rates suddenly collapse from 4% to 0.3%, your copy rarely broke overnight—your domain tripped a spam filter. Walk through these 12 root causes in order to pinpoint and fix the leak today.</p>
      <h2>Infrastructure &amp; DNS Causes (1–4)</h2>
      <ol>
        <li><strong>Missing or Duplicate SPF Records:</strong> Two <code>v=spf1</code> TXT records immediately cause SPF PermError. Check live with our <a href="../tools/dns-checker.html">DNS Checker</a>.</li>
        <li><strong>SPF Exceeds 10 DNS Lookups:</strong> Adding HubSpot, Mailchimp, SendGrid, and Google Workspace on one domain often pushes nested lookups past RFC 7208's hard cap of 10.</li>
        <li><strong>Missing DKIM or DMARC:</strong> Unauthenticated senders are auto-filtered by Gmail and Yahoo.</li>
        <li><strong>No Custom Tracking Domain (or Open Tracking Left On):</strong> Shared tracking pixel domains get blacklisted fast. Turn off open tracking on cold campaigns for an immediate +10–15% deliverability lift.</li>
      </ol>
      <h2>Sending Behavior &amp; Volume Causes (5–8)</h2>
      <ol start="5">
        <li><strong>Blasting Too Many Emails per Inbox:</strong> Keep cold sends under 30–50/day per mailbox. Use our <a href="../tools/domain-calculator.html">Domain Calculator</a> to size your infrastructure.</li>
        <li><strong>Skipping 14-Day Domain Warmup:</strong> Brand-new domains with zero engagement history look identical to spammers.</li>
        <li><strong>Zero Spintax / Identical Templates:</strong> Sending 1,000 byte-identical messages triggers Gmail's bulk fingerprint filters.</li>
        <li><strong>Sending from Your Main Corporate Domain:</strong> Always isolate cold outreach on secondary lookalike domains.</li>
      </ol>
      <h2>List Hygiene &amp; Copy Causes (9–12)</h2>
      <ol start="9">
        <li><strong>Bounce Rate Over 2%:</strong> Clean duplicates, syntax errors, and disposable domains first in our <a href="../tools/email-list-cleaner.html">Email List Cleaner</a> and verify catch-all addresses before sending.</li>
        <li><strong>Promotional Spam Trigger Words:</strong> Phrases like "100% free", "urgent", and "guaranteed ROI" trigger content filters. Scan every sequence in our <a href="../tools/spam-checker.html">Spam Word Checker</a>.</li>
        <li><strong>Too Many Links or Images in Touch #1:</strong> Send plain-text first touches with zero links and zero heavy HTML signatures.</li>
        <li><strong>No Easy Opt-Out:</strong> Giving annoyed prospects a polite "reply 'no' if not relevant" prevents them from hitting the Gmail Report Spam button.</li>
      </ol>
    `
  },
  {
    slug: "spf-permerror-too-many-dns-lookups",
    badge: "Technical Fix",
    badgeClass: "badge-warn",
    title: "How to Fix SPF PermError: Too Many DNS Lookups (>10 Limit)",
    metaDesc: "Learn why SPF fails with PermError when DNS lookups exceed 10, how nested includes count toward the limit, and 3 clean ways to fix it permanently.",
    readTime: "4 min read",
    affKeys: ["instantly", "smartlead", "warmupinbox"],
    affTitle: "Isolate Cold Email Domains to Keep SPF Clean",
    affSub: "Dedicated secondary domains only need 1–2 SPF lookups—never bloat your primary corporate domain.",
    body: `
      <p>RFC 7208 enforces a strict cap of <strong>10 DNS lookups</strong> when a receiving mail server evaluates your SPF record. Even if you only see 4 or 5 <code>include:</code> tags on the surface, nested includes inside big SaaS providers (like Salesforce, Zendesk, or HubSpot) quietly consume 2–4 lookups each.</p>
      <h2>How to Check Your Current Lookup Budget</h2>
      <p>Enter your domain into our <a href="../tools/dns-checker.html">Live SPF &amp; DMARC Checker</a>. If your domain shows a warning at 8+ mechanisms or an error above 10, receiving servers return <strong>SPF PermError</strong>—which is treated identically to an authentication failure.</p>
      <h2>3 Proven Ways to Fix SPF Lookup Errors</h2>
      <ol>
        <li><strong>Remove Legacy SaaS Includes:</strong> Audit old tools you canceled months ago (Mailchimp, Intercom, old CRMs) and delete their <code>include:</code> directives.</li>
        <li><strong>Move Cold Outreach &amp; Marketing to Subdomains or Secondary Domains:</strong> Never cram transactional mail, corporate Google Workspace, HubSpot marketing, and cold outreach onto one root SPF record. Each secondary domain only needs <code>v=spf1 include:_spf.google.com ~all</code> (just 1–3 lookups!).</li>
        <li><strong>Replace <code>a</code> / <code>mx</code> / <code>ptr</code> with Direct <code>ip4:</code> Ranges:</strong> Direct <code>ip4:</code> and <code>ip6:</code> directives consume <strong>0 DNS lookups</strong>. Rebuild a lean record with our <a href="../tools/spf-dmarc-generator.html">SPF Record Generator</a>.</li>
      </ol>
    `
  },
  {
    slug: "apollo-vs-instantly-leads",
    badge: "B2B Data Comparison",
    badgeClass: "badge-info",
    title: "Apollo.io vs Instantly SuperSearch (2026): Which B2B Lead Database Wins?",
    metaDesc: "Compare Apollo.io vs Instantly B2B Lead Finder on contact accuracy, bounce rates, credit pricing, and cold email workflow integration in 2026.",
    readTime: "5 min read",
    affKeys: ["apollo", "instantly", "smartlead"],
    affTitle: "Pair Verified B2B Leads With Unlimited Warmed Inboxes",
    affSub: "Source targeted decision-makers and run sequences with bounce rates safely under 2%.",
    body: `
      <p>Great DNS authentication and copy cannot fix a stale prospect list. Two B2B lead databases dominate modern outbound stacks in 2026: <strong><a href="#" data-aff="apollo">Apollo.io</a></strong> and <strong><a href="#" data-aff="instantly">Instantly's B2B Lead Finder (SuperSearch)</a></strong>.</p>
      <h2>Side-by-Side Comparison</h2>
      <table class="compare-table">
        <thead><tr><th>Category</th><th>Apollo.io</th><th>Instantly SuperSearch</th></tr></thead>
        <tbody>
          <tr><td><strong>Database Size</strong></td><td>275M+ contacts, deep firmographics &amp; intent filters</td><td>160M–450M+ waterfall-enriched B2B contacts</td></tr>
          <tr><td><strong>Best Strength</strong></td><td>Granular job-title, funding, tech-stack &amp; hiring filters</td><td>1-click push directly into unlimited warmed sending inboxes</td></tr>
          <tr><td><strong>Cold Email Sending</strong></td><td>Limited mailbox scaling compared to dedicated sequencers</td><td>Built-in unlimited mailboxes + warmup network</td></tr>
          <tr><td><strong>Ideal Stack</strong></td><td>Source &amp; filter in Apollo, verify, then send in Instantly/Smartlead</td><td>All-in-one prospecting + sequencing for lean teams</td></tr>
        </tbody>
      </table>
      <h2>Pro Tip: Always Pre-Clean Exports Before Importing</h2>
      <p>Whichever database you choose, strip role-based addresses (<code>info@</code>, <code>sales@</code>), duplicates, and personal Gmail addresses before launching sequences using our free browser-only <a href="../tools/email-list-cleaner.html">B2B Email List Cleaner</a>.</p>
    `
  }
];

function renderGuideHtml(g) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${g.title} — InboxPulse</title>
  <meta name="description" content="${g.metaDesc}">
  <link rel="canonical" href="${domain}/guides/${g.slug}.html">
  <link rel="stylesheet" href="../assets/css/style.css">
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
        <a href="../tools/dns-checker.html">DNS Checker</a>
        <a href="../tools/spam-checker.html">Spam Checker</a>
        <a href="../tools/spf-dmarc-generator.html">SPF/DMARC Gen</a>
        <a href="../tools/email-list-cleaner.html">List Cleaner</a>
        <a href="../tools/domain-calculator.html">Domain Calc</a>
        <a href="./index.html" class="active">Guides</a>
        <a href="../advertise.html" class="nav-sponsor-btn">Sponsor Us</a>
      </nav>
    </div>
  </header>

  <main class="container-narrow" style="padding-top:32px;">
    <article class="card prose">
      <span class="badge ${g.badgeClass}">${g.badge}</span>
      <h1 style="margin:10px 0 12px; font-size:clamp(26px,4vw,36px); line-height:1.2;">${g.title}</h1>
      <p style="color:var(--ink-muted); font-size:14px;">
        Updated December 2026 &bull; ${g.readTime} &bull; By InboxPulse Deliverability Team
      </p>
      ${g.body}
      <div id="guide-aff-mount"></div>
    </article>

    <div data-mid-sponsor></div>
  </main>

  <footer class="site-footer">
    <div class="container">
      <div class="footer-bottom" style="border-top:none; padding-top:0;">
        <span>&copy; 2026 InboxPulse Tools</span>
        <span><a href="../index.html">Home</a> &bull; <a href="./index.html">All Guides</a> &bull; <a href="../tools/dns-checker.html">DNS Checker</a> &bull; <a href="../advertise.html">Sponsor</a></span>
      </div>
    </div>
  </footer>

  <script src="../assets/js/site.js"></script>
  <script>
    window.InboxPulse.onReady(function () {
      window.InboxPulse.renderContextualAff(
        document.getElementById("guide-aff-mount"),
        ${JSON.stringify(g.affKeys)},
        ${JSON.stringify(g.affTitle)},
        ${JSON.stringify(g.affSub)}
      );
    });
  </script>
</body>
</html>
`;
}

for (const g of GUIDES) {
  fs.writeFileSync(path.join(root, "guides", `${g.slug}.html`), renderGuideHtml(g), "utf8");
}

const ALL_GUIDES_INDEX = [
  {
    slug: "instantly-vs-smartlead",
    badge: "Comparison",
    badgeClass: "badge-info",
    title: "Instantly vs Smartlead (2026): Full Deliverability Breakdown",
    metaDesc: "Pricing, warmup pools, agency white-label portals, and which sequencer wins for solo founders vs agencies."
  },
  {
    slug: "fix-dmarc-spf-cold-email",
    badge: "Checklist",
    badgeClass: "badge-ok",
    title: "Fix SPF, DKIM & DMARC for Cold Email in 10 Minutes",
    metaDesc: "Step-by-step authentication checklist to pass Google & Yahoo bulk sender requirements."
  },
  {
    slug: "best-email-warmup-tools",
    badge: "Roundup",
    badgeClass: "badge-warn",
    title: "5 Best Email Warmup Tools in 2026 to Stay Out of Spam",
    metaDesc: "Comparing Instantly, Smartlead, Warmup Inbox, and lemlist lemwarm on placement and per-inbox cost."
  },
  ...GUIDES
];

const guidesIndexHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Cold Email Deliverability &amp; DNS Guides (2026 Library) — InboxPulse</title>
  <meta name="description" content="Complete 2026 library of cold email deliverability playbooks: Google Workspace, Microsoft 365, Cloudflare, Namecheap DNS setup, SPF PermError fixes, and tool comparisons.">
  <link rel="canonical" href="${domain}/guides/index.html">
  <link rel="stylesheet" href="../assets/css/style.css">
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
        <a href="../tools/dns-checker.html">DNS Checker</a>
        <a href="../tools/spam-checker.html">Spam Checker</a>
        <a href="../tools/spf-dmarc-generator.html">SPF/DMARC Gen</a>
        <a href="../tools/email-list-cleaner.html">List Cleaner</a>
        <a href="../tools/domain-calculator.html">Domain Calc</a>
        <a href="./index.html" class="active">Guides</a>
        <a href="../advertise.html" class="nav-sponsor-btn">Sponsor Us</a>
      </nav>
    </div>
  </header>

  <main class="container" style="padding-top:32px;">
    <h1 class="section-title" style="font-size:clamp(26px,4vw,36px);">Cold Email Deliverability &amp; DNS Playbooks</h1>
    <p class="section-sub">Actionable 2026 technical guides covering DNS authentication, spam troubleshooting, and outbound tool stacks.</p>

    <div class="grid-3">
      ${ALL_GUIDES_INDEX.map((g) => `
        <a class="tool-card" href="./${g.slug}.html">
          <span class="badge ${g.badgeClass}" style="align-self:flex-start;">${g.badge}</span>
          <h3>${g.title}</h3>
          <p>${g.metaDesc}</p>
          <div class="tool-card-footer">Read guide →</div>
        </a>
      `).join("")}
    </div>

    <div data-mid-sponsor></div>
  </main>

  <footer class="site-footer">
    <div class="container">
      <div class="footer-bottom" style="border-top:none; padding-top:0;">
        <span>&copy; 2026 InboxPulse Tools</span>
        <span><a href="../index.html">Home</a> &bull; <a href="../tools/dns-checker.html">DNS Checker</a> &bull; <a href="../advertise.html">Sponsor</a></span>
      </div>
    </div>
  </footer>

  <script src="../assets/js/site.js"></script>
</body>
</html>
`;

fs.writeFileSync(path.join(root, "guides", "index.html"), guidesIndexHtml, "utf8");
console.log(`Generated ${GUIDES.length} SEO guides + guides/index.html (${ALL_GUIDES_INDEX.length} total guides listed).`);
