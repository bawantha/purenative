# Maintenance and release operation

## Dependency maintenance

Dependabot checks npm packages and GitHub Actions weekly. React, React Native, Expo, native example integrations and React types are grouped so compatibility is reviewed together. CI includes Expo's dependency check; a grouped PR is not proof that versions are compatible. There is no automatic merge policy enabled.

The required `check` also runs a full npm dependency audit and fails on known high or critical advisories. The same web/package workflow runs weekly and can be dispatched manually, so newly recorded advisories can be detected between code changes. The release workflow reuses this check before package preparation or upload. Lower-severity findings remain visible for review.

Support a documented set of validated combinations. Review runtime/native updates, peer range changes and any change to public behavior. A backup maintainer still needs to be appointed; repository ownership currently belongs to `@bawantha`.

## Framework research

The `Upstream review` workflow runs weekly and can be dispatched manually. It reads stable Compose UI Maven metadata, Apple's SwiftUI DocC updates, and Flutter's official migration documentation. A changed version/content digest opens a review issue with the source and a stable marker. Closed and open issues are both considered for deduplication.

An upstream review assesses benefit, React Native feasibility, minimum platform versions, accessibility, tests and compatibility. Releases from those frameworks do not directly alter PureNative. The watcher has issue-write permission and cannot merge code or publish packages. Source failures fail the run and produce a report; they are not treated as empty successful checks.

Preview without creating issues:

```sh
npm run check:automation
npm run upstream:preview
```

## Repository controls

The main branch requires a pull request, an up-to-date passing `check` from GitHub Actions, and resolved review conversations. Force pushes and branch deletion are disabled, including for the administrator. This is the current sole-maintainer policy; review requirements can increase when a backup maintainer joins. The release workflow separately requires successful Android and iOS jobs before package preparation or upload.

## Native checks

`Native validation` builds release-mode example apps on Linux/Android and macOS/iOS, then runs the same Maestro flow on both platforms. The flow exercises input validation, task creation/completion/deletion across app restarts, modal cancellation, saved theme preferences and the counter. Reports, command logs and screenshots are uploaded as CI artifacts. These are validation builds, not app-store-signed distribution binaries. Runtime, native build and flow changes trigger this workflow; documentation and release-tool-only changes do not start new native builds. The release workflow always calls both native jobs.

Local setup requires the platform toolchain and an emulator/simulator. The generated native projects are ignored by Git.

```sh
npm run native:android
npm run native:ios
bash scripts/install-maestro.sh
work/tooling/maestro/bin/maestro test .maestro/smoke.yaml
```

## npm release

Core stays `private: true` in source. `release:prepare` rebuilds and stages the package, removes that flag and development scripts from the staged manifest, and records a checksum, source commit, working-tree status and an explicit dist-tag. It does not upload anything. Prereleases use `next`; stable releases use `latest` and require every mandatory manual gate, with evidence. Missing gates fail closed. The root workspace and example remain private.

```sh
npm ci
npm run check
npm run release:prepare
node scripts/publish-release.mjs
```

Actual uploads also wait for public metadata, the expected tag and matching downloaded bytes. Processing timeouts only retry reads; use `node scripts/verify-registry.mjs` to check again without republishing. The report records npm's initial prerelease/default-tag alias; stable-version evidence remains required.

The last command is an npm dry run. Inspect `work/release/manifest.json` and the tarball. A dry run can inspect uncommitted work. An actual upload requires committed, clean source matching the archive; CI also verifies the checked main commit. After the intended name, account and release checks are settled, `node scripts/publish-release.mjs --publish` uploads that exact verified archive using npm authentication. Do not paste access tokens into source or chat.

The GitHub `Prepare or publish npm release` workflow reruns web/package checks and both native jobs before staging a release. It defaults to dry-run behavior. Its publication job uses the `npm` environment and OIDC trusted publishing, restricted to `main`. Configure the environment's reviewers and npm's trusted publisher settings in the owning accounts before enabling an upload. No token is stored in this repository.

For a new npm package, the owning npm account must bootstrap the first publication if trusted publishing cannot be configured before the package exists. Once it exists, configure `bawantha/purenative`, workflow `release.yml`, environment `npm` in the package's trusted publisher settings. Actual account ownership and authentication are external prerequisites.

Stable-release manual checks are versioned in `releases/readiness.json`. An unchecked gate is a real outstanding requirement; CI and an AI-generated implementation do not silently approve it.

## Ongoing ownership and scheduler health

Automation reduces routine work; it does not replace a maintainer. GitHub can [disable scheduled workflows in public repositories after 60 days without repository activity](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows). Dependabot can [pause updates when its pull requests remain untouched for 90 days](https://docs.github.com/en/code-security/reference/supply-chain-security/troubleshoot-dependabot/dependabot-updates-stopped).

The owner or a named backup should review failed runs, update PRs and workflow health at least monthly. If the project will be unattended for months, use an independently hosted health monitor for missing runs and agree who will respond. No independent monitor or backup maintainer is configured yet. The weekly workflows do not guarantee indefinite unattended operation, framework feature parity or automatic npm releases.

Dependabot security updates and vulnerability alerts are enabled at repository level. Secret scanning and push protection are enabled. Dependency and security fixes still require review; automatic merges are disabled.

## First trusted release

The repository's release workflow and reviewed `npm` environment are configured. The npm-side association needs an existing package, publisher access and two-factor authentication. Configure it when the next version is ready to publish:

```sh
npm trust github @bawantharajapaksha/purenative --repo bawantha/purenative --file release.yml --env npm --allow-publish
```

A new association must complete its first successful publication within two days or it expires; see [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/). Create it alongside that release, then validate the actual CI publication. A dry run does not establish that the publisher works. The first package upload can use authenticated local publication; this repository does not claim a validated trusted publisher before that integration has actually published.
