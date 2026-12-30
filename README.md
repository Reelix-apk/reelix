# Reelix — Android Download Website

Static download website for **Reelix** (`com.repostcollection.app`, v1.8.6, 215 KB APK). Ready for GitHub Pages with zero build step.

## Files

- `index.html` — Main landing page and Ratings & Reviews view
- `styles.css` — Dark-mode stylesheet
- `app.js` — Interactive logic (download button feedback, dock menu, SHA-256 copy, share, screenshot lightbox, reviews search/sort/filter/pagination)
- `favicon.svg` — Site icon
- `screenshots/shot-1.webp` … `shot-6.webp` — App preview screenshots
- `Reelix-v1.8.6.apk` — Android APK installer (`219,694` bytes)
- `.nojekyll` — Disables Jekyll processing on GitHub Pages

### APK Integrity (SHA-256)

```
a7fc783ed45d378092ddc911c4ed853345b4228b5df699dd403836767065a9aa
```

## Push to GitHub

```bash
git init
git add .
git commit -m "Add Reelix download website"
git branch -M main
git remote add origin https://github.com/<USERNAME>/<REPO_NAME>.git
git push -u origin main
```

## Enable GitHub Pages (Free HTTPS URL)

1. Open your GitHub repository → **Settings** → **Pages**.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Choose branch **`main`** and folder **`/ (root)`**, then click **Save**.
4. After ~1 minute, your site will be live at:
   `https://<USERNAME>.github.io/<REPO_NAME>/`
