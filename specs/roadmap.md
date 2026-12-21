# Heyicons roadmap

The maintainer sets priorities. Review this page when selecting a batch and after each release. Move completed items to the release record with a link to the shipped work. Keep individual requests in issues and link the relevant issue in the pull request. Targets can change with demand.

## Shipped

[React 1.0.0](../packages/react/CHANGELOG.md) shipped 80 icon families in 12 categories and five styles, totaling 400 variants. The [GitHub release](https://github.com/heyzain/heyicons/releases/tag/v1.0.0) matches npm commit bbaae52. The repository includes a Next.js gallery, an offline preview, a family checker and Changesets.

## Now

| Priority | Work | Completion criteria |
| --- | --- | --- |
| 1 | Release safeguards | Keep [CI](../.github/workflows/ci.yml) passing for clean installation, family checks, generated file drift, production build and a packed import test. Require passing checks before merging. |
| 2 | Public website | Ship search, category and style filters, copyable imports, SVG downloads, install instructions and a release link. Verify mobile, keyboard use and both themes. Every public example must work with its stated npm version. |

## Next

1. Review everyday UI gaps in batches of 10 to 20. Prioritize a concrete task, check existing synonyms and avoid near-duplicates. Candidates include keyboard shortcuts, form validation, printing and archiving. Aim for 100 families (500 variants), then 120 (600). Release numbers depend on compatibility.
2. Move search synonyms out of the gallery into shared metadata. Generate a versioned catalog with slug, component name, category, tags, styles and first released version. Check it against published exports.
3. Build a Figma Community file from a released catalog. Use one component set per slug and five style variants. Test that an update preserves existing instances and overrides.
4. Create a consumer skill for Claude and Codex. Test icon discovery, accessible usage and imports against the installed version. Keep contributor instructions separate.

## Later

Grow toward 200 families based on requests. Consider a Figma plugin for frequent insertion and an MCP server for live catalog queries if the file and skill prove insufficient. Evaluate additional frameworks against demand and maintenance cost.

Follow the [maintenance guide](../CONTRIBUTING.md) for each change.
