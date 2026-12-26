# Viraj Sangale — Portfolio

A one-page portfolio for hiring managers and founders: proof first, short case studies, experience and a CV. Works on phones and laptops.

**Live:** https://virajsangale10.github.io/

## Edit the content

Everything on the site comes from [`js/data.js`](js/data.js).

- `lead` is the main case study; `projects` are the three cards and their 1-minute case studies.
- Lines called `todo` are reminders. They only show when `window.SITE_PREVIEW` is set, never on the live site.
- `assets/share.jpg` is the picture shown when the link is shared. Its text is part of the image, so remake it if the headline changes.

## Role versions

- `/p/` is the product version and `/c/` is the Founder's Office version. Their wording is in `versions` in [`js/data.js`](js/data.js).
- After changing `index.html`, run `node tools/make-versions.cjs` to remake `p/` and `c/`.

## CVs

Each version links its own PDF, exported from Word:

- Main site: `assets/Viraj_Sangale_CV.pdf`
- `/p/`: `assets/Viraj_Sangale_CV_PM.pdf`
- `/c/`: `assets/Viraj_Sangale_Founders_Office_CV.pdf`

To change a CV, edit the Word file, save it as PDF and replace the file in `assets/`.

## Motion

One moment only: a runner crosses the finish line above "Let's talk" ([`js/finish.js`](js/finish.js)). Visitors who ask their device for reduced motion see the runner already finished.

## Run locally

```
node server.js
```

Then open http://localhost:5173. Plain HTML, CSS and JavaScript — no build step.
