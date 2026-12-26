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
| ![Main menu](pictures/main.png) | ![Mirror Lake · Level 03](pictures/scene1.png) |
| Main menu | Mirror Lake · Level 03 |
| ![Meadow · Level 04 · Dodge the hay bales](pictures/scene2.png) | ![Railway · Level 09 · Key and barrier](pictures/scene3.png) |
| Meadow · Level 04 · Dodge the hay bales | Railway · Level 09 · Key and barrier |
| ![Cloud Sea · Level 10 · Branching rails](pictures/scene41.png) | ![Cloud Sea · Level 10 · Stairway and mirror gate](pictures/scene42.png) |
| Cloud Sea · Level 10 · Branching rails | Cloud Sea · Level 10 · Stairway and mirror gate |

## How to play

- Drag the **yellow rod body** to move it.
- Drag a **red rod end** to rotate the rod.
- Drag the **rider** to shift the center of gravity.
- Keep the center of gravity between the two white support markers while both
  ends rest on different `< >` shaped tracks.
- Complete any objectives and reach the paired end rails to finish a level.

Later levels also introduce special rods and mechanisms.

## Controls

| Input | Action |
| --- | --- |
| Drag rod body | Move |
| Drag red tip | Rotate |
| Drag rider | Shift center of gravity |
| Drag empty space with one finger or the left mouse button, or right-drag anywhere | Orbit camera |
| Pinch or spread two fingers, or use the mouse wheel | Zoom |
| `T` | Top view |
| `Space` | Reset camera |
| `C` | Character close-up |
| `F` | Cycle character preview pose |
| `R` | Retry level |
| `H` | Controls help |
| `M` | Main menu |

## Content

The game has ten levels across four scenes.

- **Mirror Lake** — levels 01–03: first balance puzzles and moving bridges.
- **Meadow** — levels 04–06: fences, wider gaps and a rising bridge. Cross between volleys of hay bales. The warning lamp turns red before each burst.
- **Railway** — 07–09. Rotate and slide rails, use the rider to collect the key and lift the barrier, then press the switch with the rod.
- **Cloud Sea** — 10. Guide the rider to collect all three white boxes marked with a black eye to reveal the white staircase and mirror gate. Reach the end of the white rails, then swipe up, scroll up or press ↑ / W to climb.

Hold Shift to grab a rail beneath the player. Run `node Tests/finale.cjs` with Playwright and Chrome installed after building to test the balers, level 09 and the level 10 ending.

Clearing the last level ends at the gate and shows the ending screen. Progress
is saved in browser `localStorage`. The level-select screen displays only the
scene name and level number.

Hover over the bottom-right corner of the main menu to reveal the flask. Click it to test any level or disable falling. Test mode leaves saved progress unchanged.

## Project layout

| File | Purpose |
| --- | --- |
| [Rod-on-Rods-Demo-itch.zip](Rod-on-Rods-Demo-itch.zip) | HTML5 upload for itch.io |
| `SkyRod-Meadow.html` | Ready-to-play single-file build |
| `index.html` | Development entry point and UI shell |
| `game.js` | Input, camera and game flow |
| `physics.js` | Course data, support and collision rules |
| `display.js` | Main loop, transitions and HUD |
| `opening.js` | Main menu, language menu and level select |
| `yard.js`, `railway.js` | Railway hardware, rails and final gate |
| `lake.js`, `meadow.js`, `clouds.js`, `airfield.js`, `pilot.js` | Scene art and character rendering |
| `three.js` | Three.js (MIT license, see `THREE-LICENSE.txt`) |
| `mist.png`, `mist.js` | Character spritesheet and generated embedding |

## Credits

Author: **sdsds222**  
Homepage: <https://github.com/sdsds222/>

Third-party library: Three.js, licensed under the MIT license; see
`THREE-LICENSE.txt`.

Built with the Three.js game engine.

## Music

A Thread of Sky plays on the menu. Normal levels use ambience and sound effects only. Where the Clouds End plays from the final staircase through the results screen.

