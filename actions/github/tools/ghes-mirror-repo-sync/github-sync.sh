#!/bin/sh

set -e

REPO=$1
UPSTREAM_REPO=$2

if [[ -z "$REPO" ]]; then
  echo "Missing REPO"
  exit 1
fi


if [[ -z "$UPSTREAM_REPO" ]]; then
  echo "Missing UPSTREAM_REPO"
  exit 1
fi

GITHUB_DOMAIN=$(echo ${GITHUB_SERVER_URL} | awk -F"https://" '{ print $2 }')

echo "REPO=$REPO"
echo "UPSTREAM_REPO=$UPSTREAM_REPO"
echo "GITHUB_DOMAIN=${GITHUB_DOMAIN}"

echo "Cloning https://${GITHUB_DOMAIN}/$REPO for updates"
git clone https://$GITHUB_TOKEN@${GITHUB_DOMAIN}/$REPO repo-update

cd repo-update
echo "Adding upstream $UPSTREAM_REPO"
git remote add upstream "$UPSTREAM_REPO"

echo "Fetching upstream"
git fetch upstream

echo "Remote status"
git remote --verbose

# Update all branches
echo "Pushing all branches from upstream"
for branch in $(git branch -r | grep 'upstream/' | grep -v 'HEAD'); do
    b=${branch#upstream/}
    git checkout -B "$b" "$branch"
done

# First push branches
echo "Pushing changings from tmp_upstream to origin"
git push --progress origin 'refs/remotes/upstream/*:refs/heads/*' --force 2>&1 | tee branches.txt

echo "## 🌿 Branches Sync" >> $GITHUB_STEP_SUMMARY 
echo '```' >> $GITHUB_STEP_SUMMARY
cat branches.txt >> $GITHUB_STEP_SUMMARY
echo '```' >> $GITHUB_STEP_SUMMARY

# Pull all tags always
echo "Force syncing all tags"
git tag -d $(git tag -l) > /dev/null
git fetch upstream --tags
git push --progress origin --tags --force 2>&1 | tee tags.txt

echo "## 🏷️ Updated tags" >> $GITHUB_STEP_SUMMARY 
echo '```' >> $GITHUB_STEP_SUMMARY
cat tags.txt >> $GITHUB_STEP_SUMMARY
echo '```' >> $GITHUB_STEP_SUMMARY

# return the output
UPDATES=$(sh -c "/github-tags-drift-detector.sh")
echo "Retrieved updates: '${UPDATES}'"
SYNCED_BRANCHES=$(echo ${UPDATES} | jq -c '.branchesSync')
SYNCED_TAGS=$(echo ${UPDATES} | jq -c '.tagsSync')

echo "synced-branches-json=${SYNCED_BRANCHES}" >> $GITHUB_OUTPUT
echo "synced-tags-json=${SYNCED_BRANCHES}" >> $GITHUB_OUTPUT
#### NONE CASE
# {
#   "branchesSync": {
#     "total": 0,
#     "set": []
#   },
#   "tagsSync": {
#     "total": 0,
#     "set": []
#   }
# }
### UPDATES
# {
#   "branchesSync": {
#     "total": 2,
#     "set": [
#       {
#         "name": "HEAD",
#         "sha": "bcfcdd0"
#       },
#       {
#         "name": "main",
#         "sha": "bcfcdd0"
#       }
#     ]
#   },
#   "tagsSync": {
#     "total": 4,
#     "set": [
#       {
#         "name": "v0",
#         "sha": "727a445"
#       },
#       {
#         "name": "v0.5.0",
#         "sha": "727a445"
#       },
#       {
#         "name": "v1.0.0",
#         "sha": "3766d98"
#       },
#       {
#         "name": "v1.0.1",
#         "sha": "f6be202"
#       }
#     ]
#   }
# }
