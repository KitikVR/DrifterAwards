# Drifter Awards

Unofficial fan-voting site for Orion Drift creators. Built with plain HTML, CSS and JavaScript.

## Categories

| Category | Nominees |
| --- | --- |
| Funniest Creator | all 15 |
| Best Editing | all 15 |
| Best Animator | Lun0o, KitikVR |
| Most Skilled | all 15 |
| GOATED | all 15 |
| Best 2D Artist | Purple_astro, TwentySeven |
| Game News Creator | all 15 |

## Creators

KitikVR · Trench · SpectatorOD · WavyWaves · Lun0o · August · Polar · Purple_astro · PF8 · ASTRAL._.EDITZ · TwentySeven · StealOD · Strikeeeee · TwitchyNox · Knxght

## Features

- **Vote button** — opens a separate minimalist voting menu with all seven category tabs; the background darkens and blurs behind it.
- **Category tabs** — switch between the seven awards.
- **Nominee card** — click to vote; click the same card again to undo. TikTok, YouTube and Discord icons open the creator's profiles; the fire badge is not shown here.
- **Copy my picks** — copies all seven choices as text.
- **Reset votes** — clears all saved picks locally and in the shared results.
- **Progress dots** — show how many categories have a vote (`0/7` to `7/7`).
- **Result card** — appears automatically at `7/7` with all picks; screenshot it, then hide it with the button, backdrop or `Esc`. **View result** reopens it.
- **Directory search** — press `/` to focus, or use the **All / TikTok / YouTube** filters.
- **Directory card** — click to open the focus view; close with `×`, the backdrop or `Esc`.
- **Community results** — live vote totals from all visitors, shown in the **Results** section.
- **Suggest a creator** — send a name plus a TikTok/YouTube link; suggestions go to the same Supabase project.

## Setup

Supabase tables, RLS policies, anonymous sign-ins and Turnstile instructions are in [SUPABASE_SETUP.md](SUPABASE_SETUP.md).