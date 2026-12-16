#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

export const STUDIO_URL = "https://xw1gv1r6a7k32z1tqzr8hmcnai.mausbot.page/";

export const RULES = [
  { id: "AODA-HTML-LANG", pillar: "aoda", weight: 7, desc: "<html> declares a valid language attribute (en, fr, en-CA, fr-CA).", fix: 'Add lang="en-CA" or lang="fr-CA" to <html>.' },
  { id: "AODA-DOC-TITLE", pillar: "aoda", weight: 5, desc: "Document has a non-empty <title>.", fix: "Include a clear page <title> inside <head>." },
  { id: "AODA-VIEWPORT-ZOOM", pillar: "aoda", weight: 6, desc: "Viewport allows pinch zoom (no user-scalable=no or maximum-scale=1).", fix: 'Use <meta name="viewport" content="width=device-width, initial-scale=1.0">.' },
  { id: "AODA-IMG-ALT", pillar: "aoda", weight: 7, desc: "All <img> tags declare an alt attribute.", fix: 'Add descriptive alt="..." or alt="" for decorative images.' },
  { id: "AODA-FORM-LABELS", pillar: "aoda", weight: 6, desc: "Visible form inputs have labels, aria-label, or aria-labelledby.", fix: 'Pair every <input> with <label for="..."> or aria-label.' },
  { id: "AODA-EMPTY-LINKS", pillar: "aoda", weight: 5, desc: "Links and buttons have accessible text or aria-label.", fix: "Add visible text or aria-label to icon-only links and buttons." },
  { id: "AODA-MAIN-LANDMARK", pillar: "aoda", weight: 5, desc: "Page defines a <main> or role=\"main\" landmark.", fix: 'Wrap primary content inside <main id="main">.' },
  { id: "AODA-HEADING-H1", pillar: "aoda", weight: 4, desc: "Page contains an <h1> heading without skipping straight to <h4>+.", fix: "Ensure one top-level <h1> precedes lower headings." },

  { id: "LAW25-TRACKER-CONSENT", pillar: "law25", weight: 9, desc: "Third-party analytics/ad pixels do not fire without an opt-in consent gate.", fix: 'Gate GTM/Meta/Hotjar scripts with type="text/plain" data-consent="analytics" behind an opt-in consent banner.' },
  { id: "LAW25-PRIVACY-LINK", pillar: "law25", weight: 7, desc: "Page links to a Privacy Policy / Confidentialite notice.", fix: "Publish /privacy and link it visibly in your footer." },
  { id: "LAW25-OFFICER-CONTACT", pillar: "law25", weight: 5, desc: "Page exposes a reachable contact email or privacy contact (Law 25 s. 3.1).", fix: "Expose a privacy contact email (e.g., privacy@yourdomain.ca)." },
  { id: "LAW25-FRENCH-SIGNAL", pillar: "law25", weight: 4, desc: "Advisory: Bilingual FR toggle or hreflang=\"fr\" present for Quebec visitors.", fix: "Add French notice toggle or hreflang=\"fr-CA\" if serving Quebec." },

  { id: "CASL-NEWSLETTER-CONSENT", pillar: "pipeda", weight: 8, desc: "Opt-in checkboxes are not pre-checked by default (CASL express consent).", fix: "Remove checked attribute from marketing/newsletter consent checkboxes." },
  { id: "CASL-BUSINESS-IDENTITY", pillar: "pipeda", weight: 7, desc: "Clear commercial contact identity (email, phone, or Canadian address) is published.", fix: "Include verifiable business email, phone, and address in footer." },

  { id: "SEC-HTTPS-LINKS", pillar: "hygiene", weight: 8, desc: "No insecure http:// script, stylesheet, or form actions.", fix: "Upgrade external scripts and actions to https://." },
  { id: "UX-CLICKABLE-TEL", pillar: "hygiene", weight: 7, desc: "Visible phone numbers use clickable href=\"tel:...\" links for mobile callers.", fix: 'Wrap displayed phone numbers in <a href="tel:+1...">.' }
];

