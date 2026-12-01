# Before the first npm release

The source is available at [bawantha/purenative](https://github.com/bawantha/purenative). The npm package has not been released; no npm publication or deployment workflow is configured. `private: true` on the core package is an intentional npm release guard, not an indication that the MIT source is proprietary.

- Resolve the provisional name. Check npm ownership/availability, similar projects, trademarks, domains and handles. No availability or legal clearance is implied by this repository. Rename package/imports/demo/docs consistently if necessary.
- Review repository, issue tracker and maintainer metadata for the npm release. The package already links to the GitHub repository and its issue tracker.
- Run `npm ci`, `npm run check`, the Expo dependency compatibility check, `npm run demo:export` and `npm run test:browser`.
- Exercise the example on physical iOS and Android devices and simulators/emulators. Check safe areas, font scaling, native layout, touch, disabled buttons, VoiceOver/TalkBack, refs and real native third-party interoperability.
- Review the conservative peer ranges against the versions actually tested. Add a compatibility matrix before claiming support for older React/React Native versions.
- Resolve the known Expo dependency advisory documented in [validation.md](validation.md) using a compatible upstream fix; avoid an automatic forced SDK downgrade.
- Review modifier ordering, plain-text-only Text, native prop immutability and unkeyed-list behavior with early users. Keep these limitations visible.
- Inspect a local `npm pack --workspace=purenative` archive and test it in a separate Expo consumer, including declarations and both bundler entry modes. Do not assume a workspace-only test proves published-package integration.
- Confirm license/copyright, contributor policy, dependency licensing and release notes. Benchmark meaningful workloads before making performance claims.
- Only with an explicit publication decision: change/remove the **library** `private` flag, add correct public metadata, re-inspect the pack, and publish through a separately reviewed workflow. The root and example stay private.

Neither build, export, test nor `npm pack` publishes to npm. The source repository is public on GitHub; a first npm registry upload or launch announcement remains separate work requiring the user's instruction.
