# Wortly

A client-side German vocabulary practice app built with React and Vite.

## Deploy to GitHub Pages

1. Create a GitHub repository for this project.
2. Upload the contents of this folder to the repository root (so `package.json` and `vite.config.ts` are at the root).
3. Push the files to the `main` branch.
4. In the repository, open **Settings → Pages**.
5. Under **Build and deployment → Source**, select **GitHub Actions**.
6. Open the **Actions** tab and wait for **Deploy Wortly to GitHub Pages** to finish.
7. GitHub will show the published URL under **Settings → Pages**.

In this repository the deploy workflow is manual: after merging to `main`, run **Deploy Wortly to GitHub Pages** from the Actions tab (Run workflow).

The Vite configuration automatically sets the correct base path for a project repository (`https://USERNAME.github.io/REPOSITORY/`) and uses `/` for local development or a user/organization site repository.

## Run locally

```bash
npm ci --legacy-peer-deps
npm run build
```

The static site is generated in `dist/`.

## Data and privacy

Practice progress and language preference are stored in the browser's `localStorage` on the published site's origin. They are not automatically shared between different browsers or devices. The optional hosted-viewer sync in `persist.ts` is inactive on ordinary GitHub Pages because that host does not provide the viewer-specific `window.claude` APIs.

Ukrainian answer checking supports the built-in Ukrainian equivalents in `lib/uk-meanings.ts`. For meanings without a Ukrainian entry, the app falls back to the English meaning.

## Build and hosting notes (single-file build)
    npm install --legacy-peer-deps
    npm run build        # writes dist/index.html with everything inlined

- `persist.ts` mirrors the `wortly-*` localStorage keys into the viewer's private cloud store when the
  page is published on Claude (needs the `db` + `user` capabilities; `downloads` is used for backups).
  On any normal website (Netlify, GitHub Pages) it does nothing and the app uses localStorage only.
- For Claude publishing, add a `<meta name="claude:search">` tag after `<title>` in the built HTML.
- For a plain static host, upload the built `dist/index.html` as `index.html`.
