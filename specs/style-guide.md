# heyicons / Core outline

Study 02 anchors the silhouette language. Keep the pitched roof, shallow smile and gently flared bell. Use the restrained detail of Hugeicons and NeatIcons Pro as inspiration. Use the four Study 02 families as variant references.

## Geometry

- Use width and height 24 with viewBox="0 0 24 24". The painted area must stay within [2,22] on both axes at default weight. Keep centerline extrema in [2.75,21.25]. Bézier handles may extend farther.
- Mirror Home, Bell and User about x=12. Center Plus, Clock and Settings at (12,12). Keep arrow shafts horizontal at y=12 and edit/search diagonals at 45 degrees.
- Clock radius is 9.2. Search radius is 7.9 around (10.75,10.75). User head radius is 4.15. Settings has six repeats at 60 degrees around a radius-3 bore.
- For new rectangular shells use rx=ry=4. Use radius 2 for tabs and 1 for small angular transitions. For organic contours use tangent-continuous curves instead of fixed radii. Folder uses a 6-unit bottom corner span. Keep the approved raw paths as the exact templates.
- Leave at least 1 unit of visible space between unrelated strokes. Keep interior marks centered when the object permits. Simplify detail at 16px before adding weight.

## Stroke and color

Use fill="none", stroke="currentColor", stroke-width="1.5", stroke-linecap="round" and stroke-linejoin="round". React uses strokeWidth, strokeLinecap and strokeLinejoin. The round endpoint radius is 0.75. Stroke scales with size. The 1.75 study weight remains an optional override. Heavier overrides can reduce padding.

## Source contract

Use one SVG root with the shared attributes above. Direct children may be path, circle, ellipse, rect, line, polygon or polyline with geometry attributes and approved variant styling. Flatten transforms and remove groups, styles, IDs and metadata. The wrapper supplies all root styling. The generator checks rendered padding at 16x magnification and rejects duplicate component names. Review the gallery at default weight before approving a new master.

## Study 02 references

Home, Bell, Camera and Bag preserve the soft mirrored contours of the original drawings, centered and scaled to clear the safe area at 1.5. Preserve the Home roof and smile, curved bell rim, circular lens and bag handle. Use currentColor at full strength for primary details and 40% for secondary shapes, including Duotone fills. Preserve negative space with transparent cutouts.

For Check, Close, Menu, Minus and Plus, Duotone shares the single Stroke path without an underlay. Split Twotone only at meaningful parts or independent strokes. Use 2.25-unit strokes for Solid and Bulk Check, Close, Plus, Minus, Code, Command, Download and Upload, List, Menu, directional arrows and chevrons. Inset the centerlines to keep the painted bounds aligned with Line. For arrows, keep the shaft on the centerline, mute it in Two Tone and Bulk, and shade inside the head in Duotone Line. Keep the existing 3-unit strokes for other heavy open glyphs. Bulk Star uses one muted silhouette. Minus uses one primary stroke in every family. Use a curved highlight on Bulk Heart and a short inset on Bulk Bookmark. Avoid half-rating or folded silhouettes. Match the Search, Zoom In and Zoom Out lens rings and handles at 2.25 units in Solid and Bulk. Keep the lens interior transparent and mute the ring in Bulk.

## Small-size optical review

- Give a single undivided mark one primary tone. For chevrons, split Two Tone and Bulk exactly at the bend on x=12 for up/down or y=12 for left/right. Use flat caps at the seam and a round join at each outer tip by tracing the arm back to its first curve. Mute the upper arm for left/right and the left arm for up/down to 40%. Keep the other arm full strength. Duotone Line keeps both arms at full strength with a 40% fill inside the bend. Never split a straight stroke merely to distinguish styles. Minus shares its 1.5-unit path across Stroke, Twotone and Duotone and its 2.25-unit path across Solid and Bulk. Match the horizontal Plus arm. Keep the vertical Plus arm at full strength and the horizontal arm at 40% in Two Tone and Bulk.
- For Bulk objects, use a 40% body and a full-strength identifying feature such as a roof, folder tab or bell clapper. Compare visible area and weight beside related icons. Avoid giving one entire large face primary emphasis when its peers have muted bodies.
- Make meaning legible from the silhouette. Keep the friendly curves of Home through a smooth roof-to-wall transition, upright walls, a closed base and a shallow smile.
- Keep off-state slashes at 1.5 units across all five styles, including Solid and Bulk. Match the base geometry and weight to the corresponding on-state icon wherever it clears the slash. Link Off and Bell Off are references. Keep an iris arc only if it clears the slash. In general, interrupt surrounding contours and remove small internal details if they touch the slash. Aim for at least 1.5 grid units of clear separation at default weight in filled variants. Never simulate gaps with background-colored strokes.
- Compare all five styles side by side at 16, 24 and 32px on both light and dark backgrounds. Check silhouette recognition, gaps, primary contrast and relative weight, especially at 16px. Regenerate the family preview and inspect the rendered components before approval.

