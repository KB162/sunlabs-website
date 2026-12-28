# sunlabs-website

A standalone static landing page for sunlabs. No build step or production runtime dependencies.

## Preview

```sh
python3 /Users/adityabharadwaj/aditya-personal/sunlabs/serve.py
```

Open http://127.0.0.1:4173. Any ordinary static web host can serve the folder; `serve.py` is a localhost development server, not a production backend.

## Design

Warm ivory, copper and olive; self-hosted Instrument Serif (regular/italic) and DM Sans; the corrected v3 workshop GIF as hero art. The sun mark is an original inline SVG. The static poster is used for reduced-motion preferences and the motion toggle.

## Files

- `index.html`: semantic content and contact dialog.
- `industries.html`: list of industries sunlabs can give labs access to for data collection.
- `styles.css`: responsive desktop/mobile layout.
- `app.js`: navigation-adjacent interactions, motion preference, local inquiry brief.
- `assets/`: animation, poster, local fonts and favicon.
- Font licenses are preserved in `assets/fonts/`.

## Contact behavior

No company email, production inbox, form backend, analytics, client logos or funding claims have been invented. The contact dialog validates a brief and lets the visitor copy/download it locally. It explicitly does not send or store submissions. Connect a genuine endpoint before using it as a live lead form.

## Deployment

Live site: https://www.sunlabs-ai.workers.dev

This deployment is in the signed-in Cloudflare account, not the temporary preview account. The free Workers subdomain is `sunlabs-ai`; the Worker is `www`. Settings are in `wrangler.jsonc`; only `dist/` is published. Keep `dist/` synchronized with the source HTML, CSS, JavaScript and assets before deploying updates. No contact-message delivery backend is configured.

Upload this folder's static assets to a static host. Do not expose the development server publicly. Before launch, replace the local-draft contact behavior with your chosen email/form integration, confirm final copy/branding and perform company-name/trademark review separately.
