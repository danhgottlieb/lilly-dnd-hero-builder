# Lilly's 11th Birthday Adventure: Create Your Hero

A kid-friendly, step-by-step Dungeons & Dragons character builder for a birthday party game.
It walks 10 to 11 year olds through making a **rules-legal level 4 hero** using the **2024 D&D rules**.

## The party rules it enforces

- Level 4, with a class and subclass from the Player's Handbook
- A species from the Player's Handbook
- Standard Array (15, 14, 13, 12, 10, 8) or Point Buy (27 points)
- Starting equipment from the chosen class and background only, with no magic items

Every step has a checklist, a "Pick for me" helper, and the final character sheet shows a green **Rules Check** when the hero is legal.
Heroes save automatically in the browser on the device used (nothing is uploaded), so each person sees only their own heroes. The character sheet uses a D&D Beyond style layout and prints cleanly.

## Which Handbook

The party rules allow the 5th edition Player's Handbook or the 2024 Player's Handbook. This builder uses the 2024 Player's Handbook for everything so the pieces fit together.

## Run locally

It's a static site with no build step:

```
cd site
python -m http.server 8000
```

Then open http://localhost:8000.

## Hosting

`.github/workflows/pages.yml` publishes the `site/` folder to GitHub Pages on every push to `main`.
To use Vercel instead, import the repo and set the **Root Directory** to `site` (no build command).

## Credits

This work includes material from the System Reference Document 5.2.1 ("SRD 5.2.1") by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2.1 is licensed under the Creative Commons Attribution 4.0 International License, available at https://creativecommons.org/licenses/by/4.0/legalcode.

Options marked "Handbook" are from the 2024 Player's Handbook and are summarized in our own words. This is an unofficial fan project and is not affiliated with Wizards of the Coast. Artwork was generated for this project.

