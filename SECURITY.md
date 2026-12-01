# Security

PureNative is currently a release candidate. Support applies only to the combinations explicitly recorded in `docs/compatibility.md`. Unsupported combinations and prerelease framework versions are not covered by the stable compatibility contract.

Please report vulnerabilities through this repository's GitHub private vulnerability reporting feature when available. If it is unavailable, open an issue asking for a private reporting channel without including exploit details or sensitive data. There is no promised response time; the repository owner coordinates fixes and disclosure.

Dependency updates must pass the documented checks. Native/API changes need review, and stable package publication additionally requires the manual release evidence in `releases/readiness.json`. The upstream watcher reads official release sources as data, writes review issues with a limited repository token, and cannot merge code or publish packages.
