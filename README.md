# Komorebi · 木漏れ日

[Play in your browser](https://komorebi.jyeo.chatgpt.site/) · [Download the game, film and soundtrack](https://github.com/JYeoMJ/komorebi/releases/tag/v1.0.0)

Explore a miniature mountain village with a little fox. Ride the train under the maples, row through cherry blossoms or find a hot spring in the snow.

![Autumn on the miniature island](Postcards/02%20Island%20of%20Maples.jpg)

For offline play, download and open **Komorebi.html** in a desktop browser with hardware acceleration and WebGL 2. You can take that one file anywhere and play offline. A click, tap or keypress starts the sound. Headphones help you find the water and the little railway by ear.

## Your first afternoon

Walk down to the lake with the fox. Press **X** and let the whole island come into view. Drag to look around, then press **1** and watch the cherry blossom spread from where you’re standing. Press **X** again to return to the same spot.

The sun moves while you explore. There’s no deadline. Each time you open the game, you arrive on a fresh autumn afternoon. Discoveries last until you reload or close the page.

| Spring | Summer |
| --- | --- |
| ![Cherry petals on the lake](Postcards/04%20Hanaikada.jpg) | ![Fireflies above the river](Postcards/09%20River%20of%20Fireflies.jpg) |
| Autumn | Winter |
| ![Train through the maples](Postcards/03%20The%20Mountain%20Line.jpg) | ![Snow falling around the hot spring](Postcards/10%20A%20Warm%20Bath.jpg) |

## Controls

| To… | Use… |
| --- | --- |
| Walk, row or fly | WASD or arrow keys. Hold Shift to run. |
| Walk to a place and interact | Click the ground, a building, a character or an object. |
| Look around | Drag, or turn with Q and E. Tilt with [ and ]. |
| Move the camera closer or farther | Scroll, pinch, or use + and −. |
| See the whole island and come back | X, 0 or the middle mouse button. |
| Interact or hop | Space or F. Press again to get up, call off a train ride, row home or land. |
| Choose spring, summer, autumn or winter | 1, 2, 3 or 4. C advances one season. |
| Open the season wheel | Tab, right-click or press and hold. Choose a petal for a season or the center for the time of day. |
| Advance to the next light | T cycles through dawn, morning, afternoon, sunset and night. |
| Ask for a guide | G or click the fox. Follow the paper crane. |
| Save a high-resolution PNG | P |
| Toggle sound or full screen | M for sound, Enter for full screen in supported browsers. |
| Reset the view or return to the start | R for the camera, Home for the lakeside path. |
| Cancel a walk or close the wheel | Esc |

**Touch** · Tap to walk or interact. Drag from the lower left to steer and farther to run. While moving, use the other thumb to turn. From rest, drag on the right to orbit, pinch to zoom, twist to turn, or tap with two fingers for the whole island. Hold still for the season wheel. Tap the traveler for the nearby action.

**Standard controller** · Use the sticks to walk and look, triggers to zoom, and bumpers for the seasons. On an Xbox-style layout, A interacts, B runs, X shows the island and Y advances the sun. Start calls your guide. View toggles sound.

<details>
<summary>A few places worth lingering, with light spoilers</summary>

- In spring, take the rowboat through the drifting pink petals. Look for a second little pier where the koi gather.
- In summer, visit the watermill twice. Look toward Fuji as the sky clears. Return to the lake after sunset.
- In autumn, hop under a red or golden tree. Watch for the train from the bridge or visit a platform to board.
- In winter, say hello to a snowman, then find the steaming pool beyond the mill.
- The picnic behind the tea shop changes with the year. So does the small visitor who might land on your hat if you wait very still.
- Look for four guardian statues. Each leaves something on your pack. If you want a view from the sky before finding them all, visit the pagoda.

</details>

## Music

In the downloadable ZIP, the four pieces in **Soundtrack** are performances of the game's original score. **Postcards** contains twelve views captured directly in the game. Both folders are optional for play.

## Build from source

With Node.js 24 or later, run `npm ci` and `npm run dev`. Run `npm test` to check the game logic and `npm run build` to create the standalone HTML file. See [development notes](DEVELOPMENT.md) for browser tests and media tools.

## License

The original code, music, film and postcards are available under the [MIT license](LICENSE). [Three.js](THIRD_PARTY_NOTICES.txt) has its own MIT notice. Both notices are included in the offline game.
