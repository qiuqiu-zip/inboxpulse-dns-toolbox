/**
 * Interactive SPF & DMARC Record Generator
 */
(function () {
  const domainEl = document.getElementById("gen-domain");
  const ruaEl = document.getElementById("gen-rua");
  const spfQualEl = document.getElementById("spf-qualifier");
  const dmarcPolicyEl = document.getElementById("dmarc-policy");
  const dmarcPctEl = document.getElementById("dmarc-pct");
  const customIpsEl = document.getElementById("custom-ips");
  const spfOut = document.getElementById("spf-output");
  const dmarcOut = document.getElementById("dmarc-output");
  const lookupBadge = document.getElementById("spf-lookup-badge");
  const dmarcHost = document.getElementById("dmarc-host");

  function build() {
    const domain = (domainEl.value || "yourcompany.com").trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
    const includes = Array.from(document.querySelectorAll("#provider-chips input:checked")).map((cb) => cb.value);
    const rawIps = (customIpsEl.value || "")
      .split(",")
      .map((s) => s.trim())
      .filter((s) => /^\d{1,3}(\.\d{1,3}){3}(\/\d{1,2})?$/.test(s))
      .map((ip) => "ip4:" + ip);

    const parts = ["v=spf1", ...includes, ...rawIps, spfQualEl.value];
    spfOut.textContent = parts.join(" ");

    const lookups = includes.length;
    lookupBadge.textContent = `${lookups} / 10 Lookups`;
    lookupBadge.className = "badge " + (lookups > 10 ? "badge-err" : lookups >= 8 ? "badge-warn" : "badge-ok");

    const rua = (ruaEl.value || "").trim();
    const dmarcParts = [
      "v=DMARC1",
      `p=${dmarcPolicyEl.value}`,
      `pct=${dmarcPctEl.value}`,
      "adkim=r",
      "aspf=r"
    ];
    if (rua && rua.includes("@")) {
      dmarcParts.push(`rua=mailto:${rua}`);
    }
    dmarcOut.textContent = dmarcParts.join("; ") + ";";
    dmarcHost.textContent = `_dmarc.${domain}`;
  }

  domainEl.addEventListener("input", () => {
    const d = domainEl.value.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
    if (d && (!ruaEl.dataset.touched || !ruaEl.value)) {
      ruaEl.value = `dmarc@${d}`;
    }
    build();
  });

  ruaEl.addEventListener("input", () => {
    ruaEl.dataset.touched = "1";
    build();
  });

  [spfQualEl, dmarcPolicyEl, dmarcPctEl, customIpsEl].forEach((el) => el.addEventListener("input", build));
  document.querySelectorAll("#provider-chips input").forEach((cb) => cb.addEventListener("change", build));

  document.getElementById("copy-spf").addEventListener("click", function () {
    window.InboxPulse.copyText(spfOut.textContent, this);
  });
  document.getElementById("copy-dmarc").addEventListener("click", function () {
    window.InboxPulse.copyText(dmarcOut.textContent, this);
  });

  build();

  window.InboxPulse.onReady(() => {
    window.InboxPulse.renderContextualAff(
      document.getElementById("gen-aff-mount"),
      ["instantly", "smartlead", "warmupinbox"],
      "Done Setting Up DNS? Warm Up Your New Domain Next",
      "After publishing SPF, DKIM, and DMARC, wait 24 hours and run automated warmup for 14 days before launching cold sequences."
    );
  });
})();
