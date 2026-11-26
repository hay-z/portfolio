# Project rules

- This is Habeeb Azeez's portfolio. Static HTML, CSS and JS, no framework. Source files live in `src/`; `npm run build` minifies them into `dist/`, which Vercel serves.
- Positioning: Senior Product Designer & Design Engineer. Audience: hiring managers and founders (open to full-time and contract).
- 10M+ is Moniepoint's total user count. Always phrase it as the platform's reach, never "my products are used by 10M".
- Do not invent facts (metrics, quotes, team sizes, dates). Ask me questions and offer suggested answers I can pick from.
- Check every change at desktop and phone width, in light and dark mode, before reporting back. (For now the site is locked to light mode with `data-theme="light"` on `<html>`; dark colours stay in the CSS for later.) Say plainly what was tested and what was not.
- Do not push to GitHub until I say "push".
- Fix issues across the whole site, not on one page.
- Never copy another site's assets. Borrow the mechanic, rebuild the content. jaykay.design is a reference, and it also lists Moniepoint, fintech and the same title, so ours must not look like his.
- Never put keys or passwords in the repository.
- Brand: follow `BRAND.md` ("Receipt": Funnel Display headings, Schibsted Grotesk body, Martian Mono; black/white with marigold #F2A900; never Bricolage Grotesque or JetBrains Mono, which jaykay.design uses). Use the CSS tokens, never raw hex. Marigold is a fill, not a text colour on white.
- Layout values (to confirm once the hero is designed): max content width 1272px, big containers 16px radius, section gap 160px on phones.
- Dev server: `npm run dev` (live reload, phone on the same Wi-Fi via the Network URL).
