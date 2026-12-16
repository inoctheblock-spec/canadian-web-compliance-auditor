# Canadian Web Compliance Auditor (`ShieldCA`)

**Zero-dependency Node.js CLI & GitHub Action** that audits websites and HTML builds against **Ontario AODA (WCAG 2.0 AA)**, **Quebec Law 25**, **PIPEDA**, and **CASL** rules.

🌐 **Live Browser Scanner & Self-Hosted Remediation Pack Studio:** https://xw1gv1r6a7k32z1tqzr8hmcnai.mausbot.page/

---

## Why Use ShieldCA?
- **Zero dependencies & instant CI:** Pure Node 18+ ESM with zero `node_modules` bloat.
- **16 Canadian statutory & mobile hygiene checks:**
  - **Ontario AODA / WCAG 2.0 AA:** `lang` attribute, `<title>`, zoom-safe viewport, image `alt` coverage, form labels, accessible buttons/links, `<main>` landmark, heading order.
  - **Quebec Law 25 (Bill 64):** Un-gated GA4/Meta/Hotjar/Clarity pixels, Privacy Policy link, Privacy Officer contact (`s. 3.1`), bilingual `fr` advisory signal.
  - **PIPEDA & CASL:** Pre-checked consent checkbox detection (`CASL` express opt-in) & Canadian business contact verification.
  - **Security & Mobile UX:** Insecure `http://` embed scan + non-clickable mobile phone number check (`tel:` link verification).
- **Self-Hosted Remediation Generator (`bin/generate-pack.mjs`):** Deterministically generates clean, zero-subscription HTML & JS files (`accessibility-statement-aoda.html`, `<3 KB` bilingual `law25-cookie-consent.js`, `privacy-pipeda-law25-notice.html`, and `wcag-autofix-patches.md`).

---

## Quick Start (CLI)

```bash
# Audit any local HTML file
node bin/shieldca.mjs ./dist/index.html

# Audit a live website URL and fail CI below 80/100
node bin/shieldca.mjs https://example.ca --fail-under 80

# Output JSON for automated reporting
node bin/shieldca.mjs ./dist/index.html --json
```

## Use as a GitHub Action

```yaml
- uses: inoctheblock-spec/canadian-web-compliance-auditor@main
  with:
    target: ./dist/index.html
    fail-under: "80"
```

## Live Browser Scanner & Turnkey Compliance Pack

Run the exact same 16-rule engine online, test the bilingual Law 25 opt-in consent sandbox, or order a turnkey tailored 4-file compliance pack (**$29 CAD** single site / **$79 CAD** agency unlimited license — zero recurring SaaS fees):

👉 **https://xw1gv1r6a7k32z1tqzr8hmcnai.mausbot.page/**

## License & Disclaimer
MIT License. Technical static-analysis and implementation utility; does not constitute legal advice.
