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

For Arrow Right, Check, Close, Menu, Minus and Plus, Duotone shares the single Stroke path without an underlay. Split Twotone only at meaningful parts or independent strokes. Use 3-unit strokes for heavy open glyphs. Bulk Star uses one muted silhouette. Minus uses one primary stroke in every family. Use a curved highlight on Bulk Heart and a short inset on Bulk Bookmark. Avoid half-rating or folded silhouettes. Preserve the filled Bulk Search lens.

## Small-size optical review

- Give a single continuous mark one primary tone. Never split a straight stroke merely to distinguish styles. Minus shares its 1.5-unit path across Stroke, Twotone and Duotone and its 3-unit path across Solid and Bulk. Match the corresponding Plus arm.
- For Bulk objects, use a 40% body and a full-strength identifying feature such as a roof, folder tab or bell clapper. Compare visible area and weight beside related icons. Avoid giving one entire large face primary emphasis when its peers have muted bodies.
- Make meaning legible from the silhouette. Keep the friendly curves of Home through a smooth roof-to-wall transition, upright walls, a closed base and a shallow smile.
- For slashed icons, keep an iris arc only if it clears the slash. In general, interrupt surrounding contours and remove small internal details if they touch the slash. Aim for at least 1.5 grid units of clear separation at default weight in filled variants. Never simulate gaps with background-colored strokes.
- Compare all five styles side by side at 16, 24 and 32px on both light and dark backgrounds. Check silhouette recognition, gaps, primary contrast and relative weight, especially at 16px. Regenerate the family preview and inspect the rendered components before approval.

## Normal and active states

Keep the silhouette, optical center and detail positions stable when switching styles. Use matching body contours, clip gaps, panel insets and detail paths for Solid and Bulk. A transparent cutout in Solid can become a primary detail on a 40% body in Bulk. Toggle both styles at the same size on light and dark surfaces to check for movement.
