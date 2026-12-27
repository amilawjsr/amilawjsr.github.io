# Amila Wijesooriya, portfolio

Live site: **https://amilawjsr.github.io/**

A static site. One script turns the content files into HTML, and GitHub Pages serves the result. The only library is three.js, already bundled in `src/three.js`, so there is nothing to install.

The site is a flight through a universe made of particles and energy, moved by music. It begins with one point of light. Every place is a sculpture of about a hundred thousand particles. A journey goes through the heart of one, along a river of light, past a galaxy or a black hole, and into the next. Projects float in front of each place as small living worlds, and opening one is a dive into it. Seen from close by, every particle is an atom.

The emblem (`assets/brand/`) says the same in one sign. It is a standing figure that is also an A. Its head is the first spark, its heart is a vibrating string shaped like a W, and the circle around it is left open for the light.

- `/` begins before the beginning. `/#networks` and its neighbours begin at a place, `/work/<id>/` begins inside one piece of work.
- Contact weaves the portrait from threads of light (`src/portrait.js`), using `assets/portrait-points.webp`.
- A click on open space goes on. Scroll or pinch to zoom: close enough to a project opens it, far enough back leaves it. Drag to look around, flick to move, or use the arrow keys and Escape.
- `/read/` holds the same work in words, for people in a hurry and browsers without WebGL.

## Run it

```bash
node build.mjs
```

```bash
npx serve dist
```

## Change it

| To change | Edit |
|---|---|
| Places, their words and the work at each one | `content/journey.js` |
| Architecture work, with its flow | `content/work.js` |
| GitHub projects | `content/projects.js` |
| Career, education, contact | `content/site.js` |
| Name and sign of each piece of work, and its machine | `content/signs.js` |
| Drawing of each sign | `src/glyphs.js` |
| Which sculpture and which wonder belong to each place, the camera, flights and dives | `src/world.js` |
| Shape of each sculpture and project | `src/sculptures.js` |
| Galaxies, sea, tree, mind, black hole and other wonders | `src/worlds.js` |
| How particles move, gather and look | `src/cloud.js` |
| Nebulas, stars, the river of light, the first moment, glow and lens | `src/space.js` |
| The figure and the shaping tools | `src/clay.js` |
| Menu, clicks and keys | `src/journey.js` |
| Background music, and its measured energy | `assets/audio/` |
| Parts of three.js in the bundle | `tools/three-entry.js` |

A new piece of work needs a place in `content/journey.js`, a sign in `content/signs.js` and a shape in `src/sculptures.js`. The build stops if either is missing.

Push to `main` and GitHub Actions builds and deploys the site.

New public repositories appear on `/read/` on their own. A job refreshes `github-repos.json` every six hours and then deploys. To give a project a place in the universe, add it to `content/projects.js` as well.

The typeface is [Mona Sans](https://github.com/github/mona-sans), under the SIL Open Font License.
