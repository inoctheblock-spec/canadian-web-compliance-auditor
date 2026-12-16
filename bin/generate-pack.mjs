#!/usr/bin/env node
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

function esc(s) {
  return String(s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
}

export function generateCompliancePack(cfg) {
  const company = cfg.company || "Canadian Business Inc.";
  const domain = cfg.domain || "example.ca";
  const province = cfg.province || "Ontario";
  const email = cfg.email || `privacy@${domain}`;
  const phone = cfg.phone || "+1 416-555-0199";
  const bilingual = cfg.bilingual !== false;
  const dateStr = cfg.date || new Date().toISOString().slice(0, 10);

  const aodaHtml = `<!DOCTYPE html>
<html lang="en-CA">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Accessibility Statement (AODA / WCAG 2.0 AA) — ${esc(company)}</title>
  <style>
    body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;max-width:780px;margin:48px auto;padding:0 20px;line-height:1.65;color:#111827}
    h1,h2{line-height:1.2}
    .meta{font-size:13px;color:#4b5563;border-bottom:1px solid #e5e7eb;padding-bottom:14px;margin-bottom:24px}
    .card{background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:18px;margin:20px 0}
  </style>
</head>
<body>
  <main id="main">
    <h1>Accessibility Statement — ${esc(company)}</h1>
    <div class="meta">Domain: ${esc(domain)} · Jurisdiction: ${esc(province)}, Canada · Effective Date: ${esc(dateStr)}</div>
    <p>${esc(company)} is committed to ensuring digital accessibility for people with disabilities in alignment with the Accessibility for Ontarians with Disabilities Act (AODA, O. Reg. 191/11) and WCAG 2.0 Level AA standards.</p>
    <h2>Measures Taken</h2>
    <ul>
      <li>Semantic HTML landmarks (<code>&lt;header&gt;</code>, <code>&lt;main&gt;</code>, <code>&lt;footer&gt;</code>) and single-order heading hierarchy.</li>
      <li>Keyboard navigation with visible focus indicators and skip-to-content navigation.</li>
      <li>Alternative text on meaningful images and explicit form labels across contact/checkout controls.</li>
    </ul>
    <div class="card">
      <h2>Accessible Formats &amp; Feedback Process</h2>
      <p>If you encounter an accessibility barrier on ${esc(domain)} or require an accessible format or communication support, contact us:</p>
      <p>Email: <a href="mailto:${esc(email)}">${esc(email)}</a><br/>Phone: <a href="tel:${esc(phone.replace(/[^+\d]/g, ""))}">${esc(phone)}</a></p>
    </div>
  </main>
</body>
</html>
`;

  const law25Js = `/*! ShieldCA Self-Hosted Law 25 Strict Opt-In Cookie Consent | ${esc(company)} (${esc(domain)}) */
(function(){
  var KEY = "shieldca_law25_consent_v1";
  if (localStorage.getItem(KEY)) {
    try {
      var saved = JSON.parse(localStorage.getItem(KEY));
      if (saved && saved.analytics) enableAnalyticsScripts();
      return;
    } catch(e) {}
  }
  var bilingual = ${bilingual ? "true" : "false"};
  var bar = document.createElement("aside");
  bar.setAttribute("role", "dialog");
  bar.setAttribute("aria-label", "Privacy & Cookie Consent");
  bar.style.cssText = "position:fixed;bottom:16px;right:16px;left:16px;max-width:460px;z-index:9999;background:#0A0A0B;color:#F5F2EC;border:1px solid rgba(201,160,90,0.45);border-radius:8px;padding:18px;font-family:system-ui,sans-serif;font-size:13px;line-height:1.5;box-shadow:0 20px 50px rgba(0,0,0,.6)";
  var enTxt = "<strong>Privacy &amp; Cookie Notice (${esc(company)}):</strong> Essential storage only by default. Optional analytics run only if you opt in.";
  var frTxt = bilingual ? "<br/><span style='color:#9C978C'><strong>Confidentialit&eacute; (Loi 25) :</strong> Seuls les t&eacute;moins essentiels sont actifs par d&eacute;faut.</span>" : "";
  bar.innerHTML = "<div style='margin-bottom:12px'>" + enTxt + frTxt + " <a href='/privacy' style='color:#C9A05A;text-decoration:underline'>Privacy Policy</a></div>" +
    "<div style='display:flex;gap:8px;flex-wrap:wrap'>" +
    "<button id='scaEssential' style='min-height:40px;padding:8px 14px;background:transparent;color:#F5F2EC;border:1px solid rgba(245,242,236,0.28);border-radius:4px;cursor:pointer;font-weight:600'>Essential Only${bilingual ? " / Refuser" : ""}</button>" +
    "<button id='scaAccept' style='min-height:40px;padding:8px 14px;background:#C9A05A;color:#0A0A0B;border:0;border-radius:4px;cursor:pointer;font-weight:700'>Accept Analytics${bilingual ? " / Accepter" : ""}</button>" +
    "</div>";
  document.body.appendChild(bar);
  function save(analytics){
    localStorage.setItem(KEY, JSON.stringify({ essential: true, analytics: analytics, timestamp: new Date().toISOString(), domain: "${esc(domain)}" }));
    if (analytics) enableAnalyticsScripts();
    bar.remove();
  }
  function enableAnalyticsScripts(){
    document.querySelectorAll('script[type="text/plain"][data-consent="analytics"]').forEach(function(s){
      var live = document.createElement("script");
      if (s.src) live.src = s.src; else live.textContent = s.textContent;
      live.async = true;
      s.parentNode.replaceChild(live, s);
    });
  }
  document.getElementById("scaEssential").onclick = function(){ save(false); };
  document.getElementById("scaAccept").onclick = function(){ save(true); };
})();
`;

  const privacyHtml = `<!DOCTYPE html>
<html lang="en-CA">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Privacy Policy (PIPEDA &amp; Quebec Law 25) — ${esc(company)}</title>
  <style>
    body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;max-width:780px;margin:48px auto;padding:0 20px;line-height:1.65;color:#111827}
    .meta{font-size:13px;color:#4b5563;border-bottom:1px solid #e5e7eb;padding-bottom:14px;margin-bottom:24px}
  </style>
</head>
<body>
  <main id="main">
    <h1>Privacy Policy — ${esc(company)}</h1>
    <div class="meta">Website: ${esc(domain)} · Last Updated: ${esc(dateStr)}</div>
    <h2>1. Privacy Officer Accountability (PIPEDA &amp; Law 25 s. 3.1)</h2>
    <p>${esc(company)} designates the following contact as Privacy Officer responsible for personal information protection across ${esc(province)} and Quebec operations:</p>
    <p><strong>Privacy Officer, ${esc(company)}</strong><br/>Email: <a href="mailto:${esc(email)}">${esc(email)}</a><br/>Phone: <a href="tel:${esc(phone.replace(/[^+\d]/g, ""))}">${esc(phone)}</a></p>
    <h2>2. Purpose &amp; Express Consent (CASL &amp; Law 25)</h2>
    <p>We collect contact information solely to respond to customer inquiries, fulfill requested services, or send updates where express opt-in consent was provided. Optional analytics trackers remain disabled until explicit consent is granted.</p>
    <h2>3. Access, Correction &amp; Deletion Requests</h2>
    <p>You may request access to, rectification of, or withdrawal of consent for your personal information at any time by emailing <a href="mailto:${esc(email)}">${esc(email)}</a>.</p>
  </main>
</body>
</html>
`;

  const patchesMd = `# ShieldCA Remediation Checklist — ${company} (${domain})

Generated: ${dateStr} · Target Jurisdiction: ${province}, Canada

## 1. Upload Generated Pages
1. Upload \`accessibility-statement-aoda.html\` to \`https://${domain}/accessibility\`.
2. Upload \`privacy-pipeda-law25-notice.html\` to \`https://${domain}/privacy\`.
3. Add both links to your global \`<footer>\`.

## 2. Install Self-Hosted Law 25 Consent Banner ($0/mo)
Upload \`law25-cookie-consent.js\` and include it before \`</body>\`:
\`\`\`html
<script src="/law25-cookie-consent.js" defer></script>
\`\`\`
Change any third-party analytics \`<script>\` tag (GA4, Meta Pixel, Hotjar) so it does not fire until accepted:
\`\`\`html
<script type="text/plain" data-consent="analytics" src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXX"></script>
\`\`\`

## 3. Core WCAG 2.0 AA / CASL Quick Fixes
- Set \`<html lang="en-CA">\` (or \`fr-CA\`).
- Ensure \`<meta name="viewport" content="width=device-width, initial-scale=1.0">\` (never disable zoom).
- Wrap every visible phone number in \`<a href="tel:${phone.replace(/[^+\d]/g, "")}">${phone}</a>\`.
- Ensure newsletter consent checkboxes never carry \`checked\` by default (CASL express opt-in).

*Note: Technical compliance implementation toolkit; confirm specific legal obligations with qualified Canadian counsel.*
`;

  return {
    "accessibility-statement-aoda.html": aodaHtml,
    "law25-cookie-consent.js": law25Js,
    "privacy-pipeda-law25-notice.html": privacyHtml,
    "wcag-autofix-patches.md": patchesMd
  };
}

function runCli() {
  const args = process.argv.slice(2);
  const getArg = (flag, fallback) => {
    const i = args.indexOf(flag);
    return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
  };
  const outDir = resolve(process.cwd(), getArg("--out", "./shieldca-pack"));
  const files = generateCompliancePack({
    company: getArg("--company", "Maple Precision Services Ltd."),
    domain: getArg("--domain", "mapleprecision.ca"),
    province: getArg("--province", "Ontario"),
    email: getArg("--email", "privacy@mapleprecision.ca"),
    phone: getArg("--phone", "+1 416-555-0199"),
    bilingual: getArg("--bilingual", "true") !== "false"
  });
  mkdirSync(outDir, { recursive: true });
  for (const [name, content] of Object.entries(files)) {
    writeFileSync(resolve(outDir, name), content, "utf-8");
  }
  console.log(`Generated 4 ShieldCA compliance files in: ${outDir}`);
}

if (process.argv[1] && process.argv[1].endsWith("generate-pack.mjs")) {
  runCli();
}
