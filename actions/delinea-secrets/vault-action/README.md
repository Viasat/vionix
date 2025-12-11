# Delinea Squirrel Secrets Action

This composite action authenticates to Delinea (Squirrel) using OAuth2, retrieves secrets by ID, and exports the selected item value(s) to environment variables—similar to `hashicorp/vault-action`.

## Inputs

- `delignea-url`: Base URL for Squirrel, e.g., `https://<vault-host>`
- `method`: Authentication method (currently informational, e.g., `ldap`)
- `credential`: Raw `username:password` string, e.g., `${{ env.SQUIRREL_USERNAME }}:${{ env.SQUIRREL_PASSWORD }}`
- `domain`: Squirrel domain, e.g., `${{ vars.squirrel-domain }}`
- `secrets`: One or more lines with the following format:

```
SECRET_PATH_WITH_ID SECRET_NAME SECRET_ITEM_NAME  | DESIRED_ENV_VAR ;
```

Example:

```
/app/#/secrets/53994 operator-api-token Token  | OPERATOR_API_TOKEN ;
```

- `SECRET_PATH_WITH_ID`: A path containing `/secrets/<id>` (UI path like `/app/#/secrets/53994` is fine; the action extracts the numeric ID).
- `SECRET_NAME`: Informational label (not strictly required for lookup).
- `SECRET_ITEM_NAME`: Item name within the secret; matched by `fieldName` or `slug`, case-sensitive first, then case-insensitive.
- `DESIRED_ENV_VAR`: Name of the environment variable to export.
- Trailing semicolon `;` is supported.

## Behavior

1. Performs OAuth2 Password Grant against:
   ```
   POST {delignea-url}/oauth2/token
   Content-Type: application/x-www-form-urlencoded
   grant_type=password
   username={username}
   password={password}
   domain={domain}
   ```
   Captures `access_token`.

2. For each secret line, extracts the numeric secret ID from the path and calls:
   ```
   GET {delignea-url}/api/v2/secrets/{id}
   Authorization: Bearer {access_token}
   ```

3. Finds the requested item by `fieldName` or `slug` and exports `itemValue` to `GITHUB_ENV` under `DESIRED_ENV_VAR`.

## Example usage

```yaml
jobs:
  test-secrets:
    runs-on: ubuntu-latest
    env:
      SQUIRREL_USERNAME: ${{ secrets.SQUIRREL_USERNAME }}
      SQUIRREL_PASSWORD: ${{ secrets.SQUIRREL_PASSWORD }}
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Retrieve test secret for testing
        uses: <your-org>/vault-action@v1
        with:
          delignea-url: https://<vault-host>
          method: ldap
          credential: ${{ env.SQUIRREL_USERNAME }}:${{ env.SQUIRREL_PASSWORD }}
          domain: ${{ vars.squirrel-domain }}
          secrets: |
            /app/#/secrets/43142 shield-ghas-jira-token Token  | OPERATOR_API_TOKEN ;

      - name: Use secret
        run: |
          echo "OPERATOR_API_TOKEN=${OPERATOR_API_TOKEN}" | sed 's/./*/g' # mask output
```

<img width="1202" alt="Screenshot 2025-12-10 at 6 29 08 PM" src="https://<git-host>/user-attachments/assets/0eebc112-b1a2-4a74-9580-63fdf4c7b0b0" />


## Notes

- Ensure `SQUIRREL_USERNAME` and `SQUIRREL_PASSWORD` are stored as GitHub Encrypted Secrets.
- `domain` can be stored as a repository or environment variable (`vars.squirrel-domain`).
- The action writes environment variables via `GITHUB_ENV`, making them available to subsequent steps in the job.
- Error handling includes detailed failure messages for token acquisition, secret retrieval, or item selection.