## Development acceptance criteria

All four directional chevrons are approved for the centered tone split. `info` and `warning` are approved references for circular and triangular shells with interior marks. `lock` and `unlock` are approved references for attached strokes and closed silhouettes. Apply these checks to every new or revised family before recording **Passed**.

1. Preserve the approved Line geometry, safe padding, symmetry or directional balance and visible gaps.
2. Switch all five styles in place at 16, 24 and 32 px on light and dark backgrounds. The painted silhouette, optical center, detail positions and shared mark thickness must stay stable. Check the dot and stem separately for punctuation.
3. Verify the tone roles below and compare Solid cutouts with Bulk details on both surfaces. Keep any proposed exception pending until explicitly approved.
4. Run `npm run check:families` and inspect the generated preview. Record the slug and reviewer decision. Automated checks cover selected geometry and cannot grant visual approval.

## Normal and active states

Keep tone assignments fixed between Two Tone and Bulk in every family. A primary part stays at 100% and a secondary part stays at 40% when the outline becomes a fill. Compare both states in place before approval. For Folder, Folder Open and Folder Plus, keep the upper tab and any plus mark at 100% and the front panel at 40%.

Use Line's default 1.5-unit weight for shared interior marks, including dots, stems and their transparent cutouts. Keep their position, endpoints and rounding consistent across all five styles. If a detail loses clarity at 16px, review it on both backgrounds and document any optical adjustment. The heavier open-glyph rule applies to the main symbol, not to details inside a shell.

When an internal seam reaches the outer edge, end the contrasting stroke flush with the inner edge of the frame in Two Tone. Where the seam becomes a cutout in Solid or Bulk, carry the transparent gap all the way through the outer contour. Use the same gap geometry in both styles and remove any thin bridge. Verify the joins and gaps at 16, 24 and 32 px on light and dark backgrounds before marking the family Passed. Wallet, Mail, Sidebar, Credit Card and Folder are references.

Keep the silhouette, optical center and detail positions stable when switching styles. Use matching body contours, clip gaps, panel insets and detail paths for Solid and Bulk. A transparent cutout in Solid can become a primary detail on a 40% body in Bulk. Toggle both styles at the same size on light and dark surfaces to check for movement.

Apply this review to every family, including the Golden Set and icons that pass automated checks. Compare the painted outer edge of Line, including its half-stroke on each side, with the other four styles. Count that stroke once when constructing a filled silhouette. Preserve symmetry where intended and check directional balance by eye. Switch in place without scaling or fading, including Line to Solid and Duotone Line to Bulk. Record the slug, style pair, size, surface and observed movement or change in emphasis before approving a fix.

For objects with a shell and identifying mark, keep the same part prominent across related icons. Use a 40% outline and full mark in Two Tone, a full outline and mark over 40% fill in Duotone Line, a transparent mark in Solid and the matching full mark on a 40% body in Bulk. For open glyphs, follow the meaningful stroke groups and single-mark exceptions above.

For a slashed state, reuse the original icon contours and identifying details. Keep the slash at 1.5 units when the body can carry the filled style. Use the same slash and cut points across styles. Compare the matching pair on the same grid and preserve clear space around the slash and details.

## Attachment and weight rules

1. Terminate attached strokes at the shell edge. A shackle, handle or connector must touch the shell contour without crossing its stroke or filled interior. Trim the end to the shell contour with no overlap and keep the shell path intact. Lock and Unlock are approved references.
2. Do not raise a filled style to 2.25 when the filled and bulk silhouettes are already easy to distinguish. Keep Line weight for closed silhouettes such as Lock and Unlock and reserve 2.25 for open glyphs.
