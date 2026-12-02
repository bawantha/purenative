# Releasing PureNative

Source is public at [bawantha/purenative](https://github.com/bawantha/purenative). The current version is a release candidate. npm publication uses the owning account or configured trusted publishing.

1. Confirm the package name, account ownership and version. An npm 404 is an availability observation, not a reservation or name clearance.
2. Run `npm ci` and `npm run check`; this includes an independent packed-package consumer. Run the Expo dependency check in `apps/example`, `npm run demo:export`, `npm run test:browser` and `npm run benchmark`.
3. Require successful Android and iOS native validation runs for the release revision. Inspect their interaction reports and screenshots. Platform exports alone are insufficient.
4. For a stable version, complete physical-device, assistive-technology, large-font/RTL and naming evidence in `releases/readiness.json`. Match the package version and set status to `stable-approved` only after the checks were actually completed. A prerelease remains on `next` while stable gates are outstanding.
5. Review dependencies and `npm audit`, license, changelog, compatibility targets, native defaults, modifier ordering, keys and any migration impact. Retest Expo fingerprinting when changing its minimatch override.
6. Commit the release source and run `npm run release:prepare`. Source stays private; only the staged manifest is prepared for a public package. Inspect `work/release/manifest.json`, its source commit and archive checksum. Actual uploads reject uncommitted changes or a different source revision; prepare again after any source change.
7. Run `node scripts/publish-release.mjs` for an integrity-checked dry run. It does not upload a package.
8. With publication authorized and npm account access configured, use `node scripts/publish-release.mjs --publish` for an initial authenticated upload, or the reviewed GitHub `release.yml` workflow with trusted publishing. That workflow reruns web/package and native checks.

The workflow defaults to preparation only. Its upload job is restricted to main and the npm GitHub environment. Configure that environment's reviewers and npm's trusted-publisher association before uploading through CI. A first publication may need authenticated account bootstrap before registry-side trusted publishing can be configured.

## Interactive approval recovery

npm sign-in and npm's per-upload two-factor approval are separate operations. Keep the publish command running, open the fresh approval page promptly in a browser signed into the owning npm account, and complete its passkey challenge. Do not reuse links saved from an earlier command. A page saying "Invalid or Expired Token" cannot approve a later request.

If the command failed during authentication before uploading, check the registry for the exact version and compare any existing archive integrity with the release manifest. If it is absent and there was no accepted-upload receipt, restart the guarded publish command from the recorded, clean source revision to generate a fresh approval request. An expired approval does not require changing the version. Never paste passwords, tokens, recovery codes or authentication codes into issues or chat.

## Public availability verification

npm can accept an upload while the package is still processing and public lookups return 404. A successful upload receipt alone is not proof that developers can install it. Actual publication now waits up to ten minutes for public metadata, the expected dist-tag and the downloaded archive's SHA-512 integrity to match the release manifest. It writes `work/release/registry-verification.json` and fails if a candidate displaces an existing stable version on `latest`.

If the public availability check times out, retry the read-only verification command without uploading again:

```sh
node scripts/verify-registry.mjs
```

The first rc.2 publication was also assigned `latest` by the registry despite the explicit `next` upload. Authenticated removal was rejected with HTTP 400. This first-publication behavior is also reported in [npm/cli issue 8490](https://github.com/npm/cli/issues/8490). The verifier records this default alias and warns when the package has only prereleases. It does not treat the alias as stable-release approval. Keep the explicit prerelease version and README warning; use `@next` or the exact version when installing. Do not publish a dummy stable version or bypass the stable-release evidence gates to work around tag behavior.

See [maintenance.md](maintenance.md) for operation and the exact division between dependency compatibility updates and upstream feature review. No upstream release silently changes PureNative's semantics.
