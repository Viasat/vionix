# GitHub Sync

A GitHub Action for syncing the current repository using **force push**. Forked from https://github.com/repo-sync/github-sync to support Github Enterprise.

## Features
 * Sync branches between two GitHub Enterprise and Github.com
 * Support syncing tags.

## Usage

Create a personal access token and add to repository's secret as `PAT`.

## Working Version

* Copy the workflow from https://<git-host>/Viasat/update-mirrored-actions if you need to update a large number of github repos.

### GitHub Actions

```yaml
# File: .github/workflows/repo-sync.yml

on:
  schedule:
    # https://crontab.guru/#0_4_*_*_2 At 04:00 on Tuesday.
    - cron: '0 8 * * 2'
  workflow_dispatch:

jobs:
  repo-sync:
    permissions:
      contents: write  # <--- allows to write in the repo

    runs-on: devsecops

    steps:
    - name: repo-sync
      uses: Viasat/repo-sync-github-sync-action@main
      with:
        # Github Enterprise org/repo from https://<git-host>
        target_repo: org/repo
        
        # The github.com repository from the mirror
        source_repo: https://github.com/org/repo
        
        # The PAT with write permissions to the repo
        github_token: ${{ secrets.PAT }}

        # To sync all tags. Useful when mirroring where tags are important such as Github Actions, Golang repos
        sync_tags: "true"
```

This will force sync ALL branches to match source repo. Branches that are created only in the destination repo will not be affected but all the other branches will be *hard reset* to match source repo. ⚠️ This does mean if upstream ever creates a branch that shares the name, your changes will be gone.
