# Maintaining Heyicons

Start with the [roadmap](specs/roadmap.md). Record the user task, affected package and acceptance criteria in the issue or pull request. Keep each change focused. For a fresh checkout use Node.js 24 and run `npm ci` at the repository root.

## Icon work

1. Search the catalog for existing names and synonyms. Choose one functional category using [the category rules](AGENTS.md). For a search-only gap, add a synonym in `packages/core/search.json`.
2. Draw original Line masters under `packages/icons/raw/line/<category>/` using the [style guide](specs/style-guide.md). Get visual approval before drawing the remaining styles. Keep incomplete families in draft.
3. Mirror the slug and category across all five styles. Run `npm run check:families`. Commit masters, generated React sources and catalog together. Include generated agent files as described in [the agent workflow](AGENTS.md#consumer-agent-support). Keep previews and temporary QA files local.
4. Compare the changed rows in `preview/families.html` at 16, 24 and 32 px on light and dark backgrounds. Check silhouette, optical weight, gaps and alignment when switching styles. Record reviewer feedback and approval.
5. Report distinct slugs and distinct slug/style pairs before and after. Separate additions, edits, renames and removals. For example, 10 complete new families take 80/400 to 90/450.

## Checks and ownership

| When | Contributor runs | Reviewer verifies |
| --- | --- | --- |
| Before commit | `npm run check:families`, review staged changes and run `git diff --cached --check` | Scope, generated files, counts and [commit rules](AGENTS.md) |
| Gallery, generator or package change | `npm run build` | Search, downloads, example imports and affected pages |
| Published behavior changes | `npm run changeset` for `@heyicons/react` | Compatibility, release note and version impact |
| Release | [Release checklist](specs/release-process.md) | Maintainer approval and public installation evidence |

The family checker compares exports, catalog coverage, rendering, color and selected style relationships. Human review covers visual quality. Run checks locally and report failures or skipped checks. The PR checklist is a reminder. The [CI workflow](.github/workflows/ci.yml) runs Verify Heyicons on pull requests to main and pushes to main. It uses read-only permissions and never publishes. Require the check in branch settings to enforce it. Run `npm run check:package` after the build to test the packed package in temporary React 18 and 19 projects.

## Ongoing maintenance

- Keep public slugs, component names, props and import paths stable. Preserve the default Line entry and existing aliases. Document replacements before removing deprecated APIs.
- Track bugs with a minimal reproduction, version, style, size and theme. Prioritize broken imports and rendering regressions. Add a regression check where practical.
- Review dependency updates separately and include lockfile changes. Keep credentials out of Git, public build variables, screenshots and logs. Report sensitive findings privately to the maintainer.
- Update the relevant guide in the same change when a rule or command changes. Update the roadmap when a milestone changes. Keep release history in the [package changelog](packages/react/CHANGELOG.md).
