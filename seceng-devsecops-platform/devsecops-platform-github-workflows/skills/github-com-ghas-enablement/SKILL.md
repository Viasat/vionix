# GitHub Advanced Security (GHAS) Enablement — API Reference

Automate GitHub Advanced Security configuration across an organization using the GitHub REST API and `gh` CLI.

## Prerequisites

### Required Scopes

| Operation | OAuth Scope | PAT Scope |
|-----------|------------|-----------|
| List / read configurations | `read:org` | `read:org` |
| Create / update / attach configurations | `write:org` | `write:org` |
| Enterprise-level management | `admin:enterprise` | `admin:enterprise` |

### SAML SSO Authorization (Required for Viasat orgs)

Viasat GitHub orgs (`OrgYesSAML-EntYesSAML`, etc.) enforce SAML. Your token must be explicitly authorized for the org:

**Option A — `gh` CLI (OAuth, interactive)**
```bash
# Step 1: Refresh token with the required scope
gh auth refresh -h github.com -s write:org

# Step 2: Complete the device flow in your browser:
#   → https://github.com/login/device  (enter the one-time code shown)

# Step 3: After login, authorize SAML for the org
#   → https://github.com/settings/tokens
#   → Find the OAuth token, click "Configure SSO" → "Authorize" for the org

# Verify
gh auth status
```

**Option B — Personal Access Token (PAT, non-interactive)**
```bash
# After creating a PAT at https://github.com/settings/tokens
# Authorize it for SAML SSO at:
#   https://github.com/settings/tokens → "Configure SSO" → "Authorize"

export GITHUB_TOKEN="ghp_your_pat_here"
```

**Test authorization**
```bash
curl -s \
  -H "Authorization: Bearer $(gh auth token)" \
  -H "Accept: application/vnd.github+json" \
  -H "X-GitHub-Api-Version: 2022-11-28" \
  "https://api.github.com/orgs/OrgYesSAML-EntYesSAML/code-security/configurations"
```

---

## Create and Verify a New Configuration (End-to-End Test)

This section demonstrates the full lifecycle: create a configuration with all features except code scanning and AI detection, verify it, then delete it. **Tested live against `OrgYesSAML-EntYesSAML`** (config ID 259607 was created and deleted).

### Step 1 — Create the Configuration

```bash
ORG="OrgYesSAML-EntYesSAML"

gh api --method POST /orgs/$ORG/code-security/configurations \
  --field name="viasat-ghas-no-codescan" \
  --field description="GHAS fully enabled except code scanning and AI detection" \
  --field advanced_security="enabled" \
  --field secret_scanning="enabled" \
  --field secret_scanning_push_protection="enabled" \
  --field secret_scanning_validity_checks="enabled" \
  --field secret_scanning_generic_secrets="enabled" \
  --field dependency_graph="enabled" \
  --field dependabot_alerts="enabled" \
  --field dependabot_security_updates="enabled" \
  --field private_vulnerability_reporting="enabled" \
  --field enforcement="unenforced"
```

**What's excluded and why:**
- `code_scanning_default_setup` — omitted; defaults to `disabled`. Requires CodeQL runners (`code-scanning` label).
- `secret_scanning_ai_detection` — omitted; this setting requires GitHub's AI features to be enabled at the enterprise level separately.

**Response** (HTTP 201 Created):
```json
{
  "id": 259607,
  "name": "viasat-ghas-no-codescan",
  "advanced_security": "enabled",
  "secret_scanning": "enabled",
  "secret_scanning_push_protection": "enabled",
  "secret_scanning_validity_checks": "enabled",
  "secret_scanning_generic_secrets": "enabled",
  "code_scanning_default_setup": "disabled",
  "dependency_graph": "enabled",
  "dependabot_alerts": "enabled",
  "dependabot_security_updates": "enabled",
  "private_vulnerability_reporting": "enabled",
  "enforcement": "unenforced"
}
```

Save the `id` from the response for subsequent calls.

### Step 2 — Verify the Configuration

```bash
CONFIG_ID=259607  # id from Step 1 response

gh api /orgs/$ORG/code-security/configurations/$CONFIG_ID \
  | jq '{id, name, enforcement, advanced_security, secret_scanning, code_scanning_default_setup}'
```

Expected output confirms `code_scanning_default_setup` is `"disabled"`.

### Step 3 — Delete the Configuration

```bash
gh api --method DELETE /orgs/$ORG/code-security/configurations/$CONFIG_ID
# Returns 204 No Content on success (no output)
```

Verify deletion:
```bash
gh api /orgs/$ORG/code-security/configurations/$CONFIG_ID 2>&1
# Returns: {"message":"No code security configuration found for id 259607","status":"404"}
```

