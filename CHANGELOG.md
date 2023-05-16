# Changelog

All notable changes to Vionix are documented here.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
Versioning follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

---

## [2.0.0] — 2026-07-08

Major milestone: CODEOWNERS validation, AI PR review improvements, Kubernetes workflow,
and 360+ commits of platform hardening since v1.5.0.

### Added
- `github/codeowners-validator` — validates CODEOWNERS teams and users, publishes summary
- `github/anthropic-claude-pr-reviewer` — reusable Claude AI PR review workflow
- `kubernetes-kustomize-devsecops-workflow` — Kubernetes/Kustomize deployment workflow
- `github/gh-actions-transitive-sbom` — transitive SBOM generation for GitHub Actions
- `network/actions-runner/ip-probe` — runner IP probing for network policy validation
- Full Harden Runner integration across all CI workflows

### Changed
- All third-party `uses:` pinned to full commit SHAs (supply-chain hardening)
- Slack notification action refactored with improved error handling
- GHAS metrics workflow updated for latest API surface

### Fixed
- Slack notification formatting for block-style YAML output
- PR review sticky comment update logic
- Config stream encoder/decoder edge cases

---

## [1.5.0] — 2025-12-11

Large platform expansion: 76 in-scope files, AI tooling, OAuth helpers, platform core.

### Added
- `ai/llm/gcp-anthropic-pr-review` — Claude-powered PR review via GCP Vertex AI
- `ai/llm/apigee-pr-review` — Apigee API gateway PR review action
- `oauth/` category — OAuth token acquisition helpers
- `platform/core/set-base-values` — centralized platform configuration values
- `platform/core/set-docker-image-settings` — Docker image metadata helper
- `build/openssf-dependency-metadata` — OpenSSF Scorecard dependency metadata
- `github/mermaid-diagrams/gh-action` — Mermaid diagram rendering in PRs
- `github/workflow-run-logs-grep` — grep workflow run logs for patterns
- Terraform reusable workflow
- Artifactory integration workflows

### Changed
- Slack notification action renamed and consolidated
- Email action updated with Viasat SHA-2 root CA support
- GHAS workflows updated for Dependabot v2 API

### Fixed
- Sticky PR comment action v2 compatibility
- Workflow conclusion action timeout handling

---

## [1.0.1] — 2024-05-16

Bugfix release for the Prisma Cloud container scan reporter.

### Fixed
- Remove debug print statement that broke the Prisma Cloud scan report output
- `docker/prisma-cloud-scan-reporter` report formatting

---

## [1.0.0] — 2024-03-27

First stable release. Core DevSecOps action library established.

### Added
- `docker/prisma-cloud-scan-reporter` — Prisma Cloud (Twistlock) scan results as PR comments
- `docker/sbom-reporter` — SBOM generation and PR annotation
- `github/ghas-dependabot-metadata` — Dependabot alert metadata enrichment
- `github/ghas-enablement-status` — GHAS feature flag status checker
- `messaging/slack-notification` — Slack notification action (initial)
- `messaging/email` — Email notification action
- `secrets/delinea-vault-secrets` — Delinea/Squirrel vault secret retrieval
- `build/config-stream-encoder` / `build/config-stream-decoder` — Config serialization
- `build/env-pairs-to-dot-env` — Environment variable file generation
- Reusable workflows: Docker Compose CI, GHAS Dependabot reviews, GHAS metrics, tag/release

### Security
- All workflows include OpenSSF Harden Runner step
- Third-party actions pinned to full commit SHAs

---

## [0.0.1] — 2023-05-16

Initial public seed — project scaffolding and two workflow templates.

### Added
- `docker-compose-devsecops-workflow.yaml` — Docker Compose CI workflow template
- `docker-compose-devsecops-lambdas-workflow.yaml` — Lambda variant of Docker Compose CI
- Apache-2.0 license, DCO contribution model, OpenSSF-aligned security policy

[Unreleased]: https://github.com/Viasat/vionix/compare/v2.0.0...HEAD
[2.0.0]: https://github.com/Viasat/vionix/compare/v1.5.0...v2.0.0
[1.5.0]: https://github.com/Viasat/vionix/compare/v1.0.1...v1.5.0
[1.0.1]: https://github.com/Viasat/vionix/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/Viasat/vionix/compare/v0.0.1...v1.0.0
[0.0.1]: https://github.com/Viasat/vionix/releases/tag/v0.0.1
