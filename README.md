# Amila Wijesooriya, portfolio

Live site: **https://amilawjsr.github.io/**

A static site. One script turns the content files into HTML, and GitHub Pages serves the result. The only library is three.js, already bundled in `src/three.js`, so there is nothing to install.

The site is a flight through a universe made of particles and energy, moved by music. It begins with one point of light. Every place is a sculpture of about a hundred thousand particles. A journey goes through the heart of one, along a river of light, past a galaxy or a black hole, and into the next. Crafts and projects float in front of each place as small living worlds, and opening one is a dive into it. Seen from close by, every particle is an atom.

The emblem (`assets/brand/`) says the same in one sign. It is a standing figure that is also an A. Its head is the first spark, its heart is a vibrating string shaped like a W, and the circle around it is left open for the light.

- `/` begins before the beginning. `/#networks` and its neighbours begin at a place, `/#agents` or `/#musica` begins inside one craft or project.
- Contact weaves the portrait from threads of light (`src/portrait.js`), using `assets/portrait-points.webp`.
- One spark tells every story (`src/spark.js`, and `story` in `src/world.js`). Inside a craft or project it wakes each picture out of dust, then rises into the sculpture, which answers. Nothing is explained in sentences.
- Technologies live in `content/sky.js`: a globe of stars that lights up in the order they were learned (`src/sky.js`, `heavens` in `src/world.js`). Around a sculpture the names come from `know` in `content/craft.js` or `stack` in `content/projects.js`. Names only, never employer projects.
- The music has no gap. `aethelgard-loop.mp3` ends in its own echo, and `again` in `content/site.js` is the second at which a second player starts the beginning under it (`src/music.js`). `aethelgard.mp3` is the untouched original.
- Light may be as strong as it likes, up to warm white, because every word stands on a little night of its own (`src/styles.css`). The shafts of light, the rays from above, the pillars of nebula and the black hole that bends light are in `src/space.js`. The supernova far away, its three waves of radiation and the pulsar are there too; `beyond` in `src/world.js` decides when and where. `glory` is the light that swells at each arrival. On a slow device the pillars and the glow switch off by themselves.
- Cosmic rays that shower and curl in the background are `src/rays.js`.
- A click on open space goes on. Scroll or pinch to zoom: close enough to a project opens it, far enough back leaves it. Drag to look around, flick to move, or use the arrow keys and Escape.
- `/read/` holds the same in words, for people in a hurry and browsers without WebGL.
- The round play button lets the journey play by itself: every place and every craft in turn, moving on when the music swells, and back to the start. It begins after the opening. A touch, key or scroll pauses it for a while, the button stops it.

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
| Places, their words and what stands at each one | `content/journey.js` |
| Career chapters and crafts | `content/craft.js` |
| GitHub projects | `content/projects.js` |
| Career, education, contact | `content/site.js` |
| Name, sign and flow of everything | `content/signs.js` |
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

A new craft or project needs a place in `content/journey.js`, a sign and a flow in `content/signs.js` and a shape in `src/sculptures.js`. The build stops if one is missing.

This site shows skills and personal projects only. Never add an employer's or a client's projects, systems, numbers or results.

Push to `main` and GitHub Actions builds and deploys the site.

New public repositories appear on `/read/` on their own. A job refreshes `github-repos.json` every six hours and then deploys. To give a project a place in the universe, add it to `content/projects.js` as well.

The typeface is [Mona Sans](https://github.com/github/mona-sans), under the SIL Open Font License.
