# Viraj Sangale — Portfolio

A running-themed portfolio that works on phones and laptops: projects with their READMEs, experience, and a downloadable CV.

**Live:** https://virajsangale10.github.io/

## Edit the content

Everything on the site comes from [`js/data.js`](js/data.js): profile, photo, about, projects, experience, leadership, skills and CV content.

- Photo: set `photo` to an image path, e.g. `assets/me-running.jpg`
- Project pages show the README copies in `assets/readmes/`

## Role versions

- `/p/` is the product version and `/c/` is the Founder's Office version. Their wording is in `versions` in [`js/data.js`](js/data.js).
- After changing `index.html`, run `node tools/make-versions.cjs` to remake `p/` and `c/`.

## CVs

- Run `node tools/make-cvs.cjs` after editing CV content in [`js/data.js`](js/data.js). It prints the PM CV and the Founder's Office CV to `assets/` with Microsoft Edge, using the layout in [`tools/cv-template.cjs`](tools/cv-template.cjs).

## Run locally

```
node server.js
```

Then open http://localhost:5173. Plain HTML, CSS and JavaScript — no build step.
