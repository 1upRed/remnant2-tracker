# Contributing to Run Compass

Thanks for helping! Corrections from people who play the game are what keep this accurate.

Only the maintainer changes this repository and publishes new versions of the app. You can help in two ways:

## 1. Report something (no coding needed)

Open an [issue](../../issues/new/choose) and pick:

- **Wrong or missing info**: an item, dungeon, event, puzzle answer or storyline that's wrong or missing. Please say what you saw in-game, and link a wiki page or add a screenshot if you can.
- **Bug**: something in the app doesn't work. Say what you did, what happened and what you expected.

## 2. Suggest a change yourself (pull request)

1. Click **Fork** (top right) to make your own copy.
2. Make the change in your copy. Most fixes are in `data/worlds/<world>.js` (one file per world: storylines, places, choices, puzzles and items).
3. Run `npm install` and then `npm run check`. It must say **All good.**
4. Open a **pull request** to this repository and describe what you changed and where the info comes from.

The maintainer reviews it. Nothing changes in the app until it's accepted and a new version is released.

By sending in a change you allow it to be used in Run Compass, see [LICENSE](LICENSE). Your fork is for contributing; please don't publish it as your own app.

### Data tips

- Ids must be unique and in `lower-case-with-dashes`.
- Every item needs at least one source: `{ loc: "<place id>", how: "<how you get it>" }`.
- Not 100% sure? Add `verify: true`. It shows a yellow **verify** tag.
- Write `how` and puzzle steps in your own words, short and clear. Don't copy text from the wikis.
- Don't change the version number in `package.json` or `CHANGELOG.md`; the maintainer does that when releasing.
