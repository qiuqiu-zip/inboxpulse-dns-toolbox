/**
 * Browser-only B2B Email List Cleaner, Deduplicator & CSV Exporter
 */
(function () {
  const FREE_DOMAINS = new Set([
    "gmail.com", "googlemail.com", "yahoo.com", "yahoo.co.uk", "hotmail.com",
    "outlook.com", "live.com", "icloud.com", "me.com", "aol.com", "proton.me",
    "protonmail.com", "qq.com", "163.com", "126.com", "yandex.com", "gmx.com"
  ]);

  const DISPOSABLE_DOMAINS = new Set([
    "mailinator.com", "guerrillamail.com", "10minutemail.com", "tempmail.com",
    "yopmail.com", "trashmail.com", "sharklasers.com", "throwawaymail.com",
    "getnada.com", "maildrop.cc", "dispostable.com", "fakeinbox.com"
  ]);

  const ROLE_PREFIXES = new Set([
    "info", "support", "sales", "admin", "contact", "hello", "help", "billing",
    "noreply", "no-reply", "donotreply", "office", "team", "marketing", "hr",
    "careers", "jobs", "legal", "privacy", "abuse", "postmaster", "webmaster", "press"
  ]);

  const EMAIL_RX = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;

  let latestClean = [];

  function processList() {
    const raw = document.getElementById("list-input").value || "";
    const excludeFree = document.getElementById("opt-exclude-free").checked;
    const excludeRole = document.getElementById("opt-exclude-role").checked;

    const tokens = raw
      .split(/[\r\n,;\t ]+/)
      .map((t) => t.trim().replace(/^["'<]+|[>"']+$/g, "").toLowerCase())
      .filter(Boolean);

    const seen = new Set();
    const b2b = [];
    const removedLines = [];
    let dupes = 0;
    let filtered = 0;
    let invalid = 0;

    for (const token of tokens) {
      if (!token.includes("@")) continue;
      if (seen.has(token)) {
        dupes++;
        continue;
      }
      seen.add(token);

      if (!EMAIL_RX.test(token)) {
        invalid++;
        removedLines.push(`${token}  [INVALID_SYNTAX]`);
        continue;
      }

      const [local, domain] = token.split("@");
      if (DISPOSABLE_DOMAINS.has(domain)) {
        invalid++;
        removedLines.push(`${token}  [DISPOSABLE]`);
        continue;
      }
      if (excludeRole && ROLE_PREFIXES.has(local)) {
        filtered++;
        removedLines.push(`${token}  [ROLE_BASED]`);
        continue;
      }
      if (excludeFree && FREE_DOMAINS.has(domain)) {
        filtered++;
        removedLines.push(`${token}  [FREE_WEBMAIL]`);
        continue;
      }

      b2b.push(token);
    }

    latestClean = b2b;
    document.getElementById("cnt-b2b").textContent = String(b2b.length);
    document.getElementById("cnt-dupes").textContent = String(dupes);
    document.getElementById("cnt-filtered").textContent = String(filtered);
    document.getElementById("cnt-invalid").textContent = String(invalid);
    document.getElementById("out-b2b").value = b2b.join("\n");
    document.getElementById("out-removed").value = removedLines.join("\n") || "No flagged or invalid emails.";
    document.getElementById("clean-results").style.display = "block";

    window.InboxPulse.renderContextualAff(
      document.getElementById("cleaner-aff-mount"),
      ["apollo", "instantly", "smartlead"],
      "Need More Verified B2B Decision-Maker Emails?",
      "Keep bounce rates under 2% by sourcing pre-verified B2B contacts and running campaigns through rotated warmed inboxes."
    );
  }

  document.getElementById("clean-btn").addEventListener("click", processList);

  document.getElementById("sample-list-btn").addEventListener("click", () => {
    document.getElementById("list-input").value = [
      "sarah.chen@acmesaas.io",
      "david@northstarlabs.com",
      "sarah.chen@acmesaas.io",
      "info@acmesaas.io",
      "support@northstarlabs.com",
      "mike.sales@gmail.com",
      "founder@cloudscale.dev",
      "temp123@mailinator.com",
      "broken@@email..com",
      "elena@fintechbridge.co",
      "noreply@vendor.io"
    ].join("\n");
    processList();
  });

  document.getElementById("csv-file-input").addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      document.getElementById("list-input").value = String(reader.result || "");
      processList();
    };
    reader.readAsText(file);
  });

  document.getElementById("copy-b2b").addEventListener("click", function () {
    window.InboxPulse.copyText(latestClean.join("\n"), this);
  });

  document.getElementById("download-b2b").addEventListener("click", () => {
    const csv = "email\n" + latestClean.join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "clean-b2b-emails.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  });
})();
