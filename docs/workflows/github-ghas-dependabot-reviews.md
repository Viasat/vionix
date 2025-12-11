# GitHub GHAS Dependabot Reviews Workflow

## Overview

The `github-ghas-dependabot-reviews` workflow provides automated dependency management and security review capabilities using GitHub Advanced Security (GHAS) 
and Dependabot. This reusable workflow automates the entire lifecycle of dependency updates, from validation to automatic merging, with comprehensive security 
checks and license compliance. In addition, it will auto-merge the Dependabot PRs in case the rules specified by the user pass.

## Intent & Purpose

This workflow is designed to:

1. **Automate dependency security reviews** - Scan pull requests for vulnerable dependencies using GitHub's dependency review action
2. **Validate Dependabot configuration** - Ensure your `.github/dependabot.yaml` file is properly configured
3. **Enforce license compliance** - Block or warn about dependencies with prohibited licenses
4. **Auto-approve and merge safe updates** - Streamline the process for low-risk dependency updates
5. **Provide comprehensive reporting** - Add detailed comments, summaries and labels to pull requests

## Prerequisites & Requirements

### 1. GHAS Enablement

- **GitHub Advanced Security (GHAS) must be enabled** on your repository
- The workflow automatically checks GHAS status and skips execution if not enabled
- Contact your GitHub admin to enable GHAS if needed

### 2. Dependabot Configuration

- **Required:** Create `.github/dependabot.yaml` in your repository
- This file configures which dependencies Dependabot should monitor
- Example minimal configuration:

```yaml
version: 2
updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "weekly"
```

### 3. Repository Permissions

The workflow requires the following permissions:
- `contents: read` - To check out the repository
- `pull-requests: write` - To comment on and approve PRs
- `security-events: read` - To access security advisory data
- `id-token: write` - For Vault integration (if used)
- `issues: write` - To manage labels and metadata

### 4. Required Secrets

- `GITOPS_GITHUB_DEPLOY_PAT` - Personal access token for advanced GitHub operations

## Workflow Behavior

### Trigger
- **workflow_call** - This is a reusable workflow that must be called from another workflow
- Cannot be triggered directly; must be invoked by another workflow file

### Jobs Overview

The workflow consists of three main jobs that run in sequence:

```mermaid
graph TD
    A[ghas-status] --> B[ghas-dependabot-check]
    A --> C[ghas-dependencies-review]
    A --> D[ghas-dependabot-auto-pr-review]
    B --> C
    B --> D
```

#### 1. **ghas-status** 🔍
- **Purpose**: Verifies that GHAS is enabled on the repository
- **Runs on**: All workflow executions
- **Output**: `isGhasEnabled` (true/false)
- **Behavior**: If GHAS is not enabled, subsequent jobs are skipped

#### 2. **ghas-dependabot-check** ✔️
- **Purpose**: Validates the Dependabot configuration file
- **Runs when**: GHAS is enabled
- **Actions**:
  - Checks out the repository
  - Validates `.github/dependabot.yaml` syntax and structure
  - Posts validation results as PR comments
  - Adds results to workflow summary

#### 3. **ghas-dependencies-review** 📦
- **Purpose**: Performs security and license review of dependencies
- **Runs when**: GHAS is enabled
- **Actions**:
  - Tests connectivity to `api.deps.dev`
  - Runs GitHub's dependency review action
  - Checks for vulnerabilities and license compliance
  - Shows OpenSSF Scorecard information
  - Posts detailed review in PR comments

#### 4. **ghas-dependabot-auto-pr-review** 📄
- **Purpose**: Automates approval and merging of Dependabot PRs
- **Runs when**: GHAS is enabled AND the PR is from `dependabot[bot]`
- **Actions**:
  - Fetches Dependabot metadata
  - Adds appropriate labels based on dependency type
  - Auto-approves eligible PRs
  - Enables auto-merge for safe updates

## Input Parameters

### Runner Configuration

| Input | Description | Required | Type | Default |
|-------|-------------|----------|------|---------|
| `github-actions-runner` | Docker-in-docker (dind) runner to use | No | string | `vionix` |

**Consequences:** Determines which runner infrastructure is used. The default `vionix` runner provides Docker-in-Docker capabilities needed for some security scanning operations.

### License Management

| Input | Description | Required | Type | Default |
|-------|-------------|----------|------|---------|
| `ghas-dependabot-deny-licenses` | List of licenses to deny/block | No | string | `"LGPL-2.0, BSD-2-Clause"` |
| `ghas-dependabot-check-licenses` | Whether to perform license checks | No | string | `"true"` |

**Consequences:** 
- When `ghas-dependabot-check-licenses` is `"true"`, dependencies with licenses in the deny list will cause the workflow to fail or warn
- Set to `"false"` to skip license checking entirely
- Common problematic licenses include LGPL variants and certain BSD clauses

