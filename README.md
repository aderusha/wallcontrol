# DDD Wall Control

**[Open the interactive site](https://derushadigital.com/wallcontrol/)** · [Build guides](https://derushadigital.com/wallcontrol/#guides) · [Parts library](https://derushadigital.com/wallcontrol/#parts) · [Part builder](https://derushadigital.com/wallcontrol/#builder)

This repository hosts the interactive guides and printable kits for [Derusha Digital Designs' modular Wall Control hangers](https://github.com/aderusha/DDD-Printable-Wall-Control-System). The original CAD, STL contributions and model discussions live in that project.

[![Sockets, screwdrivers and measuring tools on a white Wall Control panel with blue and white DDD hangers](assets/workshop-wall.png)](https://derushadigital.com/wallcontrol/)

## Local preview

Open [index.html](index.html) directly in a current browser. The guides, interactive models, ZIP kits, fonts and part builders live in this folder. No install, bundler, database or server code is required. Most individual STL links use GitHub. Kit-specific print copies are hosted here. The theme, saved parts and explicit panel choice stay in browser storage when available.

The default panel is **vertical**. Use **Change** on the overview or switch the panel on any guide with a lock, in the builder or in the panel reference. The choice applies across the site. Older previews used a different browser preference. This version starts with vertical until the user explicitly selects horizontal. The library shortcut for the 3×14 vertical locking spacer opens that size on the matching pattern and restores the previous choice when you leave.

## Publish with GitHub Pages

Push changes to `main` in [aderusha/wallcontrol](https://github.com/aderusha/wallcontrol). The [Pages workflow](.github/workflows/pages.yml) checks the browser code, geometry and print kits, then tests the staged site in Chrome under `/wallcontrol/`. Pull requests run the checks. A successful push or manual run on `main` deploys the verified artifact to [derushadigital.com/wallcontrol/](https://derushadigital.com/wallcontrol/). Check [workflow runs](https://github.com/aderusha/wallcontrol/actions/workflows/pages.yml) for results.

Pages uses the GitHub Actions publishing source and inherits the account's custom domain. Keep all asset paths relative and the repository name `wallcontrol`. Only the public files go into the Pages artifact. The tools, this README, and repository configuration stay out of the deployment.

The site uses a pinned snapshot of the models. Pushing to the CAD repository alone does not refresh the library. Regenerate and check the affected assets as described below before committing a new catalog revision.

## Where to start

* [Overview](https://derushadigital.com/wallcontrol/#home) shows the twin hook hanger on a panel. **Build this hanger** opens its print list. The four-piece screwdriver rack is a simpler first print for either panel pattern.
* The [build guides](https://derushadigital.com/wallcontrol/#guides) cover **25 builds**. Search by tool, brand or part name, or choose the starter builds, hand tools, drivers and keys, power tools or storage category. Every kit contains the distinct STLs, quantities, assembly steps and project license. The belt clip, twin hook, shelf, calipers, hammer hook, DCF923 and [3×2 Gridfinity shelf](https://derushadigital.com/wallcontrol/#build/gridfinity-3x2) use panel-specific locks, giving **32 ZIPs**. Each guide with a pair of sidepieces offers an optional Center outside the single-bay print list. Switching panels changes the preview, parts and download together.
* [Parts library](https://derushadigital.com/wallcontrol/#parts) searches the published [597-file snapshot](https://github.com/aderusha/DDD-Printable-Wall-Control-System/tree/351ddd81c775c3c5b52d8f04e9e859d7914daa77). Find the 41 [new and updated tool holders](https://derushadigital.com/wallcontrol/#parts/new) with their connector counts and matching tools where verified. Drag a card to rotate it. Select its name or click the model for print dimensions, companion parts where known, and a link to GitHub. Filter by type, series and nominal size. Bookmark parts for later. The 11 repaired STLs match their kit copies. Open the inspector to read about each repair or download its archived export. Another 55 STLs were translated to the origin in the model repository. Find further [community models tagged dddwallcontrol](https://www.printables.com/search/models?q=tag%3Adddwallcontrol).
* [Spacer builder](https://derushadigital.com/wallcontrol/#builder) generates a tabbed blank or a threaded spacer. The unthreaded part is identical on both panel patterns. Horizontal locks start at two rows. The matching stock lock pin is included locally. Ordinary flat sidepieces are linked by height.
* [How it works](https://derushadigital.com/wallcontrol/#reference) covers printing, assembly, panel identification and dimensions. [Engineering notes](SYSTEM.md) record the SketchUp measurements, thread equation, deviations and fit tests.

For a local HTTP preview, run `python -B -m http.server 8000 --bind 127.0.0.1` from this directory and open [localhost](http://127.0.0.1:8000/). Stop it with Ctrl+C.

The [PrusaSlicer 3 plugin preview](https://github.com/aderusha/wallcontrol-prusaslicer) brings all six generators into the slicer, including complete kits, per-part filament choices and wall tab reinforcement.

* [Sidepieces](https://derushadigital.com/wallcontrol/#builder/side) come in flat, L, angle and square profiles. Download Left, Center and Right separately with the same settings. The [two-bay example](https://derushadigital.com/wallcontrol/#reference/rows) uses one shared Center and includes all five STL downloads.
* **Wall tab thickness** adjusts the part that enters the panel from 1.5 to 2.5 mm in steps of 0.1 mm. The choice carries across builders and the two-bay example until reload. Matching flat and L sidepieces use stock STLs at 2.2 mm when available. The builder gives these files the same sidepiece names used for custom sizes. The original catalog names and URLs stay intact. Other sizes generate in the browser. The library and standard guide ZIPs supply the published files. Custom storage kits use the selected thickness.
* [U-hooks](https://derushadigital.com/wallcontrol/#builder/hook) use the opening diameter and total cutout depth. [Screwdriver racks](https://derushadigital.com/wallcontrol/#builder/drivers) use a shaft diameter range, driver count and clear space around each hole. The 45° top chamfer defaults to 1.5 mm. Set it to 0 for straight holes. Both calculate a grid size and link to matching sidepieces and rear centerpieces.
* [Gridfinity shelf](https://derushadigital.com/wallcontrol/#builder/gridfinity) starts with three cells across and two deep. Set the bin grid and choose **Magnet pockets** and **Countersunk screw holes** independently. Both start on. Turn off both for a solid floor. Sidepiece height ranges from two to eight rows and defaults to two. The plain or locking rear centerpiece matches the sidepiece height. Use **Fit existing sidepieces** to set a larger reach or span.
* [Honeycomb Storage Wall](https://derushadigital.com/wallcontrol/#builder/honeycomb) fits complete Honeycomb Storage Wall sockets into a tile. Set the height in rows of Wall Control slots and the span in intervals between hooks. The preview shows the socket count.
* Both storage builders offer an interactive part, assembled and exploded view. Download individual STLs or a kit ZIP with a print list and assembly steps. The ZIP uses the local license and, for a locking shelf, the stock pin. Open the hosted site or a local HTTP preview to bundle these files. Individual STLs also work from a file URL.
* Selected tools have Amazon affiliate links in their part descriptions and relevant guides. See the [model matching notes](tools/product-coverage.md) and [print copy details](SYSTEM.md#printable-copies-and-verification).

## Print with EasyPrint

Choose **Part to slice** in any builder and click **Print with EasyPrint**. The builder sends one STL to Prusa and opens EasyPrint in a new tab. Sign in to Prusa if prompted. The original tab keeps your settings. For multiple parts, repeat for each STL or use the kit ZIP in your desktop slicer.

The [EasyPrint import](https://slicer.printables.com/developers/import) uses the same print orientation and bytes as the STL download. `easyprint.js` prepares stock parts in the browser because their hosts may serve them with a generic content type. Only the EasyPrint button sends a model to Prusa. Keep the `printables:app` tag in `index.html` for [daily verification](https://www.printables.com/article/introducing-apps-a-new-home-for-3d-printing-tools-0dByyy5).

## Using the 3D views

Drag or use arrow keys to rotate. Pinch, use the zoom buttons, press + or −, or scroll over a focused canvas to zoom. Shift-drag or drag with two fingers to pan. Home resets the view. On the full models, double-click also resets. Hover or focus a print-list entry to highlight those parts in the guide. Use **Exploded** and **Assembled** to animate the joint sequence, or switch instantly if the device requests reduced motion.

All views use perspective. Each model has a fixed orbit pivot. The camera uses the model's initial angle and, for animated views, both end positions to establish a single framing. Rotating or moving parts never adjusts magnification. If a long part goes outside the view, zoom out. The animation shows how the pieces relate and does not simulate material deformation or installation forces.

Use a browser with WebGL 2 and DecompressionStream for the full experience. The custom generators load a local WebAssembly module when selected. If WebGL is unavailable, use the rendered illustrations or check the downloaded STL in a slicer.

## Maintain the site

`systems.js` defines the integration examples. The [tool map](products.js) indexes SiteStripe links by exact STL filename. The links only appear on matching parts and guides. Keep the nearby affiliate disclosure and use a fresh SiteStripe short link copied from the selected product’s bare URL.

`parts-builder.js` generates the sidepieces, U-hooks and driver racks. `storage-builder.js` generates the storage parts and assembles them with their matching sidepieces and rear centerpieces. `storage-ui.js` handles the storage controls and writes the kit ZIPs. `builder-ui.js` controls the browser workflow. `catches.js` holds the outlines from four SketchUp flat exports. Run `python -B tools/extract-catches.py` against the adjacent model checkout to regenerate them. The Wera 3/8 Zyklop has a display-only orientation adjustment in `tools/render-catalog.py`. Use `--only 184` for that part or `--only 173 176` to rebuild more than one preview.

For the offline solid kernel, run `node tools/bundle-manifold.mjs <path-to-node_modules/manifold-3d>` with manifold-3d 4.0.0. The script embeds its WASM and copies the license. The browser loads the resulting file on demand for sidepieces, U-hooks, driver racks, storage kits and the two-bay example. The spacer builder still uses the measured helical thread mesh.

`index.html`, `style.css` and `app.js` provide navigation and the UI. `library.js` and `style.css` handle search and part inspection. `builds.js` is shared between the browser and the packager. Classic scripts allow local previews from file URLs. The generated data files are `catalog.js`, `thread.js`, `assets/guide-models.js` and the numeric packets in `assets/guides/` and `assets/parts/`.

`viewer.js` defines the perspective camera and spacer transforms. `assembly.js` draws rigid parts with WebGL 2, including the guides, builder and individual models. Cards share a WebGL context and load as they approach the viewport. Guide parts load on demand and share losslessly compressed geometry. The library meshes use compressed 16-bit display coordinates, with print dimensions calculated before quantization. This has no effect on the original STL files.

Run these commands from the website folder. For the same checks as CI, use Node.js 24, Python 3.12 and Google Chrome. Install the Python test dependencies in a virtual environment with `python -m pip install -r tools/requirements-checks.txt`. The checks use the bundled print kits and do not require the model checkout. The asset generation scripts default to the neighboring `../GitHub/DDD-Printable-Wall-Control-System` checkout.

| Task | Command | Dependencies |
| --- | --- | --- |
| Sweep all 1,800 sidepiece combinations | `node tools/check-parts.mjs --all` | Node.js 24 |
| Check geometry, STL encoding and guide assets | `node tools/check.mjs` | Current Node.js, tested on 24 |
| Check ZIP contents, closed meshes and assembled fit | `python -B tools/check-fits.py` | Python 3, NumPy, Pillow, manifold3d 4.0 and Node.js |
| Exercise the local site in Chrome | `python -B tools/check-site.py` | Python 3, Playwright and Chrome |
| Check the live site against this checkout | `python -B tools/check-site.py --url https://derushadigital.com/wallcontrol/` | Same as local Chrome checks |
| Rebuild the STL index, 32 kits, print copies and stock pin | `python -B tools/package-builds.py` | Same as fit checks, plus read access to GitHub |
| Re-extract the matching thread | `python -B tools/extract-thread.py` | Python 3 and NumPy |
| Rebuild animated assemblies | `python -B tools/guide-data.py` | Same as fit checks |
| Rebuild all 3D library packets | `python -B tools/render-catalog.py --meshes` | Same as animated assemblies, plus GitHub access |
| Rebuild library packets and fallback images | `python -B tools/render-catalog.py` | Same as library packets, plus Mitsuba 3.10 |
| Render one guide | `python -B tools/render.py --only driver` | Same as fit checks, plus Mitsuba 3.10 |
| Render the introduction and all guides | `python -B tools/render.py` | Same rendering tools, CUDA by default. Use `--variant llvm_ad_rgb` for an LLVM setup |

To refresh the index, set the `DDD_REVISION` environment variable to the full published commit ID before running the packager. It verifies each source STL against that commit, accounting for Windows line endings, then copies the already repaired files listed in `kitRepairs` directly from the published revision. A missing or different local file triggers a fetch of the exact published blob. See [guide fit notes](SYSTEM.md#guide-specific-fit-notes). Local-only models are excluded. To use another checkout, pass its path as the first argument to the packager, extractor, guide exporter or catalog renderer, or use `--repo` for `render.py`. **Rebuild library packets and images together whenever part order, shape or dimensions change.** A translation alone leaves the centered preview unchanged. The packager preserves preview numbers for surviving paths where possible. It reuses gaps before appending new paths. Check the diff in `catalog.js` for reassigned numbers and rebuild those previews along with any revised STLs. Reserve `--resume` for an interrupted render of that same catalog. Run the checks again after rebuilding.

For a new guide, add a descriptive entry in `builds.js`. Reference exact repository paths without the .stl extension. Each part entry specifies a path, print quantity and role. A lock entry specifies vertical locking height, pin count and optionally a different horizontal height. Supply horizontal sides when required. The renderer reads the guide list automatically. Use the standard rack layout or add the required placements in `tools/render.py`. Rebuild the kits first, then regenerate the guide manifest and all its mesh packets together. Re-render the affected guide IDs with `--only`. The filenames use the guide ID, optional `-h`, then optional `-parts`. Check real socket counts and mounting orientation on each part. Filenames alone can be ambiguous.

## Geometry and verification

`spacer.js` builds one closed surface in millimeters, from the plate, repeated thread surface, tab bands and beveled tabs. The mesh has no overlapping boxes. `viewer.js` draws the same vertices using WebGL 2 with a face diagram fallback. The STL writer computes outward unit normals and little-endian binary facets. Generation and STL export run locally in the browser.

`tools/check.mjs` sweeps 689 valid input combinations, including identical plain shapes on both panel patterns. It checks nonzero triangle areas and signed volumes across the sweep. Seven representative STLs get additional checks for shared edges, winding, hole count and bounds. Reference volumes come from the published spacer meshes. The published 3×14 vertical locking spacer matches the [generator preset](https://derushadigital.com/wallcontrol/#builder/3x14) and measures 361 × 76 × 6.15 mm. The checks also decode all library packets, compare 3D assembly quantities with each print list and verify fixed framing through a full turn.

`tools/check-parts.mjs` checks the generated storage kits for opening counts, back clearance and tab engagement. `tools/check-fits.py` opens the actual ZIPs and tests mesh connections, overlaps and connector mates in mounted coordinates. These digital checks still need printer and panel testing. See [fit checks](SYSTEM.md#fit-checks-before-a-batch) before printing a large set.

## Credits

The custom part builder includes [Manifold](https://github.com/elalish/manifold), distributed under the [Apache License 2.0](assets/manifold.LICENSE.txt).

The original models, belt clip photo and DCF923 photo are from [Allen Derusha and contributors](https://github.com/aderusha/DDD-Printable-Wall-Control-System), distributed with the [MIT license](LICENSE). Allen supplied the [homepage workshop photo](assets/workshop-wall.png) separately. The site illustrations are renders of the models. Inter and Manrope are locally hosted Latin variable fonts from Fontsource 5.3.2 under their respective [Inter](assets/inter-OFL.txt) and [Manrope](assets/manrope-OFL.txt) SIL Open Font Licenses.
