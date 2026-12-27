# Kage Line

Make your ninja reach the mission objectives.

A third-person ninja runner for the browser. Outrun Shaolin monks and a rival clan along the last railway out of Kuroha.

The whole game is one HTML file, `index.html`. It uses raw WebGL2 with no game engine, no libraries and no downloaded assets, so it also works offline.

![The bridge at sunset](screenshots/bridge.jpg)
![The shrine forest](screenshots/shrine.jpg)
![A covered station](screenshots/station.jpg)

## Play

Download `index.html` and open it in a current version of Chrome or Edge. It needs WebGL 2 and hardware acceleration.

| Key | Touch | Action |
|---|---|---|
| Left / Right, A / D | Swipe left / right | Change track |
| Up, W, Space | Swipe up | Leap |
| Down, S | Swipe down | Slide |
| Shift, F | Double tap | Slow time when Focus is full |
| Esc, P | Pause button | Pause |

If it runs slowly, lower **Graphics** on the title screen.

## Build

The source is in `src/`. The build script joins the files into `index.html`:

```
python build.py
```

| File | Contents |
|---|---|
| `01_core.js` | Maths, WebGL helpers |
| `02_textures.js` | Generated materials, signs, sky and clouds |
| `03_shaders.js` | Lighting, water, particles, post effects |
| `04_render.js` | Quality levels and the render pipeline |
| `05_mesh.js` | Mesh builder and distance-field sculpting |
| `06_chars.js` | Characters, skeleton, animation, cloth |
| `07_world.js` | Bridge, city, valley, stations, trains |
| `08_audio.js` | Synthesised music and effects |
| `09_game.js` | Rules, level generator, camera |
| `10_main.js` | Menus, input, main loop |
