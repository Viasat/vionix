# SHA Pinner for GitHub Actions (PR Lint + Optional Auto-Fix)

## Overview

**SHA Pinner for GitHub Actions** is a reusable workflow that helps repositories enforce secure GitHub Actions usage by replacing version tags (for example `@v4`) with immutable commit SHAs.

This product runs on Pull Requests, scans workflow files, proposes or applies fixes, reports findings in checks, and can optionally auto-commit changes back to the PR branch.

It is designed to support security best practices for GitHub Actions supply-chain protection.

---

## Why this matters

Pinning actions to full commit SHAs reduces supply-chain risk. Tags can move over time, while SHAs are immutable.

Example:

```yaml
uses: actions/checkout@v5
```

becomes:

```yaml
uses: actions/checkout@08c6903cd8c0fde910a37f88322edcfb5dd907a8 # v5.0.0
```

---

## What this product provides

- ✅ Reusable workflow for organization-wide adoption
- ✅ PR-triggered scanning of changed workflow files
- ✅ Configurable filtering (changed files only vs broader scan)
- ✅ Allowlist/ignore controls (owners, directories)
- ✅ Reviewdog feedback in PR checks
- ✅ Optional auto-commit of pinning fixes
- ✅ Optional timeout linting support
- ✅ Fail/pass behavior configurable per repository

---

## Quick start for repository owners

Add a workflow file in your repository, for example:

`.github/workflows/sha-pinner-lint.yml`

Use the reusable workflow and configure inputs for your repo:

```yaml
name: 🚨 github-actions-sha-pinning-lint
run-name: 🚨 lint gha pinning at ${{ github.repository }}@${{ github.head_ref }}:${{ github.event.pull_request.head.sha }}

on:
  pull_request:
    types: [opened, synchronize, reopened, ready_for_review]
    paths:
      - '.github/**'
      - 'actions/**'
      - 'products/**'

jobs:
  lint-action-version:
    name: 🚨 lint-action-version
    permissions:
      contents: write
      pull-requests: write
      checks: write
      issues: write
      id-token: write
    uses: Viasat/vionix/.github/workflows/github-actions-pin-version-setting-linter.yaml@main
    secrets: inherit
    with:
      github-actions-runner: vionix
      ignore-owners: vionix
      use-strict-pinning: "false"
      gha-auto-commit: true
      # ignore-dirs: actions,products
      # filter-by: only-pr-changed-files
      # fail-on-error: true
      # gha-fix-include-timeout: false
```

---

## Configuration guide (for new users)

Below are the key knobs customers should tune based on repo layout, team workflow, and PR policy.

### `github-actions-runner`
Runner label to execute the job.

- **Use when:** you have custom/self-hosted runner labels.
- **Default:** `vionix`

---

### `ignore-owners`
Comma-separated list of GitHub Action owners to skip pinning.

- **Use when:** you trust specific owners or want to temporarily exclude noisy sources.
- **Example:** `actions,github,my-internal-org`

---

### `ignore-dirs`
Comma-separated directories excluded from scanning.

- **Use when:** some folders contain templates, test data, generated files, or intentionally unpinned examples.
- **Example:** `.git,node_modules,dist,out,vendor,.idea,.vscode`

---

### `use-strict-pinning`
Forces broader policy enforcement.

- **`false` (recommended for onboarding):** practical mode for gradual adoption.
- **`true`:** strict mode for full policy enforcement.

---

### `filter-by`
Controls scan scope.

- **`only-pr-changed-files` (default):** scans only changed workflow files in the PR.
  - Best for developer experience and fast feedback.
- **`any-after-ignored`:** scans everything reachable after ignore filters.
  - Best for hardening, but may produce many findings.

> Note: very large result sets may reduce inline suggestion usability.

---

### `gha-auto-commit`
Automatically commits pinning changes to the PR branch.

- **`false`:** report-only mode (developers apply fixes manually).
- **`true`:** bot commits all fixes directly.

---

### `fail-on-error`
Whether the job should fail if pinning/timeout issues are found.

- **`true`:** enforce policy before merge.
- **`false`:** advisory mode while teams adopt.

---

### `gha-fix-include-timeout`
Also lint timeout settings (in addition to SHA pinning).

- Useful if you want reliability controls enforced alongside supply-chain controls.

---

### `enable-timout`
Feature toggle for timeout reporting path.

- Keep disabled during rollout/testing if needed.
- Enable when ready to enforce/report timeout checks consistently.

---

### `sha-pinning-docker-image`
Container image used to run the CLI.

- Override if you publish internal/custom versions.
- Keep pinned to a known, approved version.

---

## Recommended rollout strategy

### Phase 1: Advisory mode (low friction)
- `filter-by: only-pr-changed-files`
- `gha-auto-commit: false`
- `fail-on-error: false`

Goal: collect visibility without blocking teams.

