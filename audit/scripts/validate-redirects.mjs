#!/usr/bin/env node
// Validates audit/MIGRATION-MATRIX.csv against a running deployment (SEO-06 acceptance):
// every active 301 must redirect exactly once to its mapped target, and the target must
// answer 200. Usage: node audit/scripts/validate-redirects.mjs <baseUrl> [--limit N] [--concurrency 8]
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const base = (process.argv[2] || "").replace(/\/+$/, "");
if (!base) {
  console.error("usage: validate-redirects.mjs <baseUrl> [--limit N] [--concurrency N]");
  process.exit(2);
}
const argNum = (name, dflt) => {
  const i = process.argv.indexOf(name);
  return i > -1 ? Number(process.argv[i + 1]) : dflt;
};
const limit = argNum("--limit", Infinity);
const concurrency = argNum("--concurrency", 8);

const here = path.dirname(fileURLToPath(import.meta.url));
const csvPath = path.join(here, "..", "MIGRATION-MATRIX.csv");
const csv = readFileSync(csvPath, "utf8");

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') inQuotes = false;
      else field += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (c !== "\r") field += c;
  }
  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }
  const [header, ...data] = rows;
  return data.filter((r) => r.length === header.length).map((r) => Object.fromEntries(header.map((h, i) => [h, r[i]])));
}

const rows = parseCsv(csv).filter((r) => r.status === "301" && r.new_url && !r.new_url.startsWith("(") && !r.old_url.includes("*"));
const sample = rows.slice(0, limit);
console.log(`Testing ${sample.length} of ${rows.length} active 301 rows against ${base}`);

const results = [];
let index = 0;
async function worker() {
  while (index < sample.length) {
    const row = sample[index++];
    const result = { old_url: row.old_url, expected: row.new_url };
    try {
      const res = await fetch(base + row.old_url, { redirect: "manual", signal: AbortSignal.timeout(30000) });
      result.status = res.status;
      const location = res.headers.get("location") || "";
      result.location = location;
      const decode = (v) => {
        try {
          return decodeURI(v);
        } catch {
          return v;
        }
      };
      const normalisedLocation = decode(location.replace(base, ""));
      result.redirect_ok = res.status === 301 && normalisedLocation === decode(row.new_url);
      if (result.redirect_ok) {
        const target = await fetch(base + row.new_url, { redirect: "manual", signal: AbortSignal.timeout(60000) });
        result.target_status = target.status;
        result.target_ok = target.status === 200;
      }
    } catch (e) {
      result.error = String(e.message || e);
    }
    results.push(result);
  }
}
await Promise.all(Array.from({ length: concurrency }, worker));

const okRedirect = results.filter((r) => r.redirect_ok).length;
const okTarget = results.filter((r) => r.target_ok).length;
const failures = results.filter((r) => !r.redirect_ok || r.target_ok === false || r.error);
console.log(`301 correct: ${okRedirect}/${results.length} · target 200: ${okTarget}/${okRedirect}`);
if (failures.length) {
  console.log("Failures (first 40):");
  for (const f of failures.slice(0, 40)) console.log(" ", JSON.stringify(f));
}
const reportPath = path.join(here, "..", "redirect-validation-report.json");
writeFileSync(reportPath, JSON.stringify({ base, tested: results.length, okRedirect, okTarget, failures, generatedAt: new Date().toISOString() }, null, 2));
console.log(`Report: ${reportPath}`);
process.exit(failures.length ? 1 : 0);
