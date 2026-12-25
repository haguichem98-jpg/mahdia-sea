# Mahdia Sea

A small chalk drawing of the port of Mahdia, Tunisia, and its sea, with 24 fish to discover.
Scroll down to dive to the sea floor. Point at things, or tap them, to learn their names in French and Tunisian Arabic.

Plain HTML, CSS and JavaScript. Nothing to install or build.

## Change a name

Open `names.js` on GitHub, click the pencil, edit the text between the quotes, then click **Commit changes**.
When an Arabic name is right, change `confirmed: false` to `confirmed: true`. The "à vérifier" label then disappears from its card.

## Use your own drawing

Each thing is one SVG file in the `drawings` folder. For example, the cat is `drawings/cat.svg`.
Upload an SVG with the same file name (**Add file → Upload files**, inside the `drawings` folder) to replace it.

- Keep the background transparent and about the same proportions.
- Your drawing will bob or wiggle as a whole. The cat's tail flicks because `cat.svg` contains its own small animation for the part called `tail`. Its eyes follow the pointer if the drawing has a part called `pupils`.

The treasure chest has two files: `coffre.svg` (closed) and `coffre-ouvert.svg` (open, once the 24 fish are found).

## The counter

The counter at the bottom of the screen counts the names marked `fish: true` in `names.js`.
It remembers the fish already found on the visitor's own device. Nothing is sent anywhere.

## Previews

Add one of these to the end of the site address:

- `?ciel=jour`, `?ciel=coucher` or `?ciel=nuit` to see the day, sunset or night sky
- `?fete` to see the 24 / 24 celebration, without changing the saved progress
- `?reve` to see the cat dream of a fish at once
- `?jeux` to open the games menu, or `?jeu=ou-est-il` to open one game
- Sky and party together: `?ciel=nuit&fete`

## Files

| File | What it is |
|---|---|
| `index.html` | The list of things in the scene |
| `names.js` | All the names |
| `style.css` | Colours, positions and movement |
| `script.js` | The cards, the counter and the buttons |
| `sky.js` | Day, sunset and night |
| `animations.js` | Darting fish, the cat's eyes, the octopus's colours and the celebration |
| `personalities.js`, `habits.css` | The character of each fish, and the cat's favourite |
| `games.js`, `games.css` | The games menu and what all games share |
| `game-ou-est-il.js` | The game « Où est-il ? » |
| `game-le-pecheur.js` | The game « Le pêcheur » |
| `game-nourrir.js` | The game « Nourrir les poissons » |
| `game-memory.js` | The game « Memory » |
| `game-son-nom.js` | The game « Quel est son nom ? » |
| `sounds.js` | The sounds, all made in code |
| `drawings/` | One file per thing, and the backgrounds |
| `fonts/` | Playpen Sans Arabic, under the SIL Open Font License (`fonts/OFL.txt`). The Tunisian letter ڨ was added to it, made from its own shapes |