### Phase 2: Assisted remediation
- `gha-auto-commit: true`
- `fail-on-error: false`

Goal: let automation fix most findings while teams get used to behavior.

### Phase 3: Enforcement
- `fail-on-error: true`
- Optionally `use-strict-pinning: "true"` for high-assurance repos

Goal: block unpinned actions before merge.

---

## Typical customer profiles

### Fast PR feedback (most teams)
```yaml
with:
  filter-by: only-pr-changed-files
  gha-auto-commit: true
  fail-on-error: true
  use-strict-pinning: "false"
```

### Security hardening / compliance
```yaml
with:
  filter-by: any-after-ignored
  use-strict-pinning: "true"
  gha-auto-commit: true
  fail-on-error: true
```

### Pilot onboarding
```yaml
with:
  filter-by: only-pr-changed-files
  gha-auto-commit: false
  fail-on-error: false
```

---

## How PR behavior works

1. PR opened/updated
2. Workflow collects target files (based on `filter-by` and path filters)
3. SHA pinning tool evaluates action references
4. Reviewdog posts findings/check annotations
5. Optional auto-commit pushes fixes to PR branch
6. Job passes/fails based on `fail-on-error`

---

## Customer adoption checklist

- [ ] Add workflow file to `.github/workflows/`
- [ ] Confirm trigger paths match your repo layout
- [ ] Set `ignore-owners` for approved exceptions
- [ ] Set `ignore-dirs` for non-action content
- [ ] Choose `filter-by` mode
- [ ] Decide report-only vs auto-commit
- [ ] Decide advisory vs blocking (`fail-on-error`)
- [ ] Validate permissions and token access
- [ ] Test in a sample PR before org-wide rollout

---

## Troubleshooting tips

- **No findings appear:** check PR path filters and `filter-by` mode.
- **Too many findings:** start with `only-pr-changed-files`, then expand.
- **Unexpected files scanned:** refine `ignore-dirs`.
- **Wanted owners excluded:** add to `ignore-owners`.
- **Developers blocked too early:** set `fail-on-error: false` temporarily.

---

## Security notes

- Prefer immutable references for workflows and actions.
- Keep reusable workflow versions and container image versions pinned.
- Use least-privilege permissions when possible.
- Review and rotate tokens/credentials per enterprise policy.

---

## Support / ownership

If your organization centralizes this reusable workflow, define:
- owning team
- release/versioning strategy
- deprecation policy for old input flags
- SLA for rule updates and false-positive tuning

---

## High-level architecture

The full diagram on the execution follows the decision tree as follows:

```mermaid
flowchart TD
    A["PR event: opened / synchronize / reopened / ready_for_review"] --> B{"PR is draft?"}
    B -- Yes --> Z1["Skip job"]
    B -- No --> C["Trigger paths filter<br/>.github/**, actions/**, products/**"]

    C --> D["Call reusable workflow<br/>github-actions-pin-version-setting-linter.yaml"]
    D --> E["Get GitHub.com App token<br/>viasat-fetch-ghdotcom-token-action"]
    E --> F["Checkout PR head branch"]

    F --> G{"filter-by == only-pr-changed-files?"}
    G -- Yes --> H["List changed PR files via GitHub API<br/>paginate pulls API files endpoint"]
    H --> I["Keep only workflow yml/yaml paths"]
    I --> J["Build restrict-to-files list"]
    J --> K{"Any matching files?"}
    K -- No --> Z2["Set has_changes=false and exit scan"]
    K -- Yes --> L["Run gha-fix pin in Docker<br/>with ignore-owners, ignore-dirs, strict, restrict args"]

    G -- No --> L

    L --> M["Compute git diff"]
    M --> N{"Pin diff has changes?"}
    N -- No --> O1["pin.has_changes=false"]
    N -- Yes --> O2["pin.has_changes=true"]

    O2 --> P["Install reviewdog"]
    P --> Q["Report pin findings to PR checks<br/>reporter github-pr-check"]

    Q --> R{"gha-auto-commit == true?"}
    R -- Yes --> S["Auto-commit pinned SHA replacements<br/>to PR head branch"]
    R -- No --> T["No commit; suggestions/checks only"]

    O1 --> U{"gha-fix-include-timeout == true?"}
    O2 --> U

    U -- Yes --> V["Run gha-fix timeout in Docker"]
    V --> W["Compute timeout diff"]
    W --> X{"timeout diff has changes and enable-timout == true?"}
    X -- Yes --> Y["Report timeout findings with reviewdog"]
    X -- No --> AA["Skip timeout report"]

    U -- No --> AA
    Y --> AB["Cleanup temp and reviewdog artifacts"]
    AA --> AB
    S --> AB
    T --> AB

    AB --> AC{"fail-on-error == true and (pin changes or timeout changes)?"}
    AC -- Yes --> AD["Fail workflow with error"]
    AC -- No --> AE["Pass workflow"]
```
