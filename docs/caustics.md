# Live floor caustics

| Baked key | Live key |
| --- | --- |
| ![Baked highlights](caustics-baked.webp) | ![Spectral highlights](caustics-live.webp) |

Both captures use the same 1.50 ct natural diamond trilogy, emerald cut, yellow gold, Jewelry spotlights at 28.3°, and the same camera. Sparkle and depth of field are off. The images came from Chromium WebGL 2 with compact reflection probes.

Run `npm ci` and `npm run dev`, then open the [live](http://127.0.0.1:4181/?caustics=live) and [baked](http://127.0.0.1:4181/?caustics=baked) views. Move the light azimuth a few degrees while watching one streak. The live setting traces its path at the current angle. The bake crossfades between 45° increments. The query switch affects only this browser session's URL.

## How a footprint reaches the floor

The [reverse caustics discussion](https://www.reddit.com/r/GraphicsProgramming/comments/1yj59sr/realtime_noise_free_reverse_caustics_no_baking/) inspired the restricted search. This implementation specializes it to a directional key, a convex faceted stone and a flat floor.

1. The CPU builds convex face polygons and adjacency once per cut. At each change to the light or fit it sends parallel beams through the actual local facet planes at eight wavelengths from 430 to 660 nm. Each band uses the same Cauchy model as the visible stone.
2. For direction `d`, the distance from position `p` to a plane is `(w − dot(n,p)) / dot(n,d)`. That is affine in position. Wherever a different plane wins, the tracer splits the polygon. Each piece shares a direction, Fresnel factors and facet sequence. Total internal reflection keeps the whole surviving beam. A change in projected area scales flux density by the ratio of incidence and transmission cosines.
3. WebGL rasterizes just the projected polygons. With orthographic interpolation each floor sample maps directly back to its exit point, entry point and internal path length. The shader tests both air segments against the fitted metal and applies the catalog’s path-dependent absorption. Overlapping contributions add in linear light.
4. A 1024² buffer feeds a 512² floor texture. Four filtered taps approximate a widening source cone using the receiver’s distance from the center seat. There is no frame history in this pass. Camera-only changes reuse the solution. The viewer’s existing lens sampling is separate.

## Limits and checks

- The baked atlas is the default. Turn on **Lighting → Live caustics** or load the live URL to opt in on devices with floating-point color targets. Switching off frees the live buffers and restores the atlas. The choice is local to this page.
- Up to three visible stones receive individual live key paths. Larger sets use the live center and baked accents. All modes retain the ambient fill and contact mask. The visible gem shader still uses its original three indices.
- This is single-stone transport. It omits paths through a second stone, inter-stone shadowing, and reflected light from metal. The source width and RGB band weights are approximations. The metal mask covers 36 × 36 × 16 mm at 512 × 512 × 64 cells. Thin details can leak or overblock light.
- The tracer limits internal hits to seven for the center and five for accents. Small flux cutoffs bound the work. Weak highlights may disappear at a threshold. The result is deterministic but does not guarantee physical convergence.
- Run `node --test tests/*.test.js` to check white reconstruction, dispersion, Fresnel energy and independent reverse rays through the 18 production cuts. Run `npm run build` to check the viewer bundle.
- In headless Chromium 141 on a shared Xeon Platinum 8573C, the emerald trilogy took 13.3 ms median and 22.6 ms p95 for CPU footprint preparation alone. The measurement timed `LiveCaustics.prepare` at 120 successive 3° azimuth steps after 15 warmups. It excludes GPU work, shadow rendering, reflection probes and the main view. Benchmark full frames on the target GPU before inferring an FPS.
