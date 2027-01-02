# DDD Wall Control fit guide

Derusha Digital Designs • Measurements in millimeters

## How a hanger fits together

Start with the object and choose a **centerpiece**. Its second number is the span in 1-inch slot intervals. A 2×4 screwdriver rack spans four intervals, so the hooks go into slot columns 1 and 5. A matching upright back spacer has that same width. The rack's first number (2) runs **out** along the bracket arms when mounted horizontally.

Choose a **left** and **right sidepiece**. Their first number is the height along the wall. Their second is the reach of the arm beyond the base. Use 2×2 L sidepieces for that rack and a 2×4 rear centerpiece. Fit the ten-driver rack with its print-bed face underneath, the high row toward the panel and the low row toward you. Its tab centerline stays aligned with the sockets in the arms. For parts mounted upright with no projecting arm, use flat sidepieces such as 2×0. A center sidepiece joins adjacent bays. A retainer lets a sidepiece work alone. Quickhooks are a separate hook-and-retainer family.

Match each tab with a rectangular socket. If both sides have sockets, bridge them with one loose connector per pair. Press the assembly together squarely. Insert both catches into the long steel slots, then lower the assembly to seat them. The optional threaded pin goes through a locking spacer into a **round** hole and stops lift-off. Use a ¼-inch square drive. Back it out before lifting the hanger off.

## What to measure on the panel

The slots stay vertical on both patterns. On a **vertical** panel, the round holes line up with the middle of a slot. On a **horizontal** panel, they line up with its ends. Compare the holes with the slot beside them, especially on a partial panel. This changes the locking spacer and any locking retainer. Plain spacers and ordinary Left, Center and Right sidepieces work with either.

The local Wall Control Panel Model STL represents a 406.4 × 812.8 × 1.5875 sheet, 2.2 × 25.4 slots on 25.4 horizontal and 50.8 vertical centers, and Ø6.35 holes on a 25.4 grid. These are CAD values. Coating and real panel tolerances can affect fit.

## Standard tabbed spacer

Let H be the first number (height in rows) and W the second (width in slot intervals). View the STL in **print orientation**. X starts at the leftmost tab tip, Y starts at the low edge, Z starts on the bed. The exposed face prints down. Rotate the finished spacer so the wide, uninterrupted back surface around the holes faces the wall and the tabs align with the sockets.

| Feature | Value |
| --- | --- |
| Grid pitch P | 25.4 |
| Body width between sidepieces | P × W − 2.4 |
| Outside width including both tabs | P × W + 5.4 |
| Body height | P × H − 0.2 |
| Plate thickness | 6.15 |
| Tabs on each end | H, centered at Y = 12.6 + P × row, starting at zero |
| Integral tab | 3.9 projection × 9.8 along Y × 3.8 along Z, flush to bed |
| Lead-in | Last 0.5 beveled on four sides to an 8.8 × 2.8 end |
| First thread axis from left tab tip | X = 15.3 (11.4 from the body edge), then every P |
| Vertical locking pattern | H rows, Y = 12.6 + P × row |
| Horizontal locking pattern | H − 1 rows, Y = 25.3 + P × row. Requires H ≥ 2 |
| Plain | No holes. Same geometry for both panel patterns |

A 2×3 spacer has a 73.8 × 50.6 body, an 81.6 × 50.6 footprint and four tabs. The vertical version has six threaded openings and the horizontal version has three. One pin can lock a hanger. The number of holes gives placement choices.

The 0.1 offset from the nominal X midpoint is present in the original mesh. The generator repeats the measured internal thread from the 1×1 vertical locking STL, including its starts and runout. The **8mm Lock Pin** filename refers to a part with a custom thread. Selecting an M8 preset gives the wrong diameter. The original pin spans Ø16 × 9.65, with a square recess about 6.5 across and a projecting tip. Use the matching STL.

## Lock thread geometry

The lock uses a **single-start, right-hand, flat-crested thread**. One complete turn advances 2.5 mm. The outside radius measures 8 mm. Use this measured profile for matching DDD parts. An ordinary metric screw preset would change the fit.