### curl Equivalent (all three steps)

```bash
TOKEN=$(gh auth token)
ORG="OrgYesSAML-EntYesSAML"

# Create
CONFIG_ID=$(curl -s -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/vnd.github+json" \
  -H "X-GitHub-Api-Version: 2022-11-28" \
  -H "Content-Type: application/json" \
  "https://api.github.com/orgs/$ORG/code-security/configurations" \
  -d '{
    "name": "viasat-ghas-no-codescan",
    "description": "GHAS fully enabled except code scanning and AI detection",
    "advanced_security": "enabled",
    "secret_scanning": "enabled",
    "secret_scanning_push_protection": "enabled",
    "secret_scanning_validity_checks": "enabled",
    "secret_scanning_generic_secrets": "enabled",
    "dependency_graph": "enabled",
    "dependabot_alerts": "enabled",
    "dependabot_security_updates": "enabled",
    "private_vulnerability_reporting": "enabled",
    "enforcement": "unenforced"
  }' | jq -r '.id')

echo "Created config ID: $CONFIG_ID"

# Verify
curl -s \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/vnd.github+json" \
  -H "X-GitHub-Api-Version: 2022-11-28" \
  "https://api.github.com/orgs/$ORG/code-security/configurations/$CONFIG_ID" \
  | jq '{id, name, code_scanning_default_setup}'

# Delete
curl -s -X DELETE \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/vnd.github+json" \
  -H "X-GitHub-Api-Version: 2022-11-28" \
  "https://api.github.com/orgs/$ORG/code-security/configurations/$CONFIG_ID"
# 204 No Content = success
```

---

## Organization Code Security Configuration API

### List All Configurations

```bash
gh api /orgs/{org}/code-security/configurations

# With curl:
curl -s \
  -H "Authorization: Bearer $GITHUB_TOKEN" \
  -H "Accept: application/vnd.github+json" \
  -H "X-GitHub-Api-Version: 2022-11-28" \
  "https://api.github.com/orgs/OrgYesSAML-EntYesSAML/code-security/configurations"
```

### Get a Specific Configuration

```bash
# Configuration ID 259206 from:
# https://github.com/organizations/OrgYesSAML-EntYesSAML/settings/security_products/configurations/edit/259206

gh api /orgs/OrgYesSAML-EntYesSAML/code-security/configurations/259206

# With curl:
curl -s \
  -H "Authorization: Bearer $GITHUB_TOKEN" \
  -H "Accept: application/vnd.github+json" \
  -H "X-GitHub-Api-Version: 2022-11-28" \
  "https://api.github.com/orgs/OrgYesSAML-EntYesSAML/code-security/configurations/259206"
```

### Create a Configuration

```bash
gh api --method POST /orgs/OrgYesSAML-EntYesSAML/code-security/configurations \
  --field name="Viasat GHAS Policy" \
  --field description="Standard Viasat GHAS enablement policy" \
  --field advanced_security="enabled" \
  --field secret_scanning="enabled" \
  --field secret_scanning_push_protection="enabled" \
  --field secret_scanning_validity_checks="enabled" \
  --field secret_scanning_generic_secrets="enabled" \
  --field secret_scanning_ai_detection="enabled" \
  --field dependency_graph="enabled" \
  --field dependabot_alerts="enabled" \
  --field dependabot_security_updates="enabled" \
  --field code_scanning_default_setup="enabled" \
  --field private_vulnerability_reporting="enabled" \
  --field enforcement="unenforced"

# With curl:
curl -s -X POST \
  -H "Authorization: Bearer $GITHUB_TOKEN" \
  -H "Accept: application/vnd.github+json" \
  -H "X-GitHub-Api-Version: 2022-11-28" \
  -H "Content-Type: application/json" \
  "https://api.github.com/orgs/OrgYesSAML-EntYesSAML/code-security/configurations" \
  -d '{
    "name": "Viasat GHAS Policy",
    "description": "Standard Viasat GHAS enablement policy",
    "advanced_security": "enabled",
    "secret_scanning": "enabled",
    "secret_scanning_push_protection": "enabled",
    "secret_scanning_validity_checks": "enabled",
    "secret_scanning_generic_secrets": "enabled",
    "secret_scanning_ai_detection": "enabled",
    "dependency_graph": "enabled",
    "dependabot_alerts": "enabled",
    "dependabot_security_updates": "enabled",
    "code_scanning_default_setup": "enabled",
    "private_vulnerability_reporting": "enabled",
    "enforcement": "unenforced"
  }'
```

