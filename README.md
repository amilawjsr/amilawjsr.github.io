# Amila Wijesooriya, portfolio

Live site: **https://amilawjsr.github.io/**

A static site. One script turns the content files into HTML, and GitHub Pages serves the result. The only library is three.js, already bundled in `src/three.js`, so there is nothing to install.

The site is a ring-shaped world in space, moved by music. Eight places stand on its inner surface. Each one shows with solid, lit constructs what the work there is about. Tiles in front of it open the machine inside each piece of work.

The emblem (`assets/brand/`) says the same in one sign. It is a standing figure that is also an A. Its head is the first spark, its heart is a vibrating string shaped like a W, and the circle around it is left open for the light.

- `/` begins in space. `/#networks` and its neighbours begin at a place, `/work/<id>/` begins inside one piece of work.
- Move with the map at the bottom, the arrow keys or the wheel. Drag to look around. Escape steps back out.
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
| What stands at each place | `src/places.js` |
| The ring, city, sky and planet | `src/ring.js` |
| Camera, travel, light and the chambers | `src/world.js` |
| Materials and the shape builder | `src/kit.js` |
| Menu, clicks and keys | `src/journey.js` |
| Background music | `assets/audio/` |
| Parts of three.js in the bundle | `tools/three-entry.js` |

A new piece of work needs a place in `content/journey.js` and a sign in `content/signs.js`. The build stops if either is missing.

Push to `main` and GitHub Actions builds and deploys the site.

New public repositories appear on `/read/` on their own. A job refreshes `github-repos.json` every six hours and then deploys. To give a project a place on the ring, add it to `content/projects.js` as well.

The typeface is [Mona Sans](https://github.com/github/mona-sans), under the SIL Open Font License.