| Dimension | Pin (external) | Spacer (internal) |
| --- | ---: | ---: |
| Pitch and lead | 2.5 | 2.5 |
| Major diameter | 16.0 | 16.4 |
| Minor diameter | 13.5 | 13.8375 |
| Radial depth | 1.25 | 1.28125 |
| Flat at largest radius, axial length | 0.47619 | 0.47619 |
| Flat at smallest radius, axial length | 0.53571 | 0.53571 |
| Axial run of each straight flank | 0.74405 | 0.74405 |
| Approx. included flank angle in axial section | 61.53° | 60.29° |

The internal profile matches a 1.025 scale in X and Y only. In phase, the nominal radial gaps are 0.20 at the major diameter and 0.16875 at the minor diameter. Printer compensation can change those clearances.

To reproduce the main helix, measure angle t in turns counterclockwise from +X in the STL's XY plane. Let d be the absolute distance along Z to the nearest member of the sequence 2.5 × (t + integer) + phase. The external radius is clamp(8 − 1.68 × (d − 0.238095), 6.75, 8). Multiply by 1.025 for the bore. The pin has phase 0 and the sampled female thread has phase 0.625 mm, equivalent to rotating the pin a quarter turn clockwise viewed from +Z. Phase matters when comparing CAD models. The user can start the pin by hand.

The uninterrupted turns in `Accessories/Locking Screw thread model.stl` and `Accessories/8mm Lock Pin.stl` cross +X at Z = 2.26190 and 2.73810 at radius 8, then 3.48214 and 4.01786 at radius 6.75. The next set is 2.5 higher. At +Y the pattern advances 0.625. A radial check of the 1×1 bore against this equation gives less than 0.01 mm vertex error above Z = 0.401. Near the bed the original has a non-ideal start. The pin also has localized end relief. The builder uses the original female surface checked against the formula to preserve these entry details. The dimensions come from the geometry. The original CAD tool settings are unknown.

## Mating parts

* The sampled flat and L sidepieces have 4 deep × 10 long × 4 wide sockets spaced 25.4 apart. The 8.7-deep wall base leaves 2.35 on each side of the socket. The wall catch blade measures 2.2 across. Odd-height flats can have a lower catch extending 3.1 below the body. Use socket centers to determine the nominal height.
* The separate **4x10x8mm Pin** measures 3.9 × 9.9 × 7.9 overall. Half inserts into each socket. When the centerpiece needs a bed orientation that would leave its tabs suspended, recess both ends and print the pins separately to avoid supports. The 2×3 clip-on and flush blanks take four loose pins. The regular blank and locking spacer have integral tabs. The flush blank measures 8.7 thick, the sampled clip-on 8.6.
* The 2×2 flat-ended L sidepiece starts its forward sockets about 21.55 from the panel and repeats at 25.4. A horizontally mounted two-row centerpiece fits these two sockets. One row of tabs on the rear centerpiece and one on the arm are separate attachment points.

## Generating custom parts

