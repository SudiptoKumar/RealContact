# RealContact — Global Scrollbar Visibility Correction

Applied a global scrollbar-visibility rule for light and dark themes:
- Firefox: `scrollbar-width: none`
- Legacy Microsoft engines: `-ms-overflow-style: none`
- Chromium/WebKit: `::-webkit-scrollbar { display: none; width: 0; height: 0; }`

The rule hides scrollbar chrome only. It does not set `overflow: hidden`, disable touch scrolling, or disable wheel/trackpad scrolling. Native scroll behavior remains available wherever content overflows.

No routes, taxonomy, counts, icons, providers, ZIP fixtures, contact actions, CSP, or security headers were changed.

Verification: `python3 scripts/verify-gate3.py` checks the three scrollbar mechanisms and ensures no global `overflow: hidden` rule was introduced. Browser/device visual verification remains for Muse/Karn.
