# Queen, Hive, or Calendar?

An interactive website for presenting our study in class. The study asks whether a model can hear from hive sound that a honey bee colony has lost its queen, or whether it recognizes the hive and the recording date instead.

## What the site shows

| Section | Content |
| --- | --- |
| Three doors | Queen, Hive and Calendar, the three possible explanations, each with one chart |
| Problem | Published accuracies on known hives compared with new hives |
| Listen | Two hives recorded on the same morning, one without its queen, with playable spectrograms |
| Data | The hive-by-day grid, with buttons that show how each test splits the data |
| Methods | 3 audio features (MFCC, log-mel, PANNs) × 4 conditions = 12 methods |
| Tests | Six evaluation protocols, from random split to a new dataset |
| Results | AUROC for every method on a random split, a new day and a new hive |
| Why | How each hive shifts the model's scores |
| Conclusion | The main finding in one sentence |

## Presenting

- Click a door to open it, use ← and → to move between doors and Esc to close.
- In **Results**, click a value to see which queenless days were found and how many false alarms there were.
- In **Listen**, click the spectrogram to jump to that moment.
- Text and charts scale with the screen, so the site also works on a projector.

## Run locally

Requires Node.js 20.9 or later.

```bash
npm install
npm run build
npm start
```

Then open http://localhost:3000. Use `npm run dev` while editing.

## Built with

Next.js 16, React 19, TypeScript and Tailwind CSS 4. The charts are plain HTML and SVG, and the spectrograms are computed in the browser.

| Path | Content |
| --- | --- |
| `app/` | Page, layout and global styles |
| `components/` | One file per section |
| `lib/data.ts` | Typed access to the data and the color scales |
| `data/results.json` | The numbers shown on the site |
| `data/clips.json`, `public/audio/` | The two audio clips |

## Credits

The audio clips are 20-second excerpts from the UrBAN dataset (*Scientific Data* 12, 536, 2025, [doi:10.1038/s41597-025-04869-1](https://doi.org/10.1038/s41597-025-04869-1)), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). They were converted to mono 16 kHz and normalized.

Dokuz Eylül University, Computer Engineering