### Update a Configuration (PATCH)

```bash
gh api --method PATCH /orgs/OrgYesSAML-EntYesSAML/code-security/configurations/259206 \
  --field secret_scanning_push_protection="enabled" \
  --field enforcement="enforced"

# With curl:
curl -s -X PATCH \
  -H "Authorization: Bearer $GITHUB_TOKEN" \
  -H "Accept: application/vnd.github+json" \
  -H "X-GitHub-Api-Version: 2022-11-28" \
  -H "Content-Type: application/json" \
  "https://api.github.com/orgs/OrgYesSAML-EntYesSAML/code-security/configurations/259206" \
  -d '{"secret_scanning_push_protection": "enabled", "enforcement": "enforced"}'
```

---

## Attach Configuration to Repositories (ENABLE for org)

### Enable for ALL Repositories

```bash
# scope=all applies to every repo in the org, overriding existing configs
gh api --method POST \
  /orgs/OrgYesSAML-EntYesSAML/code-security/configurations/259206/attach \
  --field scope="all"

# With curl:
curl -s -X POST \
  -H "Authorization: Bearer $GITHUB_TOKEN" \
  -H "Accept: application/vnd.github+json" \
  -H "X-GitHub-Api-Version: 2022-11-28" \
  -H "Content-Type: application/json" \
  "https://api.github.com/orgs/OrgYesSAML-EntYesSAML/code-security/configurations/259206/attach" \
  -d '{"scope": "all"}'
# Returns 202 Accepted — attach runs asynchronously
```

### Enable Only for Repos Without an Existing Config

```bash
gh api --method POST \
  /orgs/OrgYesSAML-EntYesSAML/code-security/configurations/259206/attach \
  --field scope="all_without_configurations"
```

### Enable for Specific Repos Only

```bash
gh api --method POST \
  /orgs/OrgYesSAML-EntYesSAML/code-security/configurations/259206/attach \
  --field scope="selected" \
  -f "selected_repository_ids[]=123456789" \
  -f "selected_repository_ids[]=987654321"
```

### Enable for Public Repos Only

```bash
gh api --method POST \
  /orgs/OrgYesSAML-EntYesSAML/code-security/configurations/259206/attach \
  --field scope="public"
```

### Enable for Private + Internal Repos Only

```bash
gh api --method POST \
  /orgs/OrgYesSAML-EntYesSAML/code-security/configurations/259206/attach \
  --field scope="private_or_internal"
```

---

## Set as Default for New Repositories

```bash
# new repos get this config automatically
gh api --method PUT \
  /orgs/OrgYesSAML-EntYesSAML/code-security/configurations/259206/defaults \
  --field default_for_new_repos="all"

# With curl:
curl -s -X PUT \
  -H "Authorization: Bearer $GITHUB_TOKEN" \
  -H "Accept: application/vnd.github+json" \
  -H "X-GitHub-Api-Version: 2022-11-28" \
  -H "Content-Type: application/json" \
  "https://api.github.com/orgs/OrgYesSAML-EntYesSAML/code-security/configurations/259206/defaults" \
  -d '{"default_for_new_repos": "all"}'
# Options: "all", "none", "private_and_internal", "public"
```

### Check Current Default

```bash
gh api /orgs/OrgYesSAML-EntYesSAML/code-security/configurations/defaults
```

---

## Disable / Detach Configuration from Repositories

```bash
# Detach from specific repos (max 250 per call)
gh api --method DELETE \
  /orgs/OrgYesSAML-EntYesSAML/code-security/configurations/detach \
  -f "selected_repository_ids[]=123456789"

# With curl:
curl -s -X DELETE \
  -H "Authorization: Bearer $GITHUB_TOKEN" \
  -H "Accept: application/vnd.github+json" \
  -H "X-GitHub-Api-Version: 2022-11-28" \
  -H "Content-Type: application/json" \
  "https://api.github.com/orgs/OrgYesSAML-EntYesSAML/code-security/configurations/detach" \
  -d '{"selected_repository_ids": [123456789, 987654321]}'
```

### Delete a Configuration

```bash
gh api --method DELETE \
  /orgs/OrgYesSAML-EntYesSAML/code-security/configurations/259206
# Returns 204 No Content on success
```

---

## List Repositories Attached to a Configuration

```bash
gh api /orgs/OrgYesSAML-EntYesSAML/code-security/configurations/259206/repositories

# Filter by attachment status: attached, enforced, failed
gh api "/orgs/OrgYesSAML-EntYesSAML/code-security/configurations/259206/repositories?status=failed"
```

## Get Config Attached to a Specific Repo

