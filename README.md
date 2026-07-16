# Panther — Documentation Site

A static project documentation site, styled after anthropic.com's ivory design
language (Source Serif 4 + Inter, warm neutrals, scroll reveals, sticky blur nav,
dark footer) and extended for docs: scrollspy sidebar, code blocks with
copy-to-clipboard, admonitions, and a light/dark theme toggle.

Built as a single, dependency-light static site that deploys to **GitHub Pages
in one shot** — no build step, no bundler, no framework runtime.

## Structure

```
.
├── index.html        # Landing: hero, features, quick start, CTA, footer
├── docs.html         # Documentation: scrollspy sidebar + prose + API reference
├── 404.html          # Custom GitHub Pages 404
├── css/styles.css    # Design system (ivory + dark mode, docs layout)
├── js/
│   ├── nav.js        # Dropdowns + mobile menu
│   ├── effects.js    # Reveals, theme toggle, scrollspy, copy, search, Prism
│   └── main.js       # Bootstrap (year, globals)
└── assets/
    ├── favicon.svg
    └── mark.svg
```

## Run locally

Any static file server works. With Python:

```bash
python -m http.server 8080
# open http://127.0.0.1:8080/
```

Or with Node (`npx`):

```bash
npx serve .
```

## One-shot deploy to GitHub Pages

This repo is a **user / organization page** (`<user>.github.io`), so the site
publishes at the domain root `https://<user>.github.io/`.

1. Push everything to the `main` branch of your `<user>.github.io` repo.
2. In the repo: **Settings → Pages → Build and deployment → Source: Deploy from a
   branch**, branch `main`, folder `/ (root)`.
3. Save. The site is live within a minute or two at `https://<user>.github.io/`.

> Project page instead? If you deploy this as a project repo
> (`<user>.github.io/<repo>`), it still works out of the box — all asset paths
> are **relative**, so there's nothing to reconfigure.

## Editing content

- **Landing:** edit `index.html`.
- **Docs:** edit `docs.html`. Sidebar links and section `id`s are paired in
  `[data-sidebar-nav]`; add an `id` to a `<h2>`/`<h3>` and a matching
  `<a class="sidebar-link" href="#id">` to wire up scrollspy.
- **Theme colors:** tokens live at the top of `css/styles.css` (`:root` for
  light, `[data-theme="dark"]` for dark). The accent is `--accent`.
- **Brand:** swap the paw mark in `assets/mark.svg` / `assets/favicon.svg` and
  the inline `<svg class="mark">` in each page's nav and footer.

## Notes

- Syntax highlighting uses [Prism](https://prismjs.com/) via CDN with a custom
  theme baked into `styles.css`. If the CDN is unavailable, code still renders
  as readable monospace.
- Theme preference is saved to `localStorage` under `panther-theme` and respects
  `prefers-color-scheme` on first visit.
- Respects `prefers-reduced-motion` (disables reveals and smooth scroll).

## Credits

Visual system adapted from the anthropic.com home page's design language
(educational reference). Built from scratch for this documentation site.