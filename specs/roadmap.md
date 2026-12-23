# Heyicons roadmap

The maintainer sets priorities. Review this page when selecting a batch and after each release. Move completed items to the release record with a link to the shipped work. Keep individual requests in issues and link the relevant issue in the pull request. Targets can change with demand.

## Shipped

[React 1.1.1](../packages/react/CHANGELOG.md) updated the npm package description to list the current 120 icons instead of 80. Icons, exports and styles are unchanged from 1.1.0. The [GitHub release](https://github.com/heyzain/heyicons/releases/tag/v1.1.1) and tag v1.1.1 match npm commit 4d43517. The published package passed clean install checks with React 18 and 19.

[React 1.1.0](../packages/react/CHANGELOG.md) added 40 icon families across all five styles for forms, navigation, files, security, cloud transfers, messaging, devices, charts and everyday actions. The library now has 120 icon families in 12 categories and 600 variants. The [GitHub release](https://github.com/heyzain/heyicons/releases/tag/v1.1.0) and tag v1.1.0 match npm commit 30d1df5. The published package passed clean install checks with React 18 and 19.

[React 1.0.0](../packages/react/CHANGELOG.md) shipped 80 icon families in 12 categories and five styles, totaling 400 variants. The [GitHub release](https://github.com/heyzain/heyicons/releases/tag/v1.0.0) matches npm commit bbaae52. The repository includes a Next.js gallery, an offline preview, a family checker and Changesets.

The [public website](https://heyicons.vercel.app/) includes the gallery, downloads, documentation and search metadata. Protected main requires the [Verify Heyicons check](../.github/workflows/ci.yml).

## Now

Codex CLI 0.169.0 passed the [consumer skill](../skills/heyicons/SKILL.md) test in an isolated React 19 project with @heyicons/react 1.0.0 and a local catalog snapshot. With explicit $heyicons invocation it checked installed exports, chose HomeIcon for Line and Solid, labeled the Home link and reported UnicornRocket as unavailable. The returned TSX passed strict TypeScript checking.

In a second React dashboard test, the prompt named neither Heyicons nor the skill. Codex read the project skill, inspected the installed 1.0.0 exports and used 30 Line imports and six Solid imports. Active and inactive navigation switched styles correctly.

The project installer copied the skill into both agent folders in a clean local project. After merge, verify the GitHub install command and live catalog. Claude Code behavior still needs a separate test.

## Next

1. Review everyday UI gaps in batches of 10 to 20. Prioritize a concrete task, check existing synonyms and avoid near-duplicates. Candidates include keyboard shortcuts, form validation, printing and archiving. Aim for 100 families (500 variants), then 120 (600). Release numbers depend on compatibility.
2. Build a Figma Community file from a released catalog. Use one component set per slug and five style variants. Test that an update preserves existing instances and overrides.

## Later

Grow toward 200 families based on requests. Consider a Figma plugin for frequent insertion and an MCP server for live catalog queries if the file and skill prove insufficient. Evaluate additional frameworks against demand and maintenance cost.

Follow the [maintenance guide](../CONTRIBUTING.md) for each change.
