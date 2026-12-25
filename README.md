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
- Your drawing will bob or wiggle as a whole. The cat's tail flicks because `cat.svg` contains its own small animation for the part called `tail`.

## The counter

The counter at the bottom of the screen counts the names marked `fish: true` in `names.js`.
It remembers the fish already found on the visitor's own device. Nothing is sent anywhere.

## Files

| File | What it is |
|---|---|
| `index.html` | The list of things in the scene |
| `names.js` | All the names |
| `style.css` | Colours, positions and movement |
| `script.js` | The cards, the counter and the buttons |
| `sounds.js` | The sounds, all made in code |
| `drawings/` | One file per thing, and the backgrounds |
| `fonts/` | Playpen Sans Arabic, under the SIL Open Font License (`fonts/OFL.txt`). The Tunisian letter ڨ was added to it, made from its own shapes |
