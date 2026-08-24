# Sayed Aqib — Portfolio

Static site, no build step. Three files: `index.html`, `styles.css`, `main.js`.

## Deploy to GitHub Pages

1. Create a new GitHub repository (or reuse an existing one), e.g. `sayed-aqib/portfolio`.
2. From this folder, push the three files (plus this README) to the repo's default branch:

   ```bash
   git init
   git add index.html styles.css main.js README.md
   git commit -m "Add portfolio site"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```

3. On GitHub, open **Settings → Pages**.
4. Under **Build and deployment**, set **Source** to `Deploy from a branch`, branch `main`, folder `/ (root)`.
5. Save. GitHub will publish the site at `https://<your-username>.github.io/<your-repo>/` within a minute or two.

If you want the site at the root of your GitHub Pages user domain (`https://<your-username>.github.io/`), name the repository `<your-username>.github.io` instead and push to `main` — no folder selection needed.

## Filling in project links

Every project card has `data-github` / `data-demo` link placeholders marked with `TODO` comments in `index.html`. Search for `TODO` and replace the `href="#"` with the real repository and live-demo URLs as they become available — remove the `aria-disabled="true"` attribute once a real link is in place.

## Local preview

No server or build step required — open `index.html` directly in a browser, or serve the folder with any static server (e.g. `npx serve .`) if you want clean relative-path behavior.

---

**What I'd cut if I had to remove one thing:** the Hayah Care sample-dashboard mockup. It's the least load-bearing visual on the page — the project reads fine as a text description of the architecture and metric set, and the mock numbers, even clearly labeled as synthetic, are the one thing on the page that could be misread at a glance. Everything else (the flagship case study, the project grid, skills, certifications) is direct evidence; that one's decoration.
