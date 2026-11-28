# Drifter Awards

Unofficial fan-voting site for Orion Drift creators. Built with plain HTML, CSS and JavaScript — no build step, no backend.

## How it was made

- The site started as a simple creator directory and was rebuilt into an awards ballot.
- Creator data is stored in `data/creators.js`; image paths are in `data/assets.js`.
- Categories and their nominee lists are defined at the top of `script.js`.
- Votes are saved in the browser with `localStorage` under `drifter-awards-votes-v2`. There is no server, so picks are private to each browser.
- GitHub Pages serves the files from the root of the `main` branch: <https://kitikvr.github.io/DrifterAwards/>
- To preview locally, just open `index.html`.

## Categories

| Category | Nominees |
| --- | --- |
| Funniest Creator | all 15 |
| Best Editing | all 15 |
| Best Animator | Lun0o, KitikVR |
| Most Skilled | all 15 |
| GOAT of Orion Drift | all 15 |
| Best 2D Artist | Purple_astro, TwentySeven |
| Game News Creator | all 15 |

`Best Intro` and `Community Icon` were removed.

## Creators

KitikVR · Trench · SpectatorOD · WavyWaves · Lun0o · August · Polar · Purple_astro · PF8 · ASTRAL._.EDITZ · TwentySeven · StealOD · Strikeeeee · TwitchyNox · Knxght

## Controls

- **Category tabs** — switch between the seven awards.
- **Nominee card** — click to vote; click the same card again to undo.
- **Copy my picks** — copies all seven choices as text.
- **Reset votes** — clears all saved picks.
- **Progress dots** — show how many categories have a vote (`0/7` to `7/7`).
- **Directory search** — press `/` to focus, or use the **All / TikTok / YouTube** filters.
- **Directory card** — click to open the focus view; close with `×`, the backdrop or `Esc`.
- The fire badge is decorative. Cursor sparks and the shockwave appear only on click; there are no trailing particles.
