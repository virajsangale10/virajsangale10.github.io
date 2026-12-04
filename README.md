# Viraj Sangale — Portfolio

A portfolio you explore like a Mac desktop: folders, draggable windows, a dock, a working terminal, search (Ctrl + K) and widgets.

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
