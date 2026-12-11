/**
 * Cold Email Spintax Validator, Permutations Counter & Instantly <-> Smartlead Converter
 */
(function () {
  const esc = (s) => window.InboxPulse.escapeHtml(s);
  const inputEl = document.getElementById("spintax-input");
  const statusEl = document.getElementById("sp-status");
  const combosEl = document.getElementById("sp-combos");
  const blocksEl = document.getElementById("sp-blocks");
  const ratingEl = document.getElementById("sp-rating");
  const errBox = document.getElementById("sp-errors-box");
  const previewsEl = document.getElementById("sp-previews");
  const varsEl = document.getElementById("sp-vars-detected");

  const MERGE_TOKEN_RX = /\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g;
  const RANDOM_BLOCK_RX = /\{\{\s*RANDOM\s*\|([^}]*)\}\}/gi;

  function normalizeToStandard(raw) {
    // Convert {{RANDOM | a | b | c}} into {a|b|c} while protecting {{firstName}}
    return raw.replace(RANDOM_BLOCK_RX, (_, inner) => {
      const parts = inner.split("|").map((p) => p.trim());
      return "{" + parts.join("|") + "}";
    });
  }

  function convertToInstantly(raw) {
    // Protect {{mergeVar}} and existing {{RANDOM|...}} first
    const placeholders = [];
    let safe = raw.replace(/\{\{[^}]+\}\}/g, (m) => {
      const idx = placeholders.push(m) - 1;
      return `@@PH_${idx}@@`;
    });
    // Convert single-level {a|b|c} into {{RANDOM | a | b | c}}
    safe = safe.replace(/\{([^{}]+)\}/g, (match, inner) => {
      if (!inner.includes("|")) return match;
      const parts = inner.split("|").map((p) => p.trim());
      return `{{RANDOM | ${parts.join(" | ")}}}`;
    });
    return safe.replace(/@@PH_(\d+)@@/g, (_, i) => placeholders[Number(i)]);
  }

  function inspectAndParse(raw) {
    const errors = [];
    const mergeVars = new Set();

    // Detect malformed {{RANDOM without closing }}
    const randomOpens = (raw.match(/\{\{\s*RANDOM\b/gi) || []).length;
    const randomFull = (raw.match(RANDOM_BLOCK_RX) || []).length;
    if (randomOpens !== randomFull) {
      errors.push("Malformed {{RANDOM | ...}} tag detected: make sure it includes a pipe '|' and closes with '}}'.");
    }

    // Protect normal merge variables like {{firstName}}, {{company_name}}
    const protectedText = normalizeToStandard(raw).replace(MERGE_TOKEN_RX, (m, name) => {
      if (name.toUpperCase() === "RANDOM") return m;
      mergeVars.add(name);
      return `%%VAR_${name}%%`;
    });

    // Check remaining double braces that look broken
    if (protectedText.includes("{{") || protectedText.includes("}}")) {
      errors.push("Unrecognized or unclosed double-brace '{{ ... }}' syntax detected.");
    }

    // Validate single-brace nesting & empty branches
    let depth = 0;
    let maxDepth = 0;
    for (let i = 0; i < protectedText.length; i++) {
      const ch = protectedText[i];
      if (ch === "{") {
        depth++;
        if (depth > maxDepth) maxDepth = depth;
      } else if (ch === "}") {
        depth--;
        if (depth < 0) {
          errors.push(`Unexpected closing brace '}' around character ${i + 1}.`);
          break;
        }
      }
    }
    if (depth > 0) {
      errors.push(`Missing ${depth} closing brace(s) '}'. Every '{' must have a matching '}'.`);
    }

    if (/\{\s*\}/.test(protectedText)) {
      errors.push("Empty spintax block '{}' found.");
    }
    if (/\{\s*\||\|\s*\}|\|\s*\|/.test(protectedText)) {
      errors.push("Empty option branch detected (e.g., '{Hi|}' or '{Hi||Hey}'). Remove stray '|' pipes.");
    }

    // Count blocks & total combinations (supports nested spintax)
    let blockCount = 0;
    function countNode(str) {
      let total = 1n;
      let i = 0;
      while (i < str.length) {
        if (str[i] === "{") {
          let d = 1;
          let j = i + 1;
          while (j < str.length && d > 0) {
            if (str[j] === "{") d++;
            else if (str[j] === "}") d--;
            j++;
          }
          if (d === 0) {
            blockCount++;
            const inner = str.slice(i + 1, j - 1);
            const branches = splitTopLevel(inner);
            let branchSum = 0n;
            for (const b of branches) {
              branchSum += countNode(b);
            }
            total *= branchSum > 0n ? branchSum : 1n;
            i = j;
            continue;
          }
        }
        i++;
      }
      return total;
    }

    let combos = 1n;
    if (errors.length === 0) {
      combos = countNode(protectedText);
    }

    return { errors, protectedText, mergeVars: Array.from(mergeVars), blockCount, combos };
  }

  function splitTopLevel(str) {
    const parts = [];
    let buf = "";
    let d = 0;
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (ch === "{") { d++; buf += ch; }
      else if (ch === "}") { d--; buf += ch; }
      else if (ch === "|" && d === 0) { parts.push(buf); buf = ""; }
      else { buf += ch; }
    }
    parts.push(buf);
    return parts;
  }

  function spinOnce(str) {
    let out = "";
    let i = 0;
    while (i < str.length) {
      if (str[i] === "{") {
        let d = 1;
        let j = i + 1;
        while (j < str.length && d > 0) {
          if (str[j] === "{") d++;
          else if (str[j] === "}") d--;
          j++;
        }
        if (d === 0) {
          const branches = splitTopLevel(str.slice(i + 1, j - 1));
          const choice = branches[Math.floor(Math.random() * branches.length)];
          out += spinOnce(choice);
          i = j;
          continue;
        }
      }
      out += str[i];
      i++;
    }
    return out;
  }

  function applySampleVars(text) {
    const first = document.getElementById("sp-var-first").value.trim() || "Sarah";
    const company = document.getElementById("sp-var-company").value.trim() || "Acme SaaS";
    return text.replace(/%%VAR_([a-zA-Z0-9_.-]+)%%/g, (_, name) => {
      const low = name.toLowerCase();
      if (low.includes("first") || low === "name") return first;
      if (low.includes("company") || low.includes("org")) return company;
      return `{{${name}}}`;
    });
  }

  function formatBigInt(n) {
    if (n > 1000000n) return "1,000,000+";
    return Number(n).toLocaleString();
  }

  function render() {
    const raw = inputEl.value || "";
    if (!raw.trim()) {
      statusEl.textContent = "Ready";
      statusEl.style.color = "var(--ink)";
      combosEl.textContent = "0";
      blocksEl.textContent = "0";
      ratingEl.textContent = "--";
      ratingEl.style.color = "var(--ink-muted)";
      errBox.style.display = "none";
      varsEl.textContent = "";
      previewsEl.innerHTML = '<div style="color:var(--ink-muted); font-size:14px;">Paste a spintax template or click a sample button above to preview live variations.</div>';
      return;
    }

    const res = inspectAndParse(raw);
    blocksEl.textContent = String(res.blockCount);
    varsEl.textContent = res.mergeVars.length
      ? "Merge variables safely preserved: " + res.mergeVars.map((v) => `{{${v}}}`).join(", ")
      : "No merge variables detected (tip: personalize with {{firstName}} and {{companyName}}).";

    if (res.errors.length > 0) {
      statusEl.textContent = "Syntax Error";
      statusEl.style.color = "var(--err)";
      combosEl.textContent = "0";
      ratingEl.textContent = "Fix Errors";
      ratingEl.style.color = "var(--err)";
      errBox.style.display = "block";
      errBox.innerHTML = `<strong>Broken Spintax Detected (${res.errors.length}):</strong><ul style="margin:8px 0 0; padding-left:18px;">${res.errors.map((e) => `<li>${esc(e)}</li>`).join("")}</ul>`;
      previewsEl.innerHTML = '<div style="color:var(--err); font-size:14px;">Fix the syntax error(s) above to generate safe email variations.</div>';
      return;
    }

    errBox.style.display = "none";
    statusEl.textContent = "Valid ✓";
    statusEl.style.color = "var(--ok)";
    combosEl.textContent = formatBigInt(res.combos);

    if (res.combos >= 100n) {
      ratingEl.textContent = "Agency-Grade";
      ratingEl.style.color = "var(--ok)";
    } else if (res.combos >= 16n) {
      ratingEl.textContent = "Good";
      ratingEl.style.color = "var(--brand)";
    } else {
      ratingEl.textContent = "Too Low (<16)";
      ratingEl.style.color = "var(--warn)";
    }

    const samples = [];
    const seen = new Set();
    const maxTries = 40;
    for (let t = 0; t < maxTries && samples.length < 5; t++) {
      const spun = applySampleVars(spinOnce(res.protectedText));
      if (!seen.has(spun) || res.combos <= 5n) {
        seen.add(spun);
        samples.push(spun);
      }
    }

    previewsEl.innerHTML = samples.map((txt, idx) => `
      <div style="background:var(--bg); border:1px solid var(--border); border-radius:8px; padding:14px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
          <span class="badge badge-info">Variation #${idx + 1}</span>
          <button type="button" class="btn btn-secondary btn-sm" data-copy-var="${idx}">Copy</button>
        </div>
        <div style="white-space:pre-wrap; font-size:13.5px; color:var(--ink); line-height:1.6;">${esc(txt)}</div>
      </div>
    `).join("");

    previewsEl.querySelectorAll("[data-copy-var]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.getAttribute("data-copy-var"));
        window.InboxPulse.copyText(samples[i] || "", btn);
      });
    });
  }

  inputEl.addEventListener("input", render);
  document.getElementById("sp-var-first").addEventListener("input", render);
  document.getElementById("sp-var-company").addEventListener("input", render);
  document.getElementById("sp-regen-btn").addEventListener("click", render);

  document.getElementById("sp-sample-std").addEventListener("click", () => {
    inputEl.value =
      "{Hi|Hey|Hello} {{firstName}},\n\n" +
      "{Noticed|Saw|Came across that} {{companyName}} is {scaling|expanding|growing} its outbound team this quarter.\n\n" +
      "{Quick question|Curious} — how are you {keeping|protecting} primary inbox placement across secondary domains right now?\n\n" +
      "We {recently helped|just helped} a similar B2B team {lift|boost} inbox placement from 68% to 94% in {two weeks|14 days}.\n\n" +
      "{Open to a quick 2-minute walkthrough?|Worth sharing a 60-second breakdown?}\n\n" +
      "{Best|Cheers|Thanks},\nAlex";
    render();
  });

  document.getElementById("sp-sample-instantly").addEventListener("click", () => {
    inputEl.value =
      "{{RANDOM | Hi | Hey | Hello}} {{firstName}},\n\n" +
      "{{RANDOM | Noticed | Saw}} {{companyName}} is {{RANDOM | hiring new AEs | scaling outbound}} this month.\n\n" +
      "{{RANDOM | Quick question | Curious}} — are you currently rotating campaigns across warmed secondary domains?\n\n" +
      "{{RANDOM | Open to a 2-minute Loom? | Mind if I send over a quick audit?}}\n\n" +
      "{{RANDOM | Best | Thanks | Cheers}},\nAlex";
    render();
  });

  document.getElementById("sp-convert-instantly").addEventListener("click", () => {
    if (!inputEl.value.trim()) return;
    inputEl.value = convertToInstantly(inputEl.value);
    render();
  });

  document.getElementById("sp-convert-std").addEventListener("click", () => {
    if (!inputEl.value.trim()) return;
    inputEl.value = normalizeToStandard(inputEl.value);
    render();
  });

  document.getElementById("sp-copy-template").addEventListener("click", function () {
    window.InboxPulse.copyText(inputEl.value || "", this);
  });

  window.InboxPulse.onReady(() => {
    window.InboxPulse.renderContextualAff(
      document.getElementById("sp-aff-mount"),
      ["instantly", "smartlead", "lemlist"],
      "Launch Your Spintax Campaigns With Built-In Warmup & Rotation",
      "Both Instantly.ai and Smartlead.ai support native spintax randomization across unlimited warmed sending accounts."
    );
  });
})();
