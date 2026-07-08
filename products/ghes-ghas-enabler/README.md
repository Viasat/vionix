# Product: GHES GHAS Enabler

GHAS (GitHub Advanced Security) management for GitHub Enterprise organizations: onboarding and
offboarding orgs into GHAS, maintaining platform records, schedulers, user-input propagation,
GitHub App state management, and GHAS connector refreshes.

This product consolidates the application repository
[`Viasat/vionix-devsecops-apps`](https://<git-host>/Viasat/vionix-devsecops-apps),
which was created **before** the `products/` concept existed in this platform repo. Per
[](https://<jira-host>/browse/) the app repo is being decommissioned by
integration: every GitHub workflow there must become a thin **composition of GitHub actions**
defined under `products/ghes-ghas-enabler/` (the same convention as
[`products/lookinglass/`](../lookinglass/) `manage-*` suites).

- App repo integration branch: `feature/vionix-product`
- This repo integration branch: `feature//decommission-by-integrating-app`
- Mirror consolidation record: [`docs/EXTERNAL-MIRROR-ACTIONS.md`](../../docs/EXTERNAL-MIRROR-ACTIONS.md)

## Capability map (workflows → product actions)

Classification of every workflow in `vionix-devsecops-apps/.github/workflows` (snapshot
`origin/main @ 6a23668`):

| App workflow | Capability | Target action (`products/ghes-ghas-enabler/…`) |
|---|---|---|
| `vionix-ghas-onboardings-recorder-workflow.yaml` | Record a GHAS onboarding request (org + app installation) | `manage-onboarding/recorder/record` |
| `vionix-ghas-onboardings-processor-workflow.yaml` | Process pending GHAS onboardings | `manage-onboarding/processor/process` |
| `process-onboardings-cronjob-dev.yaml` / `process-onboardings-cronjob-prd.yaml` | Scheduled onboarding processing per env | thin callers of `manage-onboarding/processor/process` |
| `vionix-ghas-offboardings-workflow.yaml` | Process GHAS offboardings | `manage-offboarding/processor/process` |
| `vionix-platform-record-create.yml` | Create platform record | `manage-records/lifecycle/create` |
| `vionix-platform-record-update.yml` | Update platform record | `manage-records/lifecycle/update` |
| `vionix-platform-record-enrich.yml` | Enrich record (LeanIX doc, Scorecard product) | `manage-records/lifecycle/enrich` |
| `vionix-platform-record-delete.yml` | Delete platform record | `manage-records/lifecycle/delete` |
| `vionix-platform-record-orchestrator.yml` | Orchestrate record requests (create/update/enrich/delete fan-out) | `manage-records/orchestrator/orchestrate` |
| `vionix-ghas-record-updater.yaml` | Update GHAS state in records | `manage-records/updater/update` |
| `vionix-platform-record-scheduler.yaml` | Schedule record refresh batches | `manage-records/scheduler/schedule` |
| `vionix-ghas-scheduler.yaml` | GHAS scan/enablement scheduler | `manage-scheduling/scheduler/run` |
| `vionix-ghas-scheduler-dev.yaml` / `vionix-ghas-scheduler-prd.yaml` | Scheduled runs per env | thin callers of `manage-scheduling/scheduler/run` |
| `vionix-ghas-user-input.yaml` | Apply user input/attestation for one org | `manage-users/input/apply` |
| `vionix-ghas-user-input-all-orgs.yaml` | Apply user input across all orgs | `manage-users/input/apply-all-orgs` |
| `vionix-ghas-app-state-updater.yaml` | Change GitHub App state for an org | `manage-app/state/update` |
| `vionix-platform-refresher-workflow.yml` | Refresh + run GHAS connectors | `manage-connectors/refresher/refresh` |
| `vionix-platform-refresher-workflow-dev.yml` / `-prd.yml` | Scheduled refreshes per env | thin callers of `manage-connectors/refresher/refresh` |
| `check-rate-limit.yaml` | Rate-limit guard for API-heavy jobs | `manage-platform/rate-limit/check` |

Stays in the app repo (not product capabilities): `vionix-devsecops-github-actions-check-workflow.yaml`
(repo CI linter), `test-stub.yaml` and `tests/` (test harness), `auditor/` (Python TUI app).

## Directory conventions

Same as `products/lookinglass`: `manage-<capability>/<domain>/<action>/action.yaml`, referenced as:

```yaml
uses: Viasat/vionix/products/ghes-ghas-enabler/manage-onboarding/processor/process@main
```

Each action directory in this scaffold contains a README stub describing the capability to be
extracted from the source workflow. The `action.yaml` implementations land in follow-up passes.

## Migration rules ()

1. **First pass — LookinGlass mirrors:** every mirrored action referenced by the app repo MUST
   point to the LookinGlass `github/*` mirror (see
   [`docs/EXTERNAL-MIRROR-ACTIONS.md`](../../docs/EXTERNAL-MIRROR-ACTIONS.md) §2.3):
   - `stefanzweifel/git-auto-commit-action@v5.1.0|v4.16.0` →
     `stefanzweifel/git-auto-commit-action` (19 refs)
   - `marocchino/sticky-pull-request-comment@v2.9.1` →
     `marocchino/sticky-pull-request-comment` (1 ref)
   - `actions/checkout@v3.5.3` → standardize on the bundled `actions/checkout` (12 refs)
2. **Composition:** each app workflow becomes a thin `workflow_call`/`workflow_dispatch` wrapper
   whose steps `uses:` the product actions above — no inline business logic left in the app repo.
3. **Env flavors:** `-dev`/`-prd` workflows remain thin callers passing `env` inputs; schedules
   stay in the app repo until ownership of the cron triggers moves.
4. **Internal tools are not mirrors:** `Viasat/platform-shield-cli` and
   `Viasat/viasat-ghas-github-processor` are internal implementations invoked
   by these actions; they are consolidated separately (not via LookinGlass).
5. Reference swaps and extraction land as separate PRs per capability, rebased sequentially, per
   the [`vionix-github-platform` skill](../../skills/vionix-github-platform/SKILL.md).
