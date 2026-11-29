# FreeUse — automatic static website

A mobile-friendly static website. It has no database, visitor login, server-side application, or manual content upload after setup.

## What it does
- Shows short, attributed previews and links from public RSS feeds.
- GitHub Actions refreshes `data/posts.json` every six hours (UTC schedule).
- Visitors do not need accounts.
- The site can be hosted free on GitHub Pages.

## Important limitations
- “Automatic” means the feed refresh runs on a schedule; feeds can fail, change format, or return no results.
- This is an RSS discovery/aggregation site, not a source of original journalism. Do not copy full articles or remove publisher attribution. Check each feed provider's terms before commercial use.
- AdSense approval is not guaranteed. A thin RSS aggregator may be rejected. Add genuinely useful original material, transparent ownership/contact information, a complete privacy policy and any required consent mechanism before applying. Do not click your own ads or encourage visitors to click them.
- Replace the placeholder contact email and update the policy for your actual operation and applicable laws.
- Add the official AdSense code only after the site is approved.

## Publish from Android using GitHub
1. Create/sign in to a GitHub account.
2. Create a **public** repository named `freeuse` (or another name).
3. Upload the contents of this folder to the repository root. Keep `.github/workflows/update-feed.yml` in place. If the GitHub mobile upload interface hides dot-folders, use github.com in your browser with Desktop site enabled.
4. Open repository **Settings → Pages**. Under Build and deployment, choose **Deploy from a branch**, branch `main`, folder `/ (root)`, then Save.
5. Open **Actions** and enable workflows if GitHub asks.
6. Open the “Refresh FreeUse content” workflow and choose **Run workflow** once. Wait for it to finish.
7. Your site URL will usually be `https://YOUR-USERNAME.github.io/freeuse/`. GitHub shows the exact URL in Settings → Pages.

## AdSense setup
1. First publish and test the site.
2. Add real operator/contact details and a complete privacy policy.
3. Build enough original, useful content and a clear user experience. Do not rely only on automatically collected headlines.
4. Apply at Google AdSense. Approval is Google's decision.
5. Only after approval, paste the official AdSense script into the marked location in `index.html`, and add ad-unit code only where appropriate. Follow Google's current policies and consent requirements.

## Change feed topics
Edit `FEEDS` in `build_feed.py`, using RSS feeds whose terms permit your intended use. Then commit the file. The next scheduled run uses the updated list.
