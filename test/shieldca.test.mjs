import test from "node:test";
import assert from "node:assert/strict";
import { auditHtml } from "../bin/shieldca.mjs";
import { generateCompliancePack } from "../bin/generate-pack.mjs";

const COMPLIANT_HTML = `<!DOCTYPE html>
<html lang="en-CA">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Compliant Canadian Shop</title>
</head>
<body>
  <main id="main">
    <h1>Service Ready</h1>
    <img src="car.jpg" alt="Shop exterior" />
    <label for="em">Email</label>
    <input id="em" type="email" />
    <input type="checkbox" id="opt" />
    <label for="opt">Newsletter opt-in</label>
    <a href="tel:+14165550100">416-555-0100</a>
  </main>
  <footer>
    <a href="/privacy" hreflang="fr-CA">Privacy &amp; Confidentialite</a>
    <a href="mailto:privacy@example.ca">privacy@example.ca</a>
  </footer>
  <script type="text/plain" data-consent="analytics" src="https://www.googletagmanager.com/gtag/js?id=G-TEST"></script>
</body>
</html>`;

const BROKEN_HTML = `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=no" />
</head>
<body>
  <div>Call 905-761-1616</div>
  <img src="hero.jpg" />
  <input type="checkbox" checked />
  <script src="http://insecure.example.com/pixel.js"></script>
  <script src="https://www.googletagmanager.com/gtag/js?id=G-BAD"></script>
</body>
</html>`;

test("Compliant Canadian HTML scores 100/100 across all 16 checks", () => {
  const res = auditHtml(COMPLIANT_HTML);
  assert.equal(res.score, 100);
  assert.equal(res.failures.length, 0);
});

test("Broken non-compliant HTML catches AODA, Law 25, CASL, and mobile tel issues", () => {
  const res = auditHtml(BROKEN_HTML);
  assert.ok(res.score < 35);
  const failedIds = res.failures.map((f) => f.id);
  assert.ok(failedIds.includes("AODA-HTML-LANG"));
  assert.ok(failedIds.includes("AODA-VIEWPORT-ZOOM"));
  assert.ok(failedIds.includes("AODA-IMG-ALT"));
  assert.ok(failedIds.includes("LAW25-TRACKER-CONSENT"));
  assert.ok(failedIds.includes("CASL-NEWSLETTER-CONSENT"));
  assert.ok(failedIds.includes("SEC-HTTPS-LINKS"));
  assert.ok(failedIds.includes("UX-CLICKABLE-TEL"));
});

test("generateCompliancePack outputs all 4 tailored non-placeholder deliverables", () => {
  const pack = generateCompliancePack({
    company: "North Star Auto Care",
    domain: "northstarauto.ca",
    province: "Ontario",
    email: "privacy@northstarauto.ca",
    phone: "+1 905-555-0188",
    bilingual: true,
    date: "2026-12-16"
  });
  assert.equal(Object.keys(pack).length, 4);
  assert.ok(pack["accessibility-statement-aoda.html"].includes("North Star Auto Care"));
  assert.ok(pack["law25-cookie-consent.js"].includes("northstarauto.ca"));
  assert.ok(pack["privacy-pipeda-law25-notice.html"].includes("privacy@northstarauto.ca"));
  assert.ok(pack["wcag-autofix-patches.md"].includes("O. Reg.") || pack["wcag-autofix-patches.md"].includes("ShieldCA Remediation Checklist"));
});
