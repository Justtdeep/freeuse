# FreeUse — upgraded website

A responsive editorial-style static website for technology, AI, science, business and knowledge updates.

## Files
- `index.html` — homepage and story interface
- `assets/style.css` — responsive dark editorial theme
- `assets/app.js` — feed loading, category filters, search and mobile navigation
- `data/posts.json` — generated story data
- `build_feed.py` — fetches short attributed previews from public RSS feeds
- `.github/workflows/update-feed.yml` — refreshes the feed every six hours

## Publish with GitHub Pages
1. Upload all files and folders to the root of your public repository.
2. Open **Settings → Pages**.
3. Under Build and deployment, select **Deploy from a branch**.
4. Select branch `main` and folder `/ (root)`, then Save.
5. Open the Actions tab and make sure GitHub Actions is allowed to run.
6. Run **Refresh FreeUse content** manually once from Actions → Refresh FreeUse content → Run workflow.

## Before public launch
- Replace `YOUR-REAL-EMAIL@example.com` in `contact.html` with a monitored email address.
- Review privacy and disclaimer wording for the actual services you enable.
- Check the applicable terms for every RSS source you use.
- Add original editorial content and useful context. A feed aggregator alone may not provide enough original value for advertising approval.
- Add official AdSense code only after approval and follow current Google policies.

## Important limitations
- No database, account system, newsletter backend, or internal full-article reader is included.
- RSS previews link to original publishers. The site does not reproduce full third-party articles.
- The feed updater depends on public RSS availability and may occasionally return fewer stories or fail.
- Google Fonts are loaded remotely; system fonts are used as fallback.
- AdSense approval and revenue are not guaranteed.
