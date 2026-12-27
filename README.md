# Amila Wijesooriya, portfolio

Live site: **https://amilawjsr.github.io/**

A static site with no dependencies. One script turns the content files into HTML, and GitHub Pages serves the result.

The site is a journey through particles, moved by music. Nine worlds, and inside them one artwork for every piece of work. A small figure stands in each of them, holding a thread of light. Everything begins as a spark in that figure's hand, and one touch sets it off.

The emblem (`assets/brand/`) says the same in one sign. It is a standing figure that is also an A. Its head is the first spark, its heart is a vibrating string shaped like a W, and the circle around it is left open for the light.

- `/` begins in the dark. `/work/<id>/` begins at one artwork. "See inside" shows how it works, in signs and light.
- The glowing heart at the top opens `/#within`: every ability, joined to the work made with it. `/#time` is the same life as a journey through time.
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
| Worlds, their words and what is inside each one | `content/journey.js` |
| Architecture work, with its flow | `content/work.js` |
| GitHub projects | `content/projects.js` |
| Career, education, contact | `content/site.js` |
| Signs, picture diagrams, abilities and years | `content/signs.js` |
| Drawing of each sign, and the threads between them | `src/glyphs.js` |
| Shape of the nine worlds | `src/worlds.js` |
| Shape of each artwork | `src/sculptures.js` |
| The figure, the thread and the shaping tools | `src/clay.js` |
| How particles move, travel and answer the music | `src/engine.js` |
| Clicks, keys and swipes | `src/journey.js` |
| Background music, and its measured energy | `assets/audio/` |
| Portrait | `assets/profile.jpg`, and `assets/portrait-points.webp` for the particles |

A new piece of work needs an entry in `content/journey.js`, a shape in `src/sculptures.js`, and a sign and an ability in `content/signs.js`. The build stops if any is missing.

Push to `main` and GitHub Actions builds and deploys the site.

New public repositories appear on `/read/` on their own. A job refreshes `github-repos.json` every six hours and then deploys. To give a project an artwork, add it to `content/projects.js` as well.

The typeface is [Mona Sans](https://github.com/github/mona-sans), under the SIL Open Font License.
