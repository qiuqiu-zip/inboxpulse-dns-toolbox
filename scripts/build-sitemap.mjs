#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const cfgPath = path.join(root, "config", "monetization.json");
const cfg = JSON.parse(fs.readFileSync(cfgPath, "utf8"));
const domain = (cfg.site && cfg.site.domain ? cfg.site.domain : "https://inbox.aiverge.eu.cc").replace(/\/$/, "");

function walkHtml(dir, rel = "") {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".") || entry.name === "node_modules" || entry.name === "scripts") continue;
    const full = path.join(dir, entry.name);
    const nextRel = rel ? `${rel}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      results.push(...walkHtml(full, nextRel));
    } else if (entry.isFile() && entry.name.endsWith(".html") && !/^google[a-f0-9]+\.html$/i.test(entry.name)) {
      results.push(nextRel);
    }
  }
  return results;
}

const files = walkHtml(root).sort();
const today = new Date().toISOString().slice(0, 10);

const urls = files.map((file) => {
  const loc = file === "index.html" ? `${domain}/` : `${domain}/${file}`;
  const priority = file === "index.html" ? "1.0" : file.startsWith("tools/") ? "0.9" : file.startsWith("guides/") ? "0.8" : "0.5";
  return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${priority}</priority>\n  </url>`;
});

const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
fs.writeFileSync(path.join(root, "sitemap.xml"), xml, "utf8");
console.log(`Generated sitemap.xml with ${files.length} URLs for ${domain}`);