```bash
gh api /repos/OrgYesSAML-EntYesSAML/my-repo/code-security-configuration
# Returns 204 if no config is attached
```

---

## Configuration Field Reference

| Field | Values | Description |
|-------|--------|-------------|
| `advanced_security` | `enabled`, `disabled` | Master GHAS switch |
| `secret_scanning` | `enabled`, `disabled`, `not_set` | Secret scanning alerts |
| `secret_scanning_push_protection` | `enabled`, `disabled`, `not_set` | Block pushes containing secrets |
| `secret_scanning_validity_checks` | `enabled`, `disabled`, `not_set` | Validate secrets with providers |
| `secret_scanning_generic_secrets` | `enabled`, `disabled`, `not_set` | Generic pattern secret detection |
| `secret_scanning_ai_detection` | `enabled`, `disabled`, `not_set` | AI-detected secrets |
| `dependency_graph` | `enabled`, `disabled`, `not_set` | Dependency graph + license info |
| `dependabot_alerts` | `enabled`, `disabled`, `not_set` | Vulnerability alerts |
| `dependabot_security_updates` | `enabled`, `disabled`, `not_set` | Auto Dependabot PRs |
| `code_scanning_default_setup` | `enabled`, `disabled`, `not_set` | CodeQL default setup |
| `private_vulnerability_reporting` | `enabled`, `disabled`, `not_set` | Community private vuln reporting |
| `enforcement` | `enforced`, `unenforced` | Whether repos can override settings |

### Code Scanning Runner Options

```json
{
  "code_scanning_default_setup": "enabled",
  "code_scanning_default_setup_options": {
    "runner_type": "labeled",
    "runner_label": "code-scanning"
  }
}
```

---

## Current Viasat Policy (Configuration ID 259206)

Settings from `OrgYesSAML-EntYesSAML` configuration:

| Feature | Setting |
|---------|---------|
| Secret scanning alerts | Enabled |
| Validity checks | Enabled |
| Extended metadata | Enabled |
| Generic patterns | Enabled |
| AI-detected secrets | Enabled |
| Push protection | Enabled |
| Bypass privileges | Not set |
| Prevent direct alert dismissals | Not set |
| Code scanning default setup | Enabled |
| Runner type | Labeled (`code-scanning`) |
| Private vulnerability reporting | Not set |
| Dependency graph | Enabled |
| Auto dependency submission | Enabled |
| Dependabot alerts | Enabled |
| Security updates (auto PRs) | Enabled |
| Malware alerts | Enabled |
| Prevent direct Dependabot dismissals | Not set |
| Private vulnerability reporting | Enabled |

---

## Full Workflow: Apply Policy to All Repos in an Org

```bash
#!/usr/bin/env bash
set -euo pipefail

ORG="OrgYesSAML-EntYesSAML"
CONFIG_ID="259206"  # from URL: /settings/security_products/configurations/edit/{id}

# 1. Verify auth (must have write:org + SAML authorized)
gh auth status

# 2. Confirm config exists
gh api /orgs/$ORG/code-security/configurations/$CONFIG_ID | jq '{id, name, enforcement}'

# 3. Attach to ALL repos (async — returns 202)
gh api --method POST \
  /orgs/$ORG/code-security/configurations/$CONFIG_ID/attach \
  --field scope="all"

# 4. Set as default for new repos
gh api --method PUT \
  /orgs/$ORG/code-security/configurations/$CONFIG_ID/defaults \
  --field default_for_new_repos="all"

# 5. Poll attachment status (check for failures)
sleep 30
gh api "/orgs/$ORG/code-security/configurations/$CONFIG_ID/repositories?status=failed" | \
  jq '.[] | {repo: .repository.full_name, status}'
```

---

## Testing with MCP Tools

When using Claude Code with the `github.com-personal` or `github.com-viasat` MCP, the underlying `gh` token is used. For SAML orgs, standard MCP GitHub tools (list_issues, search_code, etc.) will still work, but security configuration endpoints require explicit SAML token authorization as described above. Use `gh api` calls directly for GHAS management.

---

## References

- [GitHub REST API — Code Security Configurations](https://docs.github.com/en/rest/code-security/configurations)
- [Managing security for all repositories in an organization](https://docs.github.com/en/code-security/securing-your-organization/managing-the-security-of-your-organization/managing-security-configurations-for-all-repositories-in-your-organization)
- [Authenticating with SAML SSO](https://docs.github.com/en/authentication/authenticating-with-saml-single-sign-on)
- [Test org: github.com/OrgYesSAML-EntYesSAML](https://github.com/OrgYesSAML-EntYesSAML)
