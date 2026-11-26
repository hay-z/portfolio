# Handoff: where we are (26 Nov 2026)

Following Jaykay's "Building a portfolio with Claude Code" playbook.

## Done
- **Day 1, positioning:** see `positioning-brief.md` in this folder.
  - Title: Senior Product Designer & Design Engineer.
  - Headline: "I design fintech and build it." Sub: "Senior Product Designer & Design Engineer at Moniepoint, a platform serving 10M+ people across Nigeria."
  - 10M+ is Moniepoint's total user count: always the platform's reach.
  - Open to full-time senior roles and contract work.
- **References:** board at https://claude.ai/artifact/6pH42mVg3a7ZELL5uwadfr (favourite: jaykay.design; caution: he also lists Moniepoint/fintech/same title, so ours must not look like his).
- **Hero concepts:** five prototypes at https://claude.ai/artifact/YLNMQHExRpat4MPD6N78ny
  (two cursors, payment state machine [recommended], POS receipt, live props editor, seam). Choice not made yet.
- **Day 2 setup (this folder):** static site in `src/`, `npm run build` minifies to `dist/`, `npm run dev` live-reload server, `vercel.json`, `CLAUDE.md` rules. One local commit.

## Next
1. Create GitHub repo `portfolio` and push this folder (`git remote add origin ...`, `git push -u origin main`).
2. Import the repo on Vercel (vercel.com/new), deploy, get the live link.
3. Pick the hero concept, then build it (Day 3).
