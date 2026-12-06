# Viraj Sangale — Portfolio

A running-themed portfolio that works on phones and laptops: projects with their READMEs, experience, and a downloadable CV.

There is also a Mac-style version ([desktop.html](desktop.html)) you explore like a desktop: folders, draggable windows, a dock, a terminal and search (Ctrl + K).

**Live:** https://virajsangale10.github.io/

## Edit the content

Everything on the site comes from [`js/data.js`](js/data.js): profile, projects, experience, skills, the sticky note, notes and Instagram photos.

- Photo widget: set `photo` to an image path, e.g. `assets/me.jpg`
- Instagram grid: add pictures to `assets/insta/` and list them in `instagram.photos`
- Project pages show the README copies in `assets/readmes/` (GitHub versions are used when newer)
- Resume download: set `resumeFile`, e.g. `assets/resume.pdf`  (remake it from the Resume window after edits)

## Run locally

```
node server.js
```

Then open http://localhost:5173. Plain HTML, CSS and JavaScript — no build step.
