# React release checklist

Only `@heyicons/react` ships to npm. The root and website are private workspaces. Website deployment and npm publication are separate decisions.

## Choose the version impact

| Change | Changeset |
| --- | --- |
| Compatible geometry, stroke or bug fix | Patch |
| New icons, optional props or compatible style exports | Minor |
| Removed or renamed exports, incompatible props or changed import contracts | Major, with migration instructions |
| Website, contributor docs or tooling only, with no package impact | No package bump |

Run `npm run changeset` with each package change and commit its release note. The maintainer groups compatible changes into a release. Use the highest applicable impact.

## Prepare

- [ ] Review pending changesets. Run `npm run version-packages` once for the batch. Inspect the version, changelog, workspace ranges and lockfile. Confirm the new icons and their first release versions in packages/core/search.json, run `npm run check:families` and include the regenerated public catalog in the release commit.
- [ ] Update the npm search description in `packages/react/package.json` and check the homepage and repository URLs. Match the icon family and style counts against the generated catalog, the package README and the website.
- [ ] Run `npm ci`, `npm run check:families` and `npm run build`. Review generated changes and check for missing or renamed exports against the previous release.
- [ ] Run `npm run check:package` after the build, then `npm pack -w @heyicons/react`. Inspect the file list for compiled files, declarations, README and license. Open `package/package.json` inside the tarball and confirm its name, version, description, homepage and repository. Test the tarball in a clean consumer project with React 18 and 19. Check types, rendering, five styles, aliases and single-icon tree-shaking.
- [ ] Run `npm publish -w @heyicons/react --dry-run --access public`. Review the diff, version, package name, registry and tag. Record the approved release commit and confirm it reached GitHub.

## Publish and verify

- [ ] Obtain owner approval for the target version. From the clean release commit check `npm view @heyicons/react versions --json` before publishing. If that version exists, verify it first.
- [ ] Publish once with `npm publish -w @heyicons/react --access public`. Complete 2FA directly with npm.
- [ ] Check `npm view @heyicons/react dist-tags --prefer-online` and the exact version checksum. If a placeholder or stale version appears, check staging and registry propagation before retrying.
- [ ] Run `npm view @heyicons/react@<version> description homepage repository.url --json --prefer-online`. Compare the published metadata with the tarball and check the description and homepage on npmjs.com.
- [ ] Install from the public registry in a clean project. Confirm the intended version, imports and rendering. Record the result and link the matching GitHub release and tag to the release commit.
- [ ] Add the verified UTC npm publication date to `apps/web/app/changelog/published.json`. The website reads release notes from the package changelog and icon additions from the catalog.
- [ ] Refresh public examples and downstream catalogs from the verified release. For a regression, document the affected version and ship a corrected version.
