# Master checklist

Status: `[ ]` not started · `[~]` built, not fully inspected or tested · `[x]` built and inspected or tested · `[!]` needs improvement

One version only: the interactive browser room. The Unreal attempt was dropped.
The reference photo sets the content and layout. Colour, light and finish now aim for clean interior photography, not for matching the photo.

## 1 Reference and planning
- [x] R01 Camera solved from vanishing points
- [x] R02 Room dimensions, mezzanine height and scale cross-checked
- [x] R03 Every visible object inventoried (REFERENCE_ANALYSIS.md)
- [x] R04 Unseen sides decided from the visible design language
- [x] R05 Reference-angle render compared with the photo

## 2 Architecture
- [x] A01 Double-height volume, wall thickness, corners
- [x] A02 Main wall: warm white marble slabs, soft veins, thin joints aligned with the niche and recess
- [x] A03 Art recess with real returns
- [x] A04 Display niche with hidden strip light
- [x] A05 Window frames: mullions, transoms, handles, gaskets
- [~] A06 Glazing: two panes, room reflections, smudges
- [x] A07 Spandrel bands
- [~] A08 Ceiling with curtain pocket and downlights
- [~] A09 Curtain tracks
- [~] A10 Stepped skirting
- [x] A11 Floor tiles on the measured grid, joints, tile variation
- [x] A12 Blurred planar floor reflection
- [~] A13 Floor grille
- [~] A14 Outlets with sockets
- [~] A15 Right wall raised panels and shadow gaps
- [~] A16 Second left bay beyond the photo
- [~] A17 Walnut wall, double doors, bronze pulls
- [~] A18 Mezzanine slab, floor, door, glass balustrade, rail
- [~] A19 Wall sconces: brass band and crystal rods
- [x] A20 Chandelier: four rings at measured heights, cables, canopy, diffusers

## 3 Furniture
- [x] F01 Back sofa: angled outline, shell swoop, two seat layers
- [x] F02 Left sofa
- [x] F03 Right sofa, boucle
- [!] F04 Sofa piping, plinth, finished backs
- [x] F05 Lounge chair: lobes, arms, body
- [x] F06 Chair stripes that turn from lobe to lobe
- [x] F07 Ball ottoman with rotated cap
- [x] F08 Coffee table frame, rails, mid legs
- [~] F09 Table glass, green edge, fingerprints
- [~] F10 Oak shelf and leather-lined trays
- [~] F11 Side tables with rounded marble tops, tapered legs
- [x] F12 Floor lamp: ribbed amber barrels, opal cup
- [x] F13 Easel with clamp, crossbar, hardware
- [x] F14 Rug outline, thickness, bevelled edge
- [~] F15 Rug fields and rivers traced from the photo

## 4 Textiles
- [~] T01 Back sofa cushions (10)
- [~] T02 Left sofa cushions (10)
- [~] T03 Right sofa cushions (10)
- [!] T04 Chunky knit, linen and boucle weaves readable close up
- [x] T05 Patterned covers: two four-square, tartan, stripes, print, rings, leaf, fern
- [~] T06 Cushion piping, corner wrinkles, backs
- [x] T07 Navy throw draped over arm and hanging
- [x] T08 Gold throw draped over arm
- [x] T09 Curtain pleats, hems, translucency

## 5 Art and objects
- [x] O01 Ribbon painting with stretcher and rear
- [x] O02 Rider print behind glass, frame, backing board
- [x] O03 Ruffled black vessel with bronze pleats
- [~] O04 Monograph and magazine: boards, page block
- [~] O05 Three wave-pattern jars
- [~] O06 Blue candle, patterned board
- [~] O07 Pink cut-glass vase
- [~] O08 Pale blue jar, tealight
- [~] O09 Red pot, saucer, red box, checkered dish
- [~] O10 Ribbed cup and small plant
- [~] O11 Gilt, opal and crystal figures, votive, porcelain bud
- [~] O12 Gilt bonsai, crystal cluster, orb
- [~] O13 Niche: relief plate, plinth, heart figure, glass head, reclining figure, face plate
- [~] O14 Air purifier and cable

## 6 Exterior
- [~] E01 Deck, water channel, coping
- [!] E02 Hedge trees, shrubs, corner planting
- [~] E03 Drive, neighbour's roof, parked car
- [~] E04 Sky and slow foliage movement

## 7 Light and materials
- [~] L01 Sun direction reproduces the photo's floor bars
- [~] L02 Penumbrae widen with distance
- [!] L03 Path-traced bounce light on all static surfaces
- [~] L04 Light volume for movable things
- [x] L05 Contact shading
- [~] L06 Exposure and colour balance against the photo
- [!] L07 No visible bake noise

## 8 Interaction
- [~] I01 Walk, run, crouch, smooth acceleration
- [x] I02 Collision with furniture, walls and glass
- [x] I03 Pick up, turn, bring closer, set down
- [x] I04 Objects stay where they are placed
- [x] I05 Cushion press and recovery
- [x] I06 Cushion pick up and drop on a sofa
- [~] I07 Press sofa upholstery
- [x] I08 Sit, change seat, stand
- [~] I09 Lounge chair: press and sit
- [x] I10 Ball ottoman rolls
- [x] I11 Lamp on/off lights its surroundings
- [x] I12 Chandelier and sconces on/off, wall switch
- [x] I13 Curtains by click and by drag: folds open from the leading edge, the bottom trails and settles
- [~] I14 Glass touch leaves a fading mark
- [~] I15 Artwork touch
- [~] I16 Rug touch
- [x] I17 Return to photographer's balcony

- [x] I18 Throw a held object (F)
- [x] I19 Glass and china shatter into pieces that fall and settle; metal and books fall whole
- [x] I20 Floor lamp and framed print can be lifted (right-click or G), thrown and broken
- [x] I21 Put everything back (R)

## 9 Audio
- [~] S01 Footsteps differ on stone and rug
- [~] S02 Per-material contact sounds
- [~] S03 Curtain slide, seat, switch
- [~] S04 Spatial position, room reverb, garden ambience

- [~] S05 Shatter sound: runs when things break, not yet judged by ear

## Open points
- [!] Final light: furniture and walls changed after the last light was made, so many surfaces use an approximate light. Package `light/room.zip` is ready; the calculation runs on Google Colab after the user signs in
- [!] Thin dark slits along some sofa piping come from that approximate light
- [!] Sunlit edges of tightly gathered curtains show slightly rough shadow lines close up
- [!] Hedge at the far side of the garden looks soft and painted from inside

## 10 Delivery
- [x] D01 Full screen sharpness when standing still, tested in Chrome's and Safari's engines; walking about 45 to 55 frames a second in Low Power Mode
- [x] D02 No console errors
- [~] D03 Opens without a build step