function stripTags(str) {
  return String(str || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

export function auditHtml(rawHtml) {
  const html = String(rawHtml || "");
  const noScripts = html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ");
  const visibleText = stripTags(noScripts);

  const checks = {};

  checks["AODA-HTML-LANG"] = /<html\b[^>]*\blang\s*=\s*["'][a-z]{2}(-[a-z]{2})?["']/i.test(html);
  const tMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  checks["AODA-DOC-TITLE"] = Boolean(tMatch && stripTags(tMatch[1]).length > 0);
  const vpMatch = html.match(/<meta\b[^>]*name\s*=\s*["']viewport["'][^>]*>/i);
  checks["AODA-VIEWPORT-ZOOM"] = Boolean(vpMatch && !/user-scalable\s*=\s*["']?no|maximum-scale\s*=\s*["']?1(\.0+)?(?=["'\s,;]|$)/i.test(vpMatch[0]));
  const imgs = html.match(/<img\b[^>]*>/gi) || [];
  checks["AODA-IMG-ALT"] = imgs.every((tag) => /\balt\s*=\s*["'][^"']*["']/i.test(tag));
  const inputs = (html.match(/<input\b[^>]*>/gi) || []).filter((tag) => !/type\s*=\s*["']?(hidden|submit|button|reset)["']?/i.test(tag));
  const labelFors = new Set((html.match(/<label\b[^>]*\bfor\s*=\s*["']([^"']+)["']/gi) || []).map((m) => {
    const x = m.match(/\bfor\s*=\s*["']([^"']+)["']/i);
    return x ? x[1] : "";
  }));
  checks["AODA-FORM-LABELS"] = inputs.every((tag) => {
    if (/\b(aria-label|aria-labelledby|title)\s*=\s*["'][^"']+["']/i.test(tag)) return true;
    const idm = tag.match(/\bid\s*=\s*["']([^"']+)["']/i);
    return Boolean(idm && labelFors.has(idm[1]));
  });
  const linksAndBtns = [...(html.match(/<a\b[^>]*>[\s\S]*?<\/a>/gi) || []), ...(html.match(/<button\b[^>]*>[\s\S]*?<\/button>/gi) || [])];
  checks["AODA-EMPTY-LINKS"] = linksAndBtns.every((el) => {
    if (/\b(aria-label|aria-labelledby|title)\s*=\s*["'][^"']+["']/i.test(el)) return true;
    if (/<img\b[^>]*\balt\s*=\s*["'][^"']+["']/i.test(el)) return true;
    return stripTags(el).length > 0;
  });
  checks["AODA-MAIN-LANDMARK"] = /<main\b|role\s*=\s*["']main["']/i.test(html);
  const headings = (html.match(/<h([1-6])\b/gi) || []).map((h) => Number(h.replace(/\D/g, "")));
  let orderOk = headings.includes(1);
  for (let i = 1; i < headings.length; i++) {
    if (headings[i] - headings[i - 1] > 2) orderOk = false;
  }
  checks["AODA-HEADING-H1"] = orderOk;

  const trackers = html.match(/<script\b[^>]*?(googletagmanager|gtag\(|fbevents|hotjar|clarity\.ms|analytics\.tiktok)[\s\S]*?(?:<\/script>|\/>)/gi) || [];
  const hasConsentGate = /(law25|cookie[-_]?consent|data-consent|onetrust|cookiebot|consentBanner)/i.test(html);
  checks["LAW25-TRACKER-CONSENT"] = trackers.length === 0 || trackers.every((s) => /type\s*=\s*["']text\/plain["']/i.test(s)) || hasConsentGate;

  checks["LAW25-PRIVACY-LINK"] = /<a\b[^>]*?(privacy|confidentialit|law[- ]?25|pipeda)[\s\S]*?<\/a>/i.test(html);
  checks["LAW25-OFFICER-CONTACT"] = /mailto:|privacy officer|responsable de la protection|@([a-z0-9-]+\.)+[a-z]{2,}/i.test(html);
  checks["LAW25-FRENCH-SIGNAL"] = /hreflang\s*=\s*["']fr|lang\s*=\s*["']fr|français|confidentialit/i.test(html);

  const checkboxes = html.match(/<input\b[^>]*type\s*=\s*["']?checkbox["']?[^>]*>/gi) || [];
  checks["CASL-NEWSLETTER-CONSENT"] = checkboxes.every((cb) => !/\bchecked\b/i.test(cb));
  checks["CASL-BUSINESS-IDENTITY"] = /(mailto:|href\s*=\s*["']tel:|[A-Z]\d[A-Z]\s*\d[A-Z]\d)/i.test(html);

  const httpAssets = html.match(/<(script|img|iframe|form|link)\b[^>]+(?:src|href|action)\s*=\s*["']http:\/\/(?!localhost|127\.0\.0\.1)/gi) || [];
  checks["SEC-HTTPS-LINKS"] = httpAssets.length === 0;

  const phoneMention = /(\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]\d{3}[-.\s]\d{4}/.test(visibleText);
  const hasTelHref = /href\s*=\s*["']tel:/i.test(html);
  checks["UX-CLICKABLE-TEL"] = !phoneMention || hasTelHref;

  const pillars = { aoda: { score: 0, max: 0 }, law25: { score: 0, max: 0 }, pipeda: { score: 0, max: 0 }, hygiene: { score: 0, max: 0 } };
  const results = RULES.map((r) => {
    const passed = Boolean(checks[r.id]);
    pillars[r.pillar].max += r.weight;
    if (passed) pillars[r.pillar].score += r.weight;
    return { ...r, passed };
  });

  const totalScore = results.reduce((acc, r) => acc + (r.passed ? r.weight : 0), 0);
  const maxScore = results.reduce((acc, r) => acc + r.weight, 0);
  const normalized = Math.round((totalScore / maxScore) * 100);

  return {
    score: normalized,
    pillars: Object.fromEntries(Object.entries(pillars).map(([k, v]) => [k, Math.round((v.score / v.max) * 100)])),
    passedCount: results.filter((r) => r.passed).length,
    totalRules: results.length,
    failures: results.filter((r) => !r.passed),
    results
  };
}

async function runCli() {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes("--help") || args.includes("-h")) {
    console.log("ShieldCA — Canadian Website Compliance Auditor (AODA, Law 25, PIPEDA, CASL)");
    console.log("Usage: shieldca <file.html | https://url> [--json] [--fail-under 80]");
    process.exit(0);
  }
  const target = args.find((a) => !a.startsWith("--"));
  const asJson = args.includes("--json");
  const failIdx = args.indexOf("--fail-under");
  const failUnder = failIdx >= 0 ? Number(args[failIdx + 1] || 0) : 0;

  let html = "";
  if (/^https?:\/\//i.test(target)) {
    const res = await fetch(target, { headers: { "User-Agent": "ShieldCA-Auditor/1.0" } });
    if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${target}`);
    html = await res.text();
  } else {
    html = readFileSync(resolve(process.cwd(), target), "utf-8");
  }

  const report = auditHtml(html);
  if (asJson) {
    console.log(JSON.stringify({ target, ...report }, null, 2));
  } else {
    console.log(`\nShieldCA Canadian Compliance Report: ${target}`);
    console.log(`Overall Score: ${report.score}/100 (${report.passedCount}/${report.totalRules} checks passed)`);
    console.log(`  - Ontario AODA / WCAG 2.0 AA: ${report.pillars.aoda}%`);
    console.log(`  - Quebec Law 25 / Privacy:    ${report.pillars.law25}%`);
    console.log(`  - PIPEDA & CASL Trust:        ${report.pillars.pipeda}%`);
    console.log(`  - Mobile & HTTPS Hygiene:     ${report.pillars.hygiene}%`);
    if (report.failures.length) {
      console.log("\nFailing Checks:");
      for (const f of report.failures) {
        console.log(`  [FAIL] ${f.id} (-${f.weight} pts): ${f.desc}`);
        console.log(`         Fix: ${f.fix}`);
      }
    }
    console.log(`\nGenerate tailored AODA + Law 25 + PIPEDA fix files at: ${STUDIO_URL}\n`);
  }

  if (failUnder > 0 && report.score < failUnder) {
    process.exit(1);
  }
}

if (process.argv[1] && process.argv[1].endsWith("shieldca.mjs")) {
  runCli().catch((err) => {
    console.error("ShieldCA error:", err.message);
    process.exit(2);
  });
}
