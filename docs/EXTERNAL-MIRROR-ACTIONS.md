# External Mirror Actions — Consolidation Record ()

Tracking record for [](https://<jira-host>/browse/): replacing and
removing GitHub Action mirrors created under `vionix` **before** the Vionix
LookinGlass product existed. Target state: every upstream `github.com/ORG/REPO` action we use is
a LookinGlass-managed mirror referenced as `github/ORG-REPO@VERSION`.

Rules and procedure: see [`skills/vionix-github-platform/SKILL.md`](../skills/vionix-github-platform/SKILL.md).

Snapshot date: 2026-07-04 (repo `main` @ `cb5fb79`). Regenerate with the commands at the bottom.

## 1. Actions already consolidated — referenced via the `github` org

These LookinGlass mirrors are already referenced by this repository (reference counts from
`git grep 'uses:' HEAD`):

| LookinGlass mirror | Upstream | Refs |
|--------------------|----------|------|
| `docker/login-action` | docker/login-action | 11 |
| `marocchino/sticky-pull-request-comment` | marocchino/sticky-pull-request-comment | 13 |
| `wearerequired/slack-messaging-action` | wearerequired/slack-messaging-action | 10 |
| `step-security/harden-runner` | step-security/harden-runner | 6 |
| `stefanzweifel/git-auto-commit-action` | stefanzweifel/git-auto-commit-action | 4 |
| `github/codeql-action` (`init`, `analyze`, `upload-sarif`) | github/codeql-action | 4 |
| `docker/setup-buildx-action` | docker/setup-buildx-action | 3 |
| `docker/bake-action` | docker/bake-action | 2 |
| `google-github-actions/auth` | google-github-actions/auth | 2 |
| `irongut/CodeCoverageSummary` | irongut/CodeCoverageSummary | 2 |
| `karancode/yamllint-github-action` | karancode/yamllint-github-action | 2 |
| `mszostok/codeowners-validator` | mszostok/codeowners-validator | 2 |
| `GrantBirki/json-yaml-validate` | GrantBirki/json-yaml-validate | 1 |
| `hadolint/hadolint-action` | hadolint/hadolint-action | 1 |
| `pozil/auto-assign-issue` | pozil/auto-assign-issue | 1 |
| `reproio/terraform-j2md` | reproio/terraform-j2md | 1 |
| `tenable/terrascan-action` | tenable/terrascan-action | 1 |
| `test-summary/test-summary-action` | test-summary/action | 1 |
| `Viasat/fetch-ghdotcom-token-action` | viasat/fetch-ghdotcom-token-action | 1 |

## 2. Local mirrors STILL referenced by this repo — MUST move to the `github` org

Every `Viasat/*` mirror/fork below is still referenced here and must be
migrated (LookinGlass request where the mirror is missing, then reference swap):

| Local repo (`Viasat/…`) | Upstream | `github` org mirror | Referenced from |
|---|---|---|---|
| `zentered-issue-forms-body-parser-action@v1.4.5` | zentered/issue-forms-body-parser | ❌ missing — request needed | `products/lookinglass/manage-repo/validate/action.yaml:126`, `products/lookinglass/manage-issue/show-form-event-metadata/action.yaml:10` |
| `technote-space-workflow-conclusion-action@45ce8e0` | technote-space/workflow-conclusion-action | ❌ missing — request needed | `.github/workflows/artifactory-devsecops-workflow.yaml:679`, `.github/workflows/docker-compose-devsecops-lambdas-workflow.yaml:1230`, `.github/workflows/docker-compose-devsecops-workflow.yaml:1192` |
| `wearerequired-slack-messaging-action@v3.0.0` | wearerequired/slack-messaging-action | ✅ `wearerequired/slack-messaging-action` | `actions/messaging/slack-notification/action.yaml:247,256` |
| `marocchino-sticky-pull-request-comment-action@v2` | marocchino/sticky-pull-request-comment | ✅ `marocchino/sticky-pull-request-comment` | `actions/docker/prisma-cloud-scan-reporter/action.yaml:193`, `actions/docker/sbom-reporter/action.yaml:138` |
| `anchore-sbom-action@v0.17.8` | anchore/sbom-action | ✅ `github/anchore-sbom-action` | `.github/workflows/docker-compose-devsecops-workflow.yaml:946,957` |
| `stefanzweifel-git-auto-commit-action@v5.1.0` | stefanzweifel/git-auto-commit-action | ✅ `stefanzweifel/git-auto-commit-action` | `products/lookinglass/manage-records/upsert-entry/action.yaml:308` |
| `wechuli-allcheckspassed@v2.1.0` | wechuli/allcheckspassed | ✅ `github/wechuli-allcheckspassed` | `actions/github/check-runs-synchronized/action.yaml:47` |
| `qoomon-actions--context@v4` | qoomon/actions--context | ❌ missing — request needed | `actions/github/workflow-run-logs-grep/action.yaml:60` |
| `marocchino-validate-dependabot@abdf90a` | marocchino/validate-dependabot | ❌ missing — request needed | `.github/workflows/github-ghas-dependabot-reviews.yaml:143` |
| `benc-uk-workflow-dispatch@v1.2.4` | benc-uk/workflow-dispatch | ❌ missing — request needed | `products/lookinglass/manage-mirror/trigger-sync/action.yaml:52` |
| `8BitJonny-gh-get-current-pr-action@3.0.0` | 8BitJonny/gh-get-current-pr | ❌ missing — request needed (NOTE: duplicate local mirrors `8BitJonny-gh-get-current-pr-action` and `8BitJonny-gh-get-current-pr`) | `.github/workflows/kubernetes-kustomize-devsecops-workflow.yaml:234` |
| `theztefan-ghas-metrics-report@main` | theztefan/ghas-metrics-report | ❌ missing — CUSTOMIZED fork (branch `viasat/main`); upstream the customization or keep as documented fork | `.github/workflows/github-ghas-metrics-workflow.yaml:120,133` |
| `poseidon-wait-for-status-checks@main` | poseidon/wait-for-status-checks | ⚠️ `github/poseidon-wait-for-status-checks` exists, but we pin a CUSTOM branch `viasat/main`; reconcile the customization before swapping | `.github/workflows/github-ghas-dependabot-reviews.yaml:330`, `.github/workflows/vionix-github-workflows-verify-remote-tests.yaml:304` |

### 2.1 Stale direct upstream references (mirror already exists — swap only)

| Direct upstream ref | Replace with | Referenced from |
|---|---|---|
| `docker/bake-action@3fc70e1` | `docker/bake-action@3fc70e1` (same pin already used elsewhere) | `.github/workflows/docker-compose-devsecops-workflow.yaml:730` |
| `docker/login-action@v3.6.0` | `docker/login-action` | `.github/workflows/vionix-test-fetch-image-from-pr.yaml:191` |

### 2.2 Special cases (not plain upstream mirrors)

| Repo | Situation | Handling |
|---|---|---|
| `github-mirror-repo-sync-action@main` (fork of repo-sync/github-sync) | Platform infrastructure: the LookinGlass sync engine itself (`.github/workflows/vionix-github-sync-repository-workflow.yaml:112`) | Decide: keep as internal fork, or LookinGlass-mirror upstream and carry patches |
| `vionix-action-prisma@develop` | Internal action; repo ALREADY archived but still referenced (`.github/workflows/docker-compose-devsecops-lambdas-workflow.yaml:914`) | Fold into `actions/docker/` in this repo, then update the reference |
| `devsecops-client-runtime-twistcli@main` | Internal runtime repo, not a mirror (`.github/workflows/docker-compose-devsecops-check-workflow.yaml:257`) | Out of mirror-consolidation scope |
| `docker-login-action-test` | "Mirror test" junk repo | Delete after the BIG NOTE usage check |

### 2.3 References from `vionix-devsecops-apps` ()

The GHAS management app repo
[`Viasat/vionix-devsecops-apps`](https://<git-host>/Viasat/vionix-devsecops-apps)
(being decommissioned into `products/ghes-ghas-enabler/` — see
[`products/ghes-ghas-enabler/README.md`](../products/ghes-ghas-enabler/README.md)) also references
pre-LookinGlass mirrors. First pass of : swap them to the `github/*` mirrors on the
`feature/vionix-product` branch (snapshot `origin/main @ 6a23668`):

| Reference in the app repo | `github` org mirror | Refs |
|---|---|---|
| `stefanzweifel/git-auto-commit-action@v5.1.0` | ✅ `stefanzweifel/git-auto-commit-action` | 14 |
| `stefanzweifel/git-auto-commit-action@v4.16.0` | ✅ `stefanzweifel/git-auto-commit-action` | 5 |
| `marocchino/sticky-pull-request-comment@v2.9.1` | ✅ `marocchino/sticky-pull-request-comment` | 1 |
| `actions/checkout@v3.5.3` | standardize on bundled `actions/checkout` | 12 |

Already consolidated there: `github/octokit-request-action` (23 refs) and
`github/hashicorp-vault-action` (25 refs across `v2.7.4`/`v3.1.0`/`v3.3.0`). Internal tools that
are NOT mirrors (consolidated separately): `Viasat/platform-shield-cli`
(10 refs) and `Viasat/viasat-ghas-github-processor` (2 refs).

## 3. Local mirror repos NOT referenced by this repo (pending usage cross-reference)

47 mirror-described repos remain in `vionix` with no references from this
repository. Every row still requires the org-wide usage check (BIG NOTE, §5) before retirement.

Status legend: ♻️ = the `github/*` mirror is already in use in this repo (old repo is retire-ready
after the usage check) · ⏳ = pending the usage cross-reference · 🗑 = junk candidate.

| Local repo (`Viasat/…`) | Upstream | Status | Next action |
|---|---|---|---|
| `docker-bake-action` | docker/bake-action | ♻️ swapped here | Usage check → archive or delete |
| `docker-login-action` | docker/login-action | ♻️ swapped here | Usage check → archive or delete |
| `docker-setup-buildx-action` | docker/setup-buildx-action | ♻️ swapped here | Usage check → archive or delete |
| `irongut-CodeCoverageSummary-action` | irongut/CodeCoverageSummary | ♻️ swapped here (`irongut/CodeCoverageSummary`) | Usage check → archive or delete |
| `karancode-yamllint-github-action` | karancode/yamllint-github-action | ♻️ swapped here | Usage check → archive or delete |
| `mszostok-codeowners-validator` | mszostok/codeowners-validator | ♻️ swapped here | Usage check → archive or delete |
| `reproio-terraform-j2md-action` | reproio/terraform-j2md | ♻️ swapped here | Usage check → archive or delete |
| `tenable-terrascan-action` | tenable/terrascan-action | ♻️ swapped here | Usage check → archive or delete |
| `test-summary-action` | test-summary/action | ♻️ swapped here | Usage check → archive or delete |
| `8BitJonny-gh-get-current-pr` | 8BitJonny/gh-get-current-pr | ⏳ pending check | Duplicate of `8BitJonny-gh-get-current-pr-action` (§2): consolidate into one `github/8BitJonny-gh-get-current-pr` mirror, then retire both |
| `actions-cache` | actions/cache | ⏳ pending check | Usage check → archive or delete (bundled `actions/cache` exists) |
| `actions-upload-artifact` | actions/upload-artifact | ⏳ pending check | Usage check → archive or delete (bundled `actions/upload-artifact` exists) |
| `AndreasAugustin-actions-template-sync` | AndreasAugustin/actions-template-sync | ⏳ pending check | Usage check → LookinGlass request if used → archive or delete |
| `andyfeller-issueops-createrepo` | andyfeller/issueops-createrepo | ⏳ pending check | Usage check → LookinGlass request if used → archive or delete |
| `apigee-apigeecli` | apigee/apigeecli | ⏳ pending check | Usage check → LookinGlass request if used → archive or delete |
| `appleboy-docker-ecr-action` | appleboy/docker-ecr-action | ⏳ pending check | Usage check → LookinGlass request if used → archive or delete |
| `astral-sh-setup-uv` | astral-sh/setup-uv | ⏳ pending check | Usage check → LookinGlass request if used → archive or delete |
| `austimkelly-ghas-utils` | austimkelly/ghas-utils | ⏳ pending check | Usage check → LookinGlass request if used → archive or delete |
| `cloudbees-plantuml-github-action` | cloudbees/plantuml-github-action | ⏳ pending check | Usage check → LookinGlass request if used → archive or delete |
| `cloudposse-github-action-validate-codeowners` | cloudposse/github-action-validate-codeowners | ⏳ pending check | Usage check → LookinGlass request if used → archive or delete |
| `cloudposse-github-action-wait-commit-status` | cloudposse/github-action-wait-commit-status | ⏳ pending check | Usage check → LookinGlass request if used → archive or delete |
| `clowdhaus-argo-cd-action` | clowdhaus/argo-cd-action | ⏳ pending check | Usage check → LookinGlass request if used → archive or delete |
| `cosq-network-dotenv-loader` | cosq-network/dotenv-loader | ⏳ pending check | Usage check → LookinGlass request if used → archive or delete |
| `DelineaXPM-dsv-github-action` | DelineaXPM/dsv-github-action | ⏳ pending check | Usage check → LookinGlass request if used → archive or delete |
| `docker-build-push-action` | docker/build-push-action | ⏳ pending check | Usage check → LookinGlass request if used → archive or delete |
| `docker-login-action-test` | (none — "Mirror test") | 🗑 junk test repo | Usage check → delete |
| `fjogeleit-http-request-action` | fjogeleit/http-request-action | ⏳ pending check | Usage check → LookinGlass request if used → archive or delete |
| `greedigoblins-trigger-workflow-and-wait` | greedigoblins/trigger-workflow-and-wait | ⏳ pending check | Same tool lineage as `ultraio-trigger-workflow-and-wait-action`: dedupe into one mirror, then retire |
| `haythem-public-ip-action` | haythem/public-ip | ⏳ pending check | Usage check → LookinGlass request if used → archive or delete |
| `imjohnbo-action-to-mermaid` | imjohnbo/action-to-mermaid | ⏳ pending check | Usage check → LookinGlass request if used → archive or delete |
| `jefflinse-pr-semver-bump` | jefflinse/pr-semver-bump | ⏳ pending check | Usage check → LookinGlass request if used → archive or delete |
| `jfrog-setup-jfrog-cli` | jfrog/setup-jfrog-cli | ⏳ pending check | Usage check → LookinGlass request if used → archive or delete |
| `jurplel-install-qt-action` | jurplel/install-qt-action | ⏳ pending check | Usage check → LookinGlass request if used → archive or delete |
| `kanga333-variable-mapper` | kanga333/variable-mapper | ⏳ pending check | Usage check → LookinGlass request if used → archive or delete |
| `marcellodesales-ghas-utils-actions` | marcellodesales/ghas-utils-actions | ⏳ pending check | Usage check → LookinGlass request if used → archive or delete |
| `merchstack-set-action-dependabot-secret-action` | merchstack/set-action-dependabot-secret | ⏳ pending check | Usage check → LookinGlass request if used → archive or delete |
| `netsparker-Netsparker-Cloud-GitHub-Actions` | netsparker/Netsparker-Cloud-GitHub-Actions | ⏳ pending check | Usage check → LookinGlass request if used → archive or delete |
| `peter-evans-create-or-update-comment-action` | peter-evans/create-or-update-comment | ⏳ pending check | Usage check → LookinGlass request if used → archive or delete |
| `peter-evans-slash-command-dispatch` | peter-evans/slash-command-dispatch | ⏳ pending check | Usage check → LookinGlass request if used → archive or delete |
| `rapidstack-pr-label-semver-action` | rapidstack/pr-label-semver-action | ⏳ pending check | Usage check → LookinGlass request if used → archive or delete |
| `rhysd-actionlint-action` | rhysd/actionlint | ⏳ pending check | Usage check → LookinGlass request if used → archive or delete |
| `robburger-terraform-pr-commenter-action` | robburger/terraform-pr-commenter | ⏳ pending check | Usage check → LookinGlass request if used → archive or delete |
| `step-security-wait-for-secrets` | step-security/wait-for-secrets | ⏳ pending check | Usage check → LookinGlass request if used → archive or delete |
| `suzuki-shunsuke-pinact-action` | suzuki-shunsuke/pinact-action | ⏳ pending check | Usage check → LookinGlass request if used → archive or delete |
| `synopsys-coverity-report-action` | synopsys-sig/coverity-report-output-v7-json | ⏳ pending check | Usage check → LookinGlass request if used → archive or delete |
| `tubone24-update-release-action` | tubone24/update_release | ⏳ pending check | Usage check → LookinGlass request if used → archive or delete |
| `ultraio-trigger-workflow-and-wait-action` | convictional/trigger-workflow-and-wait | ⏳ pending check | Same tool lineage as `greedigoblins-trigger-workflow-and-wait`: dedupe into one mirror, then retire |

## 4. Customized mirrors — `viasat/*` branches

When a mirror repo carries a `viasat/main` branch (generally `viasat/CUSTOMIZATION_BRANCH`), the
mirrored action **required customization for our Vionix implementation**, and we maintain that
branch on top of the upstream code. Upstream syncs do NOT rebase these branches, so:

- Customized mirrors MUST be **flagged to be maintained**: whoever syncs the mirror must know the
  Viasat branch exists and needs to be kept rebased/validated against upstream.
- This applies to ALL GitHub actions mirrored by LookinGlass under the `github` org: any mirror
  with a `viasat/CUSTOMIZATION_BRANCH` MUST be flagged.
- Known customized mirrors today (§2): `theztefan-ghas-metrics-report@main` and
  `poseidon-wait-for-status-checks@main`.
- LookinGlass does not implement this flagging yet. The desired feature — the
  `find-customization` job of the scheduled `vionix-features-sync.yaml` workflow (3×/day,
  Mon–Fri) that scans `github` org mirrors for `viasat/*` branches and adds a
  "Customization Needed" column to `MIRRORS.md` — is specified in
  [ of `github/vionix-lookinglass`](https://<git-host>/github/vionix-lookinglass/blob/main/docs/features/-flag-customized-mirrors.md).

## 5. Retirement rules (BIG NOTE from )

- Used **outside** our organization (visible via the API): **NEVER delete.** Set the repo to
  **Archived** and record it in `ARCHIVED.md` at the root of this repository.
- Used **only internally**: migrate the references (Section 2), then delete the repo
  (`Viasat/pozil-auto-assign-issue` was already retired this way).
- **Unused**: record the search evidence here, then delete.
- Reference swaps land as separate PRs per kind — "GitHub Reusable Workflows"
  (`.github/workflows/`), "GitHub Reusable Actions" (`actions/`), "Vionix Products"
  (`products/`) — one at a time, rebasing each onto the previous.

## 6. Refreshing this record

```bash
# Mirror/fork repos still in the org
GH_HOST=<git-host> gh api --paginate 'orgs/Viasat/repos?per_page=100' \
  --jq '.[] | select((.description // "") | test("mirror|fork"; "i")) | [.name, (.archived|tostring), .description] | @tsv'

# References in this repo (tracked files only)
git grep -n -E 'uses:[[:space:]]*"?(vionix|github)/' HEAD

# External usage check for one mirror (BIG NOTE gate)
GH_HOST=<git-host> gh api 'search/code?q="Viasat/REPO_NAME"+in:file' \
  --jq '.items[].repository.full_name' | sort -u
```
