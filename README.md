# Rod on Rods *[Demo]*

**English** | [简体中文](README.zh-CN.md)

A small browser puzzle game about balance, rods, weight and railway switches.
The game is built with Three.js.

> **Demo:** This game is still in development — to be continued.

The default interface language is **English**. Chinese is available from the
main menu via **Language → 中文**.

**Play online:** https://sdsds222.github.io/Rod_on_Rods/

## Screenshots

| | |
| :---: | :---: |
| ![Main menu](pictures/main.png) | ![Mirror Lake · 03](pictures/scene1.png) |
| ![Meadow · 05](pictures/scene2.png) | ![Railway · 08](pictures/scene3.png) |

## How to play

- Drag the **yellow rod body** to move it.
- Drag a **red rod end** to rotate the rod.
- Drag the **rider** to shift the center of gravity.
- Keep the center of gravity between the two white support markers while both
  ends rest on different `< >` shaped tracks.
- Reach the paired end rails to finish a level.

Later levels also introduce special rods and mechanisms.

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

## Project layout

| File | Purpose |
| --- | --- |
| `SkyRod-Meadow.html` | Ready-to-play single-file build |
| `index.html` | Development entry point and UI shell |
| `game.js` | Input, camera and game flow |
| `physics.js` | Course data, support and collision rules |
| `display.js` | Main loop, transitions and HUD |
| `opening.js` | Main menu, language menu and level select |
| `yard.js`, `railway.js` | Railway hardware, rails and final gate |
| `lake.js`, `meadow.js`, `pilot.js` | Scene art and character rendering |
| `three.js` | Three.js (MIT license, see `THREE-LICENSE.txt`) |
| `mist.png`, `mist.js` | Character spritesheet and generated embedding |

## Credits

Author: **sdsds222**  
Homepage: <https://github.com/sdsds222/>

Third-party library: Three.js, licensed under the MIT license; see
`THREE-LICENSE.txt`.

Built with the Three.js game engine.