### PR Behavior Configuration

| Input | Description | Required | Type | Default |
|-------|-------------|----------|------|---------|
| `ghas-dependabot-pr-warn-only` | Only warn instead of failing PRs | No | string | `true` |
| `ghas-dependabot-pr-fail-on-severity` | Severity level that causes PR failure | No | string | `critical` |

**Consequences:**
- `warn-only: true` - PRs will show warnings but not fail the workflow
- `warn-only: false` - PRs with issues will fail the check
- `fail-on-severity` options: `low`, `moderate`, `high`, `critical`
- Higher severity settings are more permissive (only critical issues fail)

### File Configuration

| Input | Description | Required | Type | Default |
|-------|-------------|----------|------|---------|
| `ghas-dependabot-config-path` | Path to dependabot.yaml file | No | string | `.github/dependabot.yaml` |

**Consequences:** If your Dependabot config is in a non-standard location, specify the correct path here.

### Auto-merge Configuration

| Input | Description | Required | Type | Default |
|-------|-------------|----------|------|---------|
| `ghas-dependabot-automerge-semver-type` | Semantic version types to auto-merge | No | string | `semver-patch` |

**Consequences:**
- `semver-patch` - Only patch updates (e.g., 1.2.3 → 1.2.4) are auto-merged
- `semver-minor` - Patch and minor updates (e.g., 1.2.3 → 1.3.0) are auto-merged  
- `semver-major` - All updates including major versions are auto-merged
- **Risk:** More permissive settings may auto-merge breaking changes

## Usage Example

Create a workflow file in your repository (e.g., `.github/workflows/dependabot-review.yml`):

```yaml
name: Dependabot Security Review

on:
  pull_request:
    types: [opened, synchronize, reopened]

jobs:
  security-review:
    uses: Viasat/vionix/.github/workflows/github-ghas-dependabot-reviews.yaml@main
    with:
      ghas-dependabot-pr-warn-only: false
      ghas-dependabot-pr-fail-on-severity: high
      ghas-dependabot-deny-licenses: "GPL-2.0, GPL-3.0, AGPL-3.0"
      ghas-dependabot-automerge-semver-type: semver-minor
    secrets:
      GITOPS_GITHUB_DEPLOY_PAT: ${{ secrets.GITHUB_TOKEN }}
```

## Expected Outcomes & Consequences

### Successful Execution
When the workflow runs successfully, you can expect:

1. **PR Comments**: Detailed dependency review information added to pull requests
2. **Workflow Summary**: Comprehensive report in GitHub Actions summary
3. **Labels**: Automatic labeling of PRs with:
   - `💼 production` or `🧱 development` (dependency type)
   - `🏷️ semver-patch/minor/major` (update type)
   - `👍 auto-merged` (if auto-merged)
4. **Auto-approval**: Eligible PRs automatically approved
5. **Auto-merge**: Safe dependency updates automatically merged

### Failure Scenarios

| Scenario | Consequence | Resolution |
|----------|-------------|------------|
| GHAS not enabled | Workflow skips all jobs | Enable GHAS on repository |
| Invalid `dependabot.yaml` | Validation fails, PR blocked | Fix configuration syntax |
| High-severity vulnerabilities | PR fails (if `warn-only: false`) | Update to secure versions |
| Prohibited licenses | License check fails | Remove or replace dependencies |
| Missing PAT token | Auto-merge features don't work | Configure `GITOPS_GITHUB_DEPLOY_PAT` |

### Security Considerations

⚠️ **Important Security Notes:**

1. **Auto-merge Risks**: Be cautious with `semver-minor` and `semver-major` auto-merge settings
2. **License Compliance**: Regularly review and update the deny-list based on your organization's policies
3. **Token Permissions**: Limit PAT token scope to minimum required permissions
4. **Development vs Production**: The workflow treats development dependencies more permissively than production

## Troubleshooting

### Common Issues

**GHAS Not Available**
```
Error: GHAS is not enabled on this repository
```
Solution: Contact your GitHub administrator to enable GitHub Advanced Security

**Dependabot Config Invalid**
```
Error: dependabot.yaml validation failed
```
Solution: Check YAML syntax and ensure all required fields are present

**API Connectivity Issues**
```
Error: Cannot connect to api.deps.dev
```
Solution: Check network connectivity and firewall rules

**Auto-merge Not Working**
```
Warning: PR not auto-merged despite configuration
```
Solution: Verify `GITOPS_GITHUB_DEPLOY_PAT` is configured and has appropriate permissions

## Related Documentation

- [GitHub Dependabot Documentation](https://docs.github.com/en/code-security/dependabot)
- [GitHub Advanced Security](https://docs.github.com/en/get-started/learning-about-github/about-github-advanced-security)
- [Dependency Review Action](https://github.com/actions/dependency-review-action)
- [OpenSSF Scorecard](https://github.com/ossf/scorecard)
