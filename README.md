# Portfolio website

My portfolio: a line about me that keeps changing while tool logos float around it, a plain list of projects that shows each architecture diagram on hover, my tools as huge words that spill out their logos, and my experience as cards that stack as you scroll.

Plain HTML, CSS and JavaScript. No build step, no tracking, and nothing loaded from other sites. Built with AI assistance (Claude).

## Run it

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Publish it

Put these files in a public repository named `YOUR-USERNAME.github.io`, then choose Settings, Pages, Deploy from a branch, `main`.

## Change it

| To change | Edit |
| --- | --- |
| A project, its diagram or its link | `js/projects.js` |
| Tools, their groups and what is said about them | `GROUPS` in `js/words.js` |
| The bank break-in: attacks, fixes and rules | `WAYS` in `js/heist.js` |
| Headline, experience and contact | `index.html` |
| The changing line about me, its speed and the floating logos | `LINES`, `EVERY` and `NAMES` in `js/hero.js` |
| After any change to the CSS or JavaScript | raise the `?v=` numbers in `index.html`, so visitors do not get old files |
| Colours | the top of `css/site.css`, and `KINDS` in `js/projects.js` |

A project's code link appears once it has a `repo` address, and its row then says GitHub instead of Lab. When every project is public, remove the note under the list in `index.html`.

## Credits

[Lucide](https://lucide.dev) (ISC) and [Simple Icons](https://simpleicons.org) (CC0) for icons, [Devicon](https://devicon.dev) (MIT) for the full-colour logos, Gabarito and Figtree (SIL Open Font License) for type. Product logos belong to their owners.
