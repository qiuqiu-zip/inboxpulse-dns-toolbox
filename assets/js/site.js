/**
 * InboxPulse Shared Monetization, Affiliate & UI Helper Engine
 * Reads /config/monetization.json so owners/operators only edit ONE file to update
 * all affiliate links, top sponsor banners, AdSense IDs, and analytics.
 */
(function () {
  const DEFAULT_CONFIG = {
    site: {
      name: "InboxPulse",
      contactEmail: "sponsors@inboxpulse.tools",
      analytics: {}
    },
    sponsorBanner: { enabled: false },
    affiliates: {
      instantly: {
        name: "Instantly.ai",
        tagline: "Unlimited email accounts + built-in AI warmup & deliverability network",
        url: "https://instantly.ai/",
        badge: "Best Overall",
        cta: "Start Free Trial on Instantly →"
      },
      smartlead: {
        name: "Smartlead.ai",
        tagline: "Unlimited mailboxes, auto-rotating IPs & agency white-label client portals",
        url: "https://smartlead.ai/?via=shengqiu",
        badge: "Best for Agencies",
        cta: "Try Smartlead Free →"
      },
      lemlist: {
        name: "lemlist",
        tagline: "Multichannel cold email + LinkedIn sequences + built-in lemwarm",
        url: "https://www.lemlist.com/",
        badge: "Best Multichannel",
        cta: "Explore lemlist →"
      },
      warmupinbox: {
        name: "Warmup Inbox",
        tagline: "Dedicated automated email warmup & live blacklist monitoring",
        url: "https://www.warmupinbox.com/",
        badge: "Pure Warmup",
        cta: "Fix Inbox Placement →"
      },
      apollo: {
        name: "Apollo.io",
        tagline: "275M+ verified B2B contacts with built-in email verification",
        url: "https://www.apollo.io/",
        badge: "B2B Leads",
        cta: "Get Verified B2B Leads →"
      }
    },
    adSlots: { midPageSponsor: { enabled: false } }
  };

  function getBasePath() {
    const path = window.location.pathname;
    if (path.includes("/tools/") || path.includes("/guides/")) {
      return "../";
    }
    return "./";
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  let loadedConfig = DEFAULT_CONFIG;
  const readyCallbacks = [];

  async function initConfig() {
    try {
      const res = await fetch(getBasePath() + "config/monetization.json", { cache: "no-cache" });
      if (res.ok) {
        loadedConfig = await res.json();
      }
    } catch (_) {
      // Fallback to DEFAULT_CONFIG when opened via file://
    }
    applyConfig(loadedConfig);
    readyCallbacks.forEach((fn) => {
      try { fn(loadedConfig); } catch (_) {}
    });
  }

  function resolveUrl(url) {
    if (!url) return "#";
    if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("mailto:")) {
      return url;
    }
    if (url.startsWith("/")) {
      return getBasePath() + url.slice(1);
    }
    return url;
  }

  function applyConfig(cfg) {
    // 1. Top Sponsor Bar
    const barMount = document.getElementById("sponsor-bar-mount");
    if (barMount && cfg.sponsorBanner && cfg.sponsorBanner.enabled) {
      const mode = cfg.sponsorBanner.mode || "house";
      const data = cfg.sponsorBanner[mode] || cfg.sponsorBanner.house;
      if (data) {
        let href = data.url ? resolveUrl(data.url) : "#";
        if (data.urlKey && cfg.affiliates && cfg.affiliates[data.urlKey]) {
          href = cfg.affiliates[data.urlKey].url;
        }
        const isExt = href.startsWith("http");
        barMount.innerHTML = `
          <div class="sponsor-bar">
            <div class="sponsor-bar-inner">
              <span class="sponsor-badge">${escapeHtml(data.badge || "SPONSOR")}</span>
              <span>${escapeHtml(data.text || "")}</span>
              <a class="sponsor-cta" href="${escapeHtml(href)}" ${isExt ? 'target="_blank" rel="sponsored noopener noreferrer"' : ""}>
                ${escapeHtml(data.ctaText || "Learn more →")}
              </a>
            </div>
          </div>
        `;
      }
    }

    // 2. Bind any <a data-aff="instantly"> links across the page
    document.querySelectorAll("[data-aff]").forEach((el) => {
      const key = el.getAttribute("data-aff");
      const aff = cfg.affiliates && cfg.affiliates[key];
      if (aff && aff.url) {
        el.setAttribute("href", aff.url);
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "sponsored noopener noreferrer");
      }
    });

    // 3. Bind contact email links
    const email = (cfg.site && cfg.site.contactEmail) || "sponsors@inboxpulse.tools";
    document.querySelectorAll("[data-contact-email]").forEach((el) => {
      el.setAttribute("href", "mailto:" + email + "?subject=InboxPulse%20Sponsorship%20Inquiry");
      if (!el.textContent.trim() || el.hasAttribute("data-fill-email")) {
        el.textContent = email;
      }
    });

    // 4. Mid-page Flat-Fee Sponsor Slot
    document.querySelectorAll("[data-mid-sponsor]").forEach((mount) => {
      const slot = cfg.adSlots && cfg.adSlots.midPageSponsor;
      if (!slot || !slot.enabled) return;
      mount.innerHTML = `
        <div class="mid-sponsor">
          <div>
            <h4>${escapeHtml(slot.title)}</h4>
            <p>${escapeHtml(slot.description)}</p>
          </div>
          <a class="btn btn-primary btn-sm" href="${escapeHtml(resolveUrl(slot.url))}">
            ${escapeHtml(slot.ctaText)}
          </a>
        </div>
      `;
    });

    // 5. Optional AdSense / GA4 Injection
    const analytics = cfg.site && cfg.site.analytics;
    if (analytics && analytics.googleAnalyticsId) {
      const s = document.createElement("script");
      s.async = true;
      s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(analytics.googleAnalyticsId);
      document.head.appendChild(s);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag("js", new Date());
      window.gtag("config", analytics.googleAnalyticsId);
    }
    if (analytics && analytics.adsenseClientId) {
      const ad = document.createElement("script");
      ad.async = true;
      ad.crossOrigin = "anonymous";
      ad.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + encodeURIComponent(analytics.adsenseClientId);
      document.head.appendChild(ad);
    }
  }

  function renderContextualAff(mountEl, keys, headline, subtext) {
    if (!mountEl) return;
    const affiliates = loadedConfig.affiliates || DEFAULT_CONFIG.affiliates;
    const items = keys.map((k) => affiliates[k]).filter(Boolean);
    if (!items.length) return;

    mountEl.innerHTML = `
      <div class="aff-box">
        <div class="aff-box-header">
          <div>
            <h3>${escapeHtml(headline)}</h3>
            <p class="aff-sub">${escapeHtml(subtext)}</p>
          </div>
        </div>
        <div class="aff-grid">
          ${items.map((item) => `
            <div class="aff-card">
              <div class="aff-card-top">
                <span class="aff-card-name">${escapeHtml(item.name)}</span>
                <span class="aff-card-badge">${escapeHtml(item.badge || "Recommended")}</span>
              </div>
              <p class="aff-card-desc">${escapeHtml(item.tagline)}</p>
              <a class="aff-btn" href="${escapeHtml(item.url)}" target="_blank" rel="sponsored noopener noreferrer">
                ${escapeHtml(item.cta || "Try Free →")}
              </a>
            </div>
          `).join("")}
        </div>
        <div class="aff-disclosure">
          Disclosure: Some links above are affiliate links. Using them supports our free deliverability tools at no extra cost to you.
        </div>
      </div>
    `;
  }

  function copyText(text, btnEl) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => flashCopied(btnEl)).catch(() => fallbackCopy(text, btnEl));
    } else {
      fallbackCopy(text, btnEl);
    }
  }

  function fallbackCopy(text, btnEl) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (_) {}
    document.body.removeChild(ta);
    flashCopied(btnEl);
  }

  function flashCopied(btnEl) {
    if (!btnEl) return;
    const orig = btnEl.textContent;
    btnEl.textContent = "Copied!";
    setTimeout(() => { btnEl.textContent = orig; }, 1600);
  }

  window.InboxPulse = {
    getConfig: () => loadedConfig,
    onReady: (fn) => { readyCallbacks.push(fn); },
    renderContextualAff,
    copyText,
    escapeHtml
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initConfig);
  } else {
    initConfig();
  }
})();
