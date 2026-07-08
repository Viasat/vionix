# manage-records/orchestrator/orchestrate

Source workflow: [`vionix-platform-record-orchestrator.yml`](https://<git-host>/Viasat/vionix-devsecops-apps/blob/main/.github/workflows/vionix-platform-record-orchestrator.yml)

Orchestrates record requests, fanning out to the lifecycle actions (create/update/enrich/delete).

Status: scaffold only () — the `action.yaml` will be extracted from the source workflow
so the app workflow becomes a thin composition of this action.
