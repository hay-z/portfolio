# Handoff: where we are (26 Nov 2026)

Following Jaykay's "Building a portfolio with Claude Code" playbook.

## Done
- **Day 1, positioning:** see `positioning-brief.md` in this folder.
  - Title: Senior Product Designer & Design Engineer.
  - Headline: "I design fintech and build it." Sub: "Senior Product Designer & Design Engineer at Moniepoint, a platform serving 10M+ people across Nigeria."
  - 10M+ is Moniepoint's total user count: always the platform's reach.
  - Open to full-time senior roles and contract work.
- **References:** board at https://claude.ai/artifact/6pH42mVg3a7ZELL5uwadfr (favourite: jaykay.design; caution: he also lists Moniepoint/fintech/same title, so ours must not look like his).
- **Hero concepts:** five prototypes at https://claude.ai/artifact/YLNMQHExRpat4MPD6N78ny. Concept 02 (payment button + state machine) was chosen and built as a first pass.
- **Day 2 setup:** static site in `src/`, `npm run build` minifies to `dist/`, `npm run dev` live-reload server, `vercel.json`, `CLAUDE.md` rules.
- **Hosting:** GitHub repo https://github.com/hay-z/portfolio (public, `main`). Vercel project `portfolio` is connected to it, so every push to `main` deploys to https://portfolio-beta-umber-2l7b8kggqz.vercel.app.
- **Blank canvas:** `src/` was reset to an empty white page to start iterating afresh. The build, dev server and Vercel setup are unchanged.
  - The first-pass payment hero is kept in git at commit `2ed7dcb` (`git show 2ed7dcb:src/js/hero.js`) if any of it is wanted back.
- **Redesign attempt 1 ("Receipt"), 26 Nov 2026:** terminal loader with sound, Receipt brand (Funnel Display / Schibsted Grotesk / Martian Mono, marigold), interactive mesh-grid hero. Scrapped on 27 Nov and saved on branch `receipt-v1`. References gathered along the way: https://claude.ai/artifact/JswDEzatvatHSQV49mW3AR (avoid metic.studio and jaykay.design patterns).
- **Blank canvas again (27 Nov 2026):** `redesign` is back to an empty white page. No brand chosen.

- **Hero study (27 Nov 2026):** framed technical-drawing hero inspired by heronaiapp.com, rebuilt with our own content (local only, not pushed). An ID card illustration version is saved on branch `hero-idcard`.

## Next
1. Start the redesign again from the blank canvas on the `redesign` branch.
2. Optional: point a custom domain at the Vercel project.