The [sidepiece builder](index.html#builder/side) uses a drawing with the wall at X = 10 mm, Y up, and the socket face on the print bed. The upright is H × 25.4 − 0.2 mm high. Measure from the bottom of the upright, excluding the catch tip. The four blade sections are taken from the flat 1×0 through 4×0 SketchUp exports. The single-row and bottom odd-height stations have a 0.1 mm difference at the root. The top catch is followed by one lower catch every 50.8 mm. The other hand mirrors the XY outline, keeping the catches on the bed.

**Wall tab thickness** is the extrusion of each wall catch from the bed at Z = 0. The standard is 2.2 mm. The generators offer 1.5–2.5 mm in 0.1 mm steps. The control leaves the hook outline, upright, arm sockets, slot pitch and centerpiece tabs unchanged. For a tight painted slot, try a single sidepiece one step thinner before printing a row. Check the actual printed thickness with calipers. Slicer layer heights can round a nominal thickness to the nearest available layer.

For a [connected row](index.html#reference/rows), keep the two outer ends and put one **Center** between each adjacent pair of bays. For standard generated sides, add the spans and one extra interval per joint. Two 2×4 backs have their outer hooks nine intervals apart (228.6 mm). The example uses two 2×4 racks, two plain backs and three 2×2 L brackets. The Center has four sockets per face. The original L-bracket Midmount variants are a special case with a 13.7 mm Center. The six strap-mount pairs have no matching Center in this catalog.

| Feature | Dimensions in mm |
| --- | --- |
| Wall sockets | Center X = 14.35, Y = 12.6 + 25.4 × row, starting at row 0 |
| Arm sockets | Center X = 29.05 + 25.4 × station, Y = 4.35 from the bearing edge |
| Arm tip | X = 16.35 + 25.4 × reach |
| End sidepiece | 6.35 thick arm, 13.7 thick upright |
| Center sidepiece | 27.6 between socket faces, one extra panel interval between bays |

Flat uprights, the L corner radius, two-row angle openings and arm socket positions follow the original parts. Taller angle webs, square panels and custom combinations use a regular layout with clearance for the diagonal, so secondary openings may differ from hand-drawn versions. The square profile uses full-unit reaches. Inverting an L or angle moves the arm to the bottom and keeps the wall catches upright.

The [U-hook](index.html#builder/hook) uses a 6.15 mm plate. Depth runs from the front edge to the farthest point of the semicircular cutout at its narrowest section. The diameter is also the throat width. The default 30 × 35 mm opening fits a 2×2 plate. Auto sizing leaves at least 5 mm on each side and 6.15 mm at the back. Plain hooks have a 2 mm top round-over. The front-stop variant has straight walls and 3.2 mm raised stops.

The [screwdriver rack](index.html#builder/drivers) uses a flat plate and through holes. Diameters vary linearly from largest at the back to smallest at the front. A single hole uses the larger size. The keepout is the radial distance from the straight shaft hole, including the chamfer. Each hole has a 45° chamfer on top by default, 1.5 mm deep and 1.5 mm wide. Adjust it from 0 to 6 mm in 0.1 mm steps, keeping it smaller than the keepout. Set it to 0 to turn it off. A chamfer of C increases the top diameter by 2 × C while preserving the hole centers, shaft diameters and flat underside. For a shaft hole of 8 mm and handle diameter of 28 mm, enter at least (28 − 8) / 2 = 10 mm and add any desired clearance. Rows have rectangular cells sized for this space. Auto tries one through eight balanced rows and favors compact footprints. Reach and span overrides let a plate fit an existing pair of sidepieces. Confirm the largest handles clear the wall and each other before committing to a print.

### Storage parts

The [Gridfinity shelf](index.html#builder/gridfinity) counts cells **wide × deep** in the controls. The files follow the original naming order. For example, three cells across and two deep produce `4x6 Gridfinity Frame 2x3.stl`. Each cell measures 42 mm on center. Auto selects the smallest Wall Control span and reach that fit. A larger frame centers the same grid between the arms. Choose a sidepiece height of two to eight rows. The rear centerpiece and both flat-ended angle sidepieces use that height. The frame stays in the top arm sockets. On the default 3×2 shelf, switching from two rows to four changes the sidepieces from 2×4 to 4×4 and the rear centerpiece from 2×6 to 4×6. The same 4×6 bin frame fits both. For a locking rear centerpiece, use the two outer holes in the lowest row.

* The 10.8 mm frame has a 6.05 mm floor. The rounded opening measures 36.3 mm across at the floor, 37.7 mm at Z = 6.85 to 8.65, and 41.5 mm at the top.
* Each cell has four mounting positions on a 26 mm square. **Magnet pockets** cut 6.5 mm recesses 2.4 mm deep from the top. **Countersunk screw holes** cut 3.5 mm through holes with 8.5 mm countersinks underneath. Both are on by default. Choose either one alone, or turn both off for a solid floor. The STL filename and kit print list reflect the selection.
* Six cells across fit the stock ten-interval span with only 0.05 mm at the outer edge of the top taper. Choose a span of eleven for a wider rim. At fourteen intervals the generated part uses standard 3.9 mm end tabs for 361 mm overall. The eight-cell-wide original measures 360 mm with 3.4 mm tabs.

The [Honeycomb Storage Wall](index.html#builder/honeycomb) counts **height × span** on Wall Control. A 4×4 tile has 14 sockets, a 6×6 has 39 and a 6×8 has 50. The 8 mm tile fits between matching flat sidepieces. Its print-bed face goes against the panel. Socket centers repeat every 23.6 mm up a column. Alternate columns shift by 11.8 mm. Each hexagon measures 22 mm across flats at the back through Z = 2, 20 mm from Z = 2.9 to 7.5, and 20.8 mm at the front. The generator leaves complete sockets around the perimeter.

The one-cell Gridfinity frame and 4×4 Honeycomb tile were checked against their SketchUp components. The generated 3×2 frame and the three catalog tile sizes each differed from their stock STL by less than 0.06% of its volume, counting differences in either direction. The storage kit checks verify socket counts and fit using the same geometry as the animated assemblies.

### Generator checks

The browser uses the same triangle coordinates for preview and binary STL output. The preview applies a rigid rotation to show the part in use. The generator checks include edge pairing, tab engagement, interference and hole spacing. The full sidepiece sweep covers 1,800 standard configurations. Extra checks read the exported Z range for all eleven wall tab sizes across the three hands and four profiles. The connected row is tested for interference and tab engagement at 1.5, 2.2 and 2.5 mm. The first comparison against five original STL exports used the 1×0 left flat, 7×0 center flat, 2×2 flat-ended L and angle left brackets and the 2×2 30 mm U-hook. After aligning their bounding boxes, the volume in one mesh but not the other was under 0.005% of the reference volume in each case. This comparison applies only to those five examples.

Eleven sample generator outputs and all the parts from three custom Gridfinity kits and two custom Honeycomb kits sliced in PrusaSlicer 2.9.7 at 0.2 mm layer height with four Classic perimeters and supports off. Physical fit, sag and load capacity still need testing, especially on long arms and wide shelves.

## Guide-specific fit notes

These recipes use the sockets in the printable files. Check the actual model when an older description or a size in the filename disagrees with it.

| Build | Assembly choice |
| --- | --- |
| [150 mm calipers](index.html#build/calipers) | The cradle has a single socket per end. Print two rectangular connectors, despite the older tool-hook guide listing four. The vertical version uses 2×1 flat L brackets and a 2×3 lock. On horizontal panels the 3×2 angle brackets and 3×3 lock put the bottom hole below the cradle within reach of a square drive. Use the arm sockets closest to the wall. |
| [Halder SECURAL](index.html#build/mallet) | The `3x1 Halder Secural.stl` saddle measures 81.6 across its tab tips and has two tabs per end. Use two-unit arms with a 2×3 back. |
| [Knipex pliers wrenches](index.html#build/knipex) | The `1x3` block has two sockets on each end. Fit four loose pins and two 2×0 flats. |
| [Large pliers organizer](index.html#build/pliers) | Fit a 4×4 rack to the lower arms of inverted 2×4 angle brackets. The tall wall faces the panel. The uprights take a 2×4 back. |
| [Milwaukee M12 ratchet](index.html#build/ratchet) | Rotate the printed cradle 180° around its Y axis. The channel opens forward and the cheeks hang below the arms. |
| [Wera T-handles](index.html#build/tkeys) | Fit the two rows of rack tabs in the outer sockets of the three-unit arms. Leave one interval clear at the back for handle clearance. |
| [Lift-out caddy](index.html#build/bench) | Only the shallow locating tray attaches to the arms. The eight-pocket block rests inside the tray. |
| [Belt clip rail](index.html#build/clips) | The horizontal kit needs a second row in its lock. It uses 4×0 flats in place of the vertical kit's 3×0 flats. Both kits use four loose connectors. |
| [Gridfinity locking shelf](index.html#build/gridfinity-3x2) | The 4×6 frame is four Wall Control units deep and spans six intervals. Its 2×3 suffix means two rows of three cells. Use 2×4 angle brackets and the 2×6 locking spacer for the selected panel. Seat two pins below the frame. |
| [Quickhook](index.html#build/quickhook) | This two-piece assembly uses the standard press-fit retainer with the medium 2-inch hook. It occupies a single slot. |

The caliper, Knipex, Irwin, large pliers and M12 ratchet models have a full nominal width or an extra lip. Their guide assemblies allow another 0.1 mm per side to clear it. The display uses rigid parts in the supplied scale. It does not stretch the back spacer or change its tabs.

The homepage uses a cropped panel. In the 2×1 hook bracket the gap for the steel is 1.4 mm. The 1.5875 mm reference sheet would intersect the modeled hook, so the illustration uses the 1.4 mm opening. It centers the two blades on the slots and takes up the 0.1 mm thread offset by shifting the spacer right. The tapered tips enter the round holes with the heads 0.2 mm proud, following the helix. These are display positions. Check actual seating and stop when the tips engage.

### Printable copies and verification

The 11 print copies below are also the [published STLs](https://github.com/aderusha/DDD-Printable-Wall-Control-System/commit/44a1581dada2be1e28ea97058f10e8ddd4829adb). The library inspector links to the archived pre-repair exports. The kit buttons, print lists and ZIPs use the same printable files. The SketchUp sources are unchanged.

A [second update](https://github.com/aderusha/DDD-Printable-Wall-Control-System/commit/187707a1135e618aefd171b5df4d11d349511ceb) moved another 55 distant exports to the origin with translation alone. The [replacement 3×14 vertical locking STL](https://github.com/aderusha/DDD-Printable-Wall-Control-System/commit/351ddd81c775c3c5b52d8f04e9e859d7914daa77) comes from the [3×14 builder preset](index.html#builder/3x14). It measures 361 × 76 × 6.15 mm and has six tabs and 42 threaded holes. The exported mesh forms one closed solid.

The seven displaced exports produced no layers in the original PrusaSlicer CLI check. The X values below are the leftmost coordinates in the source STL, in millimeters. Each print copy moves the minimum corner to the origin without rotating or scaling the part. It retriangulates collinear faces at 0.00001 mm tolerance.

| Part | What changed in the print copy |
| --- | --- |
| 1×3 Knipex 86 05 three-wrench block | Moved from X = 3471 mm. |
| 1×5 rack for twelve 3.5 mm needle files | Moved from X = 5771.1 mm. |
| 2×3 rack for five 6 mm box wrenches | Moved from X = 4996.1 mm and removed one zero-area triangle. |
| 2×4 Sharpie Magnum triple holder | Moved from X = 5996.1 mm. |
| 2×5 Wera Kraftform Plus 160i/6 | Moved from X = 2601.7 mm. The labeled 2×7 is a separate part. |
| 2×6 Wera Hex-Plus metric T-handle rack | Moved from X = 4680.125 mm. |
| 4×4 large pliers rack | Moved from X = 3692.1 mm and removed five zero-area triangles. |
| 3×2 angle bracket, flat left | Reversed inward triangle order and recalculated normals, keeping every vertex in place. |
| 3×3 angle bracket, flat left | Same mirrored-face correction, with every vertex in place. |
| 2×2 Milwaukee M12 single battery pocket | Rebuilt 15 edges shared by four faces each. Used a 0.002 mm simplification tolerance. |
| 2×5 Irwin crimper and stripper rack | Rebuilt 118 edges shared by four faces and one shared by eight. Removed six zero-area triangles. Used a 0.001 mm tolerance. |

Each edge now has exactly two triangles meeting in opposite directions. The largest measured difference in any overall dimension across these 11 STLs was under 0.00001 mm. The Wera 3/8 Zyklop uses a separate preview rotation and retains the original print orientation in the STL.

The mesh conversion checks that simplification changes the bounding box by at most 0.0001 mm and the volume by less than 0.01 mm³. All 70 distinct guide kit STLs passed the PrusaSlicer 2.9.7 manifold check and produced G-code at 0.2 mm layer height, four Classic perimeters and supports off. The top layers agreed with the part heights within one layer.

The fit test checks 32 assembled kits using the full STL geometry. It tests for a connected set of parts with less than 0.15 mm between neighbors, two mates per loose connector and under 0.05 mm³ intersection per pair to accommodate export rounding. The largest observed overlap was under 0.039 mm³. This test cannot establish load capacity or real-world friction.

## Printing and fit

Keep the supplied orientation and use millimeters at 100%. The sidepiece hook profile should lie in the printer's XY plane. The spacer lies on its broad face with the tabs touching the bed and any thread axes pointing up. Those orientations are intended for support-free printing. Keep supports out of the threads. Use enough walls to fill the catch area and add walls for long spans. A small test pair is more useful than scaling a hanger, which changes the pitch. Press gradually with parallel jaws if needed. Verify hook seating, pin alignment and clearance on the actual panel before loading. There is no load rating here.

## Fit checks before a batch

1. Try a 1×1 vertical locking spacer or a 2×1 horizontal locking spacer and one stock pin. Check the lead-in by hand. The generated and original 1×1 meshes show the same slight overlap at the thread entrance in a rigid-body test. Advancing the pin from −6.15 mm to flush while rotating 360° per 2.5 mm yielded a peak sampled intersection around 0.05 mm³ in the generated part, close to the bed face. At full engagement the sampled intersection was zero. This is geometry only. Friction, plastic deformation and printer variation need a physical test.
2. Check the sliced layers. The generated 1×1 and 2×3 vertical, 2×3 horizontal and 3×5 blank sliced at 0.2 mm with four perimeters and supports off in PrusaSlicer with both Classic and Arachne. The unmodified stock pin produced G-code with both, but Arachne logged a wall-direction error on this setup. Classic completed without that diagnostic.
3. Fit the sidepieces, check the tab shoulders and seat the assembly on the intended panel. Check that the tip enters a hole and releases freely before making more parts.

## Evidence and boundaries

Allen's SketchUp files are canonical. The local [project at c783dd6](https://github.com/aderusha/DDD-Printable-Wall-Control-System/tree/c783dd651f3e09f5321733377a0372fc0f1b4928) includes newer local revisions of Spacers, Sidepieces and Tool hooks. Keep these files separate from community conversions. For cross-checks, see the Centerpieces, Sidepieces, Quickhooks and Tool_hooks guides, Accessories panel and pin STLs, the Vertical_vs_Horizontal_Wall_Control_Patterns drawing, and the spreadsheet in Sources/FreeCAD/Spacers.FCStd.

The measurements above include a read-only inspection of the actual SketchUp files under Sources/SketchUp. Their working scale is 1000×, so multiply the SketchUp API's inch coordinates by 0.0254 to get printable millimeters. Use the transformation of each instance, including enclosing groups. The 1×1 locking spacer's 2,270 SketchUp vertices match its STL within 0.00002 mm after translation. The 2×1 horizontal bore has the same section displaced 12.7. The sampled 1×1 plain, 2×0 Flat Left, 2×1 L Bracket Hook Left and 2×2 L Bracket Flat Left also agree with the working dimensions. For new conversions, verify the pitch before applying any scale factor.

Among 28 ordinary blanks, 42 vertical and 14 horizontal locking spacers, the original 3×14 vertical locking spacer was an exception. In More Locking Spacers.skp the body is 353.2 mm wide with 3.4 mm tabs, giving 360 mm overall. The old STL also had eight non-manifold edges at the last pair of tab roots. The published replacement keeps the same body width and uses the standard 3.9 mm tab projection. The SketchUp source remains unchanged.

The builder allows 1–8 rows to match the stock flat sidepieces and up to 14 vertical or 31 horizontal intervals per the source templates. Larger combinations extend the pattern beyond stock sizes. Check available panel space and print bed dimensions. These measurements describe this family. Other contributed models can differ. Physical print and fit testing is still needed.
