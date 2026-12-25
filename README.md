# rod on rods

A small browser puzzle game about balance, rods, weight and railway switches.
The game is built with Three.js and uses only procedural Web Audio sound: there
are no external textures or audio files to download at runtime.

The default interface language is **English**. Chinese is available from the
main menu via **Language → 中文**.

## Play

Open **SkyRod-Meadow.html** in a current desktop browser (Chrome or Edge
recommended). It is a single, self-contained file and works offline.

You can also serve this folder and open `index.html` directly:

```sh
python -m http.server 8000
```

Then visit `http://localhost:8000/`.

Click or drag once to unlock the synthesized audio. The speaker button in the
top-right corner (or the `S` key) toggles sound on and off.

## How to play

- Drag the **yellow rod body** to move it.
- Drag a **red rod end** to rotate the rod.
- Drag the **rider** to shift the center of gravity.
- Keep the center of gravity between the two white support markers while both
  ends rest on different `< >` shaped tracks.
- Reach the paired end rails to finish a level.

The rod is also used as a bridge, a lever and a switch trigger. Red-and-white
gate arms block the rider but let the rod pass. Latching switches stay open
after being touched by the rod.

## Controls

| Input | Action |
| --- | --- |
| Drag rod body | Move |
| Drag red tip | Rotate |
| Drag rider | Shift center of gravity |
| Right-drag | Orbit camera |
| Mouse wheel | Zoom |
| `T` | Top view |
| `Space` | Reset camera |
| `C` | Character close-up |
| `F` | Cycle character preview pose |
| `R` | Retry level |
| `H` | Controls help |
| `M` | Main menu |
| `S` | Mute / unmute |

## Content

Eight numbered levels are arranged across three scenes:

- **Mirror Lake** — levels 01–03: first balance puzzles and moving bridges.
- **Meadow** — levels 04–06: fences, wider gaps and a rising bridge.
- **Railway** — levels 07–08: rotating beams, sliding rods, latching switches
  and the final exit gate.

Clearing the last level ends at the gate and shows the ending screen. Progress
is saved in browser `localStorage`. The level-select screen displays only the
scene name and level number.

The flask button at the bottom-right of the main menu opens test level select.
It is hidden during normal play and does not change saved progress.

## Audio

All sound is generated live with the Web Audio API:

- scene ambience (lake water, meadow wind and birds, railway rumble);
- material-specific rod movement sounds;
- soft clothing rustle when moving the rider;
- collision sounds and scene-specific fall sounds;
- menu slide / selection cues;
- a dark door-passage cue with a wordless synthesized choir.

Open **AudioPreview.html** from this folder to audition the individual sounds
and ambience layers. The preview uses the same `audio.js` engine as the game.

## Build and test

Requires Node.js. There are no npm dependencies.

```sh
node Tools/pack.cjs
node Tests/rules.cjs
```

`Tools/pack.cjs` embeds `mist.png` into `mist.js` and builds the single-file
game **SkyRod-Meadow.html** from `index.html`. `Tests/rules.cjs` checks the
geometry, support, collision and switch rules.

## Project layout

| File | Purpose |
| --- | --- |
| `SkyRod-Meadow.html` | Ready-to-play single-file build |
| `index.html` | Development entry point and UI shell |
| `game.js` | Input, camera and game flow |
| `physics.js` | Course data, support and collision rules |
| `display.js` | Main loop, transitions and HUD |
| `opening.js` | Main menu, language menu and level select |
| `audio.js` | Procedural sound engine |
| `yard.js`, `railway.js` | Railway hardware, rails and final gate |
| `lake.js`, `meadow.js`, `pilot.js` | Scene art and character rendering |
| `three.js` | Three.js (MIT license, see `THREE-LICENSE.txt`) |
| `mist.png`, `mist.js` | Character spritesheet and generated embedding |
| `AudioPreview.html` | Standalone sound audition page |
| `Tools/pack.cjs` | Single-file build script |
| `Tests/rules.cjs` | Physics/rules regression test |

## Credits

Author: **sdsds222**  
Homepage: <https://github.com/sdsds222/>

Third-party library: Three.js, licensed under the MIT license; see
`THREE-LICENSE.txt`.

Built with the Three.js game engine.
