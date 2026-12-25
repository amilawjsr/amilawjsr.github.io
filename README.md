# Amila Wijesooriya, portfolio

Live site: **https://amilawjsr.github.io/**

A static site with no dependencies. One script turns the content files into HTML, and GitHub Pages serves the result.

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
| Headline, layers, career, education, principles, contact | `content/site.js` |
| Architecture work, one page each, with its diagram | `content/work.js` |
| GitHub projects | `content/projects.js` |
| Colours (three gemstone themes), type and layout | `src/styles.css` |
| The 3D architecture model | `src/stack.js` |
| Background music | `assets/audio/` and `music` in `content/site.js` |
| Portrait | `assets/profile.webp` and `assets/profile.jpg` |

Push to `main` and GitHub Actions builds and deploys the site.

New public repositories appear under "More source code" on their own. A job refreshes `github-repos.json` every six hours and then deploys. To give a project a larger place, add it to `content/projects.js` with a screenshot in `assets/projects/`.

The typeface is [Mona Sans](https://github.com/github/mona-sans), under the SIL Open Font License.
