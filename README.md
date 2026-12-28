# living-room-chaos

A photoreal, fully interactive 3D living room that runs in the browser. Walk around, throw the pillows, smash the lamp and the vases, then press one key to put it all back.

**Play it:** https://living-room-chaos.pages.dev (laptop or desktop, WebGL 2)

Everything you see and hear is made by code: geometry, textures, artwork, light and sound. No Blender, no downloaded models or images.

## Controls

| Input | Action |
|---|---|
| `W A S D` + mouse | Walk and look |
| `Shift` / `C` | Walk faster / crouch |
| Click or `E` | Touch, press, sit, pick up, switch |
| Drag a curtain | Open or close it |
| `F` | Throw what you are holding |
| Right-click or `G` | Lift the lamp or the framed print |
| `R` | Put everything back |
| `V` | Balcony view |
| `Esc` | Release the mouse |

## Run it

No build step. Python 3 is enough:

```bash
python3 serve.py
```

Then open http://localhost:8461.

## Structure

```
index.html      page, start screen and import map
serve.py        small local server
src/            the room
  main.js         start-up
  layout.js       all room measurements
  architecture.js walls, windows, marble wall, chandelier
  furniture.js    sofas, chair, table, lamps
  decor.js        cushions, throws, objects
  cloth.js        pillow and throw shapes
  curtains.js     curtain cloth and motion
  exterior.js     garden, water, trees
  paint.js        painting and print
  materials.js    procedural textures and shaders
  render.js       reflections, ambient occlusion, anti-aliasing, grading
  bake.js         path-traced light, calculated on the GPU
  physics.js      rigid bodies and breaking
  play.js         controls, interactions, automatic quality
  audio.js        synthesised sound
data/bake.bin   pre-calculated light
tools/          site packaging, trailer recorder and its soundtrack
viewer/         panorama viewer from an early prototype
experiments/    earlier Unreal Engine on Colab attempt, kept for reference
docs/           scene analysis and build checklist
vendor/         three.js, Rapier, three-mesh-bvh (with licences)
```

## How it works

- **Light** is path traced once and stored, then combined with a live sun and soft shadows.
- **Quality** adapts: full sharpness when you stand still, smooth frames while you move.
- **Breaking** cuts each object into jagged pieces ahead of time; Rapier moves them.
- **Trailer** (`tools/film.js`) renders one scripted take frame by frame. The tornado, falling chandelier and shattering table exist only there.

## Known limits

- Keyboard and mouse only; there are no touch controls yet.
- Some surfaces use approximate light because furniture changed after the last bake.

## Built with

[three.js](https://threejs.org), [Rapier](https://rapier.rs), [three-mesh-bvh](https://github.com/gkjohnson/three-mesh-bvh) and Claude.
