# Viraj Sangale — Portfolio

A running-themed portfolio that works on phones and laptops: projects with their READMEs, experience, and a downloadable CV.

**Live:** https://virajsangale10.github.io/

## Edit the content

Everything on the site comes from [`js/data.js`](js/data.js): profile, photo, about, projects, experience, leadership, skills and CV content.

- Photo: set `photo` to an image path, e.g. `assets/me-running.jpg`
- Project pages show the README copies in `assets/readmes/`
- Project screenshots are in `assets/shots/` (3:2, set with `shot`)

## Role versions

- `/p/` is the product version and `/c/` is the Founder's Office version. Their wording is in `versions` in [`js/data.js`](js/data.js).
- After changing `index.html`, run `node tools/make-versions.cjs` to remake `p/` and `c/`.

## CVs

Each version links its own PDF, exported from Word:

- Main site: `assets/Viraj_Sangale_CV.pdf`
- `/p/`: `assets/Viraj_Sangale_CV_PM.pdf`
- `/c/`: `assets/Viraj_Sangale_Founders_Office_CV.pdf`

To change a CV, edit the Word file, save it as PDF and replace the file in `assets/`.

## Animations

The motion is in [`js/motion.js`](js/motion.js): a trail map that calms into track lanes, and a runner who covers 21.1 km from the top of the page to the bottom. It uses [GSAP](https://gsap.com/) (free, [standard license](https://gsap.com/standard-license)) and [Lenis](https://github.com/darkroomengineering/lenis) (MIT). Their files are in `js/vendor/`, so there is nothing to install. Visitors who ask their device for reduced motion get the plain page.

## Run locally

```
node server.js
```

Then open http://localhost:5173. Plain HTML, CSS and JavaScript — no build step.
