# Contributing to Vionix

Thank you for your interest in contributing to Vionix! This document covers
the contribution workflow, coding standards, and legal requirements.

## Developer Certificate of Origin (DCO)

Vionix uses the [Developer Certificate of Origin (DCO)](https://developercertificate.org/)
instead of a Contributor License Agreement (CLA). Every commit you submit must
include a `Signed-off-by` line:

```
Signed-off-by: Jane Smith <jane@example.com>
```

Add it automatically with:

```bash
git commit -s -m "feat: add my awesome feature"
```

By signing off you confirm that you have the right to submit the contribution
under the Apache-2.0 license (see [LICENSE](LICENSE)).

## Getting Started

1. Fork the repository and create a feature branch from `main`.
2. Make your changes following the conventions below.
3. Open a Pull Request. The PR template will remind you to sign off.

## Conventions

- **Actions:** Each composite action lives under `actions/<category>/<name>/action.yaml`.
  Include a `README.md` with inputs, outputs, and a usage example.
- **Workflows:** Reusable workflows live under `.github/workflows/` and follow the
  naming pattern `<category>-<name>-workflow.yaml`.
- **Commits:** Use [Conventional Commits](https://www.conventionalcommits.org/) —
  `feat:`, `fix:`, `docs:`, `chore:`, `ci:`, etc.
- **Pinned Actions:** Pin third-party `uses:` to a full SHA for supply-chain security.
  Use a comment to record the human-readable version tag.

## Reporting Issues

- Use GitHub Issues for bugs and feature requests.
- Use GitHub Security Advisories for vulnerability reports (see [SECURITY.md](SECURITY.md)).

## Code of Conduct

All participants are expected to follow the [Code of Conduct](CODE_OF_CONDUCT.md).
