# InboxPulse — Free Client-Side Cold Email Deliverability & Bulk DNS Toolbox

Live Web App: **https://inbox.aiverge.eu.cc/**

100% browser-only, zero-login utilities for B2B outbound teams, founders, and cold email agencies. All DNS checks run directly via Cloudflare & Google DoH (`1.1.1.1/dns-query`), and all copy/CSV processing stays strictly local in your browser.

## Live Free Tools

- **Bulk Multi-Domain DNS Auditor (Up to 50 Domains):** https://inbox.aiverge.eu.cc/tools/bulk-dns-checker.html  
  Audit 10–50 secondary sending domains concurrently for SPF 10-lookup PermErrors, duplicate `v=spf1` records, DMARC policy, and MX provider—sorted worst-first with 1-click CSV report export.
- **Cold Email Spintax Checker & Instantly ↔ Smartlead Converter:** https://inbox.aiverge.eu.cc/tools/spintax-checker.html  
  Validate `{Hi|Hey}` and Instantly `{{RANDOM | Hi | Hey}}` syntax without breaking `{{firstName}}` merge variables, count total unique combinations, and convert formats in 1 click.
- **Single-Domain Live SPF, DKIM, DMARC & MX Checker:** https://inbox.aiverge.eu.cc/tools/dns-checker.html
- **Cold Email Spam Word & Readability Analyzer (200+ Triggers):** https://inbox.aiverge.eu.cc/tools/spam-checker.html
- **SPF & DMARC TXT Record Generator:** https://inbox.aiverge.eu.cc/tools/spf-dmarc-generator.html
- **Local B2B Email List Cleaner & CSV Segmenter:** https://inbox.aiverge.eu.cc/tools/email-list-cleaner.html
- **Cold Email Domain & Mailbox Cost Calculator:** https://inbox.aiverge.eu.cc/tools/domain-calculator.html

## Documentation & DNS Setup Directories

- [24 Mail Provider & DNS Registrar SPF/DKIM/DMARC Setup Guides](https://inbox.aiverge.eu.cc/providers/index.html)
- [14 SMTP Bounce & DNS Error Fixes (`550 5.7.26`, `SPF PermError`, `550 5.7.515`)](https://inbox.aiverge.eu.cc/errors/index.html)
- [40 Cold Email Platform Comparisons & Alternatives](https://inbox.aiverge.eu.cc/compare/index.html)

## Local Development

```bash
python3 -m http.server 4173
```

Open `http://127.0.0.1:4173/` — zero build step, zero backend dependencies.

## License

MIT
