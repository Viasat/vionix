# manage-platform/rate-limit/check

Source workflow: [`check-rate-limit.yaml`](https://<git-host>/Viasat/vionix-devsecops-apps/blob/main/.github/workflows/check-rate-limit.yaml)

Rate-limit guard: exposes nearRateLimit so API-heavy jobs can back off before exhausting the token quota.

Status: scaffold only () — the `action.yaml` will be extracted from the source workflow
so the app workflow becomes a thin composition of this action.
