# Plan: Consolidate pre-LookinGlass action mirrors into the `github` org ()

Execution plan for [](https://<jira-host>/browse/). The living inventory
this plan operates on is [`docs/EXTERNAL-MIRROR-ACTIONS.md`](./EXTERNAL-MIRROR-ACTIONS.md); the
rules it follows are in
[`skills/vionix-github-platform/SKILL.md`](../skills/vionix-github-platform/SKILL.md).

## Problem

Before the Vionix LookinGlass project existed, github.com actions were mirrored ad hoc as
standalone repos under `vionix`. Per  those older mirrors are
unmaintained, carry stale references, are scanned by GHAS/Dependabot and accumulate open CVEs
(dragging down the Vionix org security posture), and several are not used at all. They must be
consolidated into LookinGlass-managed mirrors under the GHES org `github` (naming:
`github/UPSTREAM_ORG-UPSTREAM_REPO`), and the old repos removed — with one hard rule (the Jira
**BIG NOTE**): a repo referenced outside our organization must NEVER be deleted; it must be
archived and recorded in an `ARCHIVED.md` at the root of this workflows repo.

## Current state (findings)

Snapshot taken on repo `main` @ `cb5fb79` (2026-07-04):

- `.github/workflows/` — reusable workflows (used by our team and other enterprise orgs)
- `actions/` — reusable actions (categories: ai, build, diffnow, docker, github, messaging,
  network, oauth, platform, secrets)
- `products/` — product suites `lookinglass/` and `lift/` (used by our org and other orgs)
- `skills/`, `docs/`, `ops/`, `platform/`, `problem-matchers/`, `resolver/`

### Mirror inventory in the org

- 55 repos in `vionix` have a "Mirror from …" style description (none
  archived at snapshot time).
- At least 6 more referenced repos are forks/mirrors whose description says "forked from …"
  instead of "mirror" (`technote-space-workflow-conclusion-action`,
  `wearerequired-slack-messaging-action`, `stefanzweifel-git-auto-commit-action`,
  `anchore-sbom-action`, `github-mirror-repo-sync-action`, `poseidon-wait-for-status-checks`
  (no description)). A complete inventory pass must also match "fork" descriptions.

### Category A — already consolidated (referenced as `github/*` here)

19 distinct LookinGlass mirrors are already referenced, e.g. `docker/login-action`,
`wearerequired/slack-messaging-action`, `marocchino/sticky-pull-request-comment`,
`step-security/harden-runner`, `stefanzweifel/git-auto-commit-action`,
`github/codeql-action/*`, `pozil/auto-assign-issue@v1.4.0`, etc.
Full table: [`EXTERNAL-MIRROR-ACTIONS.md` §1](./EXTERNAL-MIRROR-ACTIONS.md#1-actions-already-consolidated--referenced-via-the-github-org).

### Category B — pre-LookinGlass mirrors STILL referenced in this repo (must move)

With `github` org mirror status (exact `file:line` references in
[`EXTERNAL-MIRROR-ACTIONS.md` §2](./EXTERNAL-MIRROR-ACTIONS.md#2-local-mirrors-still-referenced-by-this-repo--must-move-to-the-github-org)):

- `zentered-issue-forms-body-parser-action@v1.4.5` — MISSING — 2 refs (products/lookinglass)
- `technote-space-workflow-conclusion-action@45ce8e0` — MISSING — 3 refs (reusable workflows)
- `wearerequired-slack-messaging-action@v3.0.0` — EXISTS — 2 refs (actions/messaging)
- `marocchino-sticky-pull-request-comment-action@v2` — EXISTS — 2 refs (actions/docker)
- `anchore-sbom-action@v0.17.8` — EXISTS — 2 refs (reusable workflows)
- `stefanzweifel-git-auto-commit-action@v5.1.0` — EXISTS — 1 ref (products/lookinglass)
- `wechuli-allcheckspassed@v2.1.0` — EXISTS — 1 ref (actions/github)
- `qoomon-actions--context@v4` — MISSING — 1 ref (actions/github)
- `marocchino-validate-dependabot@abdf90a` — MISSING — 1 ref (reusable workflows)
- `benc-uk-workflow-dispatch@v1.2.4` — MISSING — 1 ref (products/lookinglass)
- `8BitJonny-gh-get-current-pr-action@3.0.0` — MISSING — 1 ref (reusable workflows); duplicate
  org mirrors exist (`8BitJonny-gh-get-current-pr-action` AND `8BitJonny-gh-get-current-pr`)
- `theztefan-ghas-metrics-report@main` — MISSING, CUSTOMIZED fork branch — 2 refs
- `poseidon-wait-for-status-checks@main` — EXISTS but ours pins a CUSTOM branch — 2 refs

### Category C — stale direct upstream refs duplicating existing mirrors

- `docker/bake-action@3fc70e1` at `.github/workflows/docker-compose-devsecops-workflow.yaml:730`
  (same SHA already used via `docker/bake-action`)
- `docker/login-action@v3.6.0` at `.github/workflows/vionix-test-fetch-image-from-pr.yaml:191`
  (mirror `docker/login-action` exists)

### Category D — special cases (not plain mirrors)

- `github-mirror-repo-sync-action@main` (fork of `repo-sync/github-sync`) — platform
  infrastructure used by `vionix-github-sync-repository-workflow.yaml:112` (the LookinGlass sync
  engine itself); decide: keep as internal fork or LookinGlass-mirror it.
- `vionix-action-prisma@develop` — internal action, repo ALREADY archived, still
  referenced at `docker-compose-devsecops-lambdas-workflow.yaml:914`; candidate to fold into
  `actions/docker/` here.
- `devsecops-client-runtime-twistcli@main` — internal runtime repo (not a mirror), referenced at
  `docker-compose-devsecops-check-workflow.yaml:257`; out of mirror scope.
- `docker-login-action-test` — junk "Mirror test" repo; delete after usage check.
- Customized forks pinned to `viasat/main` (`theztefan-ghas-metrics-report`,
  `poseidon-wait-for-status-checks`): LookinGlass mirrors track upstream only, so either
  upstream the customization, or keep the fork (documented) — cannot be blindly swapped.

### Category E — org mirrors NOT referenced by this repo (47 repos)

Remaining mirrors from the 55-repo inventory (e.g. `actions-cache`, `docker-build-push-action`,
`peter-evans-*`, `rhysd-actionlint-action`, `jfrog-setup-jfrog-cli`, `astral-sh-setup-uv`, …)
need the org-wide usage cross-reference before any delete/archive decision. Full list:
[`EXTERNAL-MIRROR-ACTIONS.md` §3](./EXTERNAL-MIRROR-ACTIONS.md#3-local-mirror-repos-not-referenced-by-this-repo-pending-usage-cross-reference).

### Category F — references from `vionix-devsecops-apps` ()

The GHAS management app repo also consumes pre-LookinGlass mirrors
([`EXTERNAL-MIRROR-ACTIONS.md` §2.3](./EXTERNAL-MIRROR-ACTIONS.md#23-references-from-vionix-devsecops-apps-ssee-22994)):
`stefanzweifel-git-auto-commit-action` (19 refs, mirror EXISTS),
`marocchino-sticky-pull-request-comment-action` (1 ref, mirror EXISTS), plus `actions/checkout`
(12 refs, standardize on bundled `actions/checkout`). No new LookinGlass requests are needed for
the app repo — both mirrors already exist in the `github` org.

## Proposed changes (passes)

### Pass 0 — documentation + rules ✅ done

- `skills/vionix-github-platform/SKILL.md`: repo layout (reusable workflows / reusable actions /
  products), mirror history pre-LookinGlass, consolidation rules, and the BIG NOTE archive rules.
- `docs/EXTERNAL-MIRROR-ACTIONS.md`: the record of Category A (already on `github` org) and
  Category B (still local, MUST move), plus C/D/E and the handling rules.
- This plan file.

Landed on `main` as `60c567a` (this file follows in its own commit).

### Pass 1 — file LookinGlass mirror requests (`github-lookinglass` skill)

For Category B mirrors MISSING in the `github` org: `zentered/issue-forms-body-parser`,
`technote-space/workflow-conclusion-action`, `qoomon/actions--context`,
`marocchino/validate-dependabot`, `benc-uk/workflow-dispatch`, `8BitJonny/gh-get-current-pr`.
Use the upstream URL from each repo About + the referencing file as Primary Usecase Url.

### Pass 2 — reference swaps, one PR per kind (per Jira isolation rule)

Sequential PRs, rebasing each on the previous to avoid conflicts:

1. PR 1 "GitHub Reusable Workflows": swap refs under `.github/workflows/` (incl. Category C
   stale upstream dupes).
2. PR 2 "GitHub Reusable Actions": swap refs under `actions/`.
3. PR 3 "Vionix Products": swap refs under `products/`.

Pin swapped refs to the mirrored tag/SHA equivalents (e.g. `github/anchore-sbom-action@v0.17.8`).

### Pass 3 — org-wide usage cross-reference (BIG NOTE gate)

For every repo in the full mirror/fork inventory: search GHES code references outside
`vionix` (e.g. `gh api 'search/code?q=…'` and org-by-org checks, especially
`github`, `Mobility-Engineering`). Classify each mirror: used-externally /
used-internally-only / unused. Record the evidence in `EXTERNAL-MIRROR-ACTIONS.md`.

### Pass 4 — retire old mirrors

- Used externally → set repo to **Archived** (NEVER delete) and record it in `ARCHIVED.md` at
  this repo's root.
- Internal-only → after Pass 2 merges, delete the repo (like
  `Viasat/pozil-auto-assign-issue` already was).
- Unused → delete after the Pass 3 evidence is recorded in `docs/EXTERNAL-MIRROR-ACTIONS.md`.
- Special cases from Category D resolved individually (prisma → fold into `actions/`,
  sync-action decision, `viasat/main` forks upstreamed or kept as archived forks).

### Pass 5 — `ghes-ghas-enabler` product integration ()

Decommission [`vionix-devsecops-apps`](https://<git-host>/Viasat/vionix-devsecops-apps)
by integrating it as the `products/ghes-ghas-enabler` product
([capability map](../products/ghes-ghas-enabler/README.md)):

1. **First pass (mirrors, Category F):** on the app repo branch `feature/vionix-product`, point
   every mirrored action to the LookinGlass `github/*` mirrors (both already exist — no new
   LookinGlass requests needed) and standardize `actions/checkout` on the bundled
   `actions/checkout`.
2. **Extraction:** implement the `manage-*` actions under `products/ghes-ghas-enabler/` on this
   repo's branch `feature//decommission-by-integrating-app`, one capability at a time
   (onboarding, offboarding, records, scheduling, users, app, connectors, platform).
3. **Composition:** rewrite each app workflow as a thin `workflow_call`/`workflow_dispatch`
   wrapper composing the product actions; `-dev`/`-prd` flavors stay as thin scheduled callers.
4. **Retirement:** when all workflows are compositions, the app repo keeps only CI/tests and the
   `auditor/` TUI until those are relocated, then follows the Pass 4 retirement rules.

## Verification

- Pass 0: markdown renders; only the documentation files staged; commits on `main`.
- Passes 1-4: after each swap PR, run the repo lint workflows (actionlint/yamllint already exist
  as workflows) and the `vionix-github-workflows-verify-remote-tests.yaml` suite; confirm
  Dependabot/GHAS alert counts drop after deletions/archival.
