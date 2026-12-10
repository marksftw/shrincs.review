# GitHub App manifests (03 §2.3 D, Apps 0–2; 01 REQ-761)

These files are [GitHub App manifests](https://docs.github.com/en/apps/sharing-github-apps/registering-a-github-app-from-a-manifest).
Registering the Apps is an **owner action**. The org is `shrincsnet`. `scripts/test/workflows.test.ts` checks the
permissions and events against the table in 03 §2.3 D.

| File | App | Permissions | Webhook | User sign-in |
|---|---|---|---|---|
| `shrincs-review-login.json` | App 0, sign-in only | none | none | yes: callback `https://<host>/auth/github/callback` |
| `shrincs-review-bot.json` | App 1, main automation | metadata R; contents, checks, pull requests, issues, discussions R&W; actions R; org members R | yes | **no** |
| `shrincs-review-orchestrator.json` | App 2, meta-orchestrator | metadata R; contents, pull requests, issues, discussions R&W | none | no |

No App gets Administration, Workflows, Secrets or Environments. The optional `shrincs-review-admin` App (App 3)
has no manifest here: its key stays offline and it is created by hand only if the owner wants it.

## Placeholders

Replace these before you submit a manifest:

| Placeholder | Value |
|---|---|
| `SITE_HOST` | `staging.shrincs.review` for the first test deploy. At launch, add `https://shrincs.review/auth/github/callback` (and `www` if it serves sign-in) to the login App's callback URLs in its settings page; a manifest only seeds the first values |
| `WEBHOOK_URL_FROM_TOFU_OUTPUT` | The `webhook-ingest` function URL. Read it on the admin box from the sensitive OpenTofu output; it is never printed in the public repo |
| `redirect_url` | Where GitHub sends the one-time `code` after you create the App. `http://127.0.0.1:8765/app-created` needs no server: the browser shows a connection error and you copy `code=` from the address bar. Do **not** point it at a public host, because the code can be exchanged for the App's private key and secrets. (UNVERIFIED that GitHub accepts a loopback `http` redirect here; if it doesn't, use any `https` URL you control that logs nothing.) |

## Registering an App (repeat per file)

1. On your own workstation (not the admin box, no coding agent in the session), make a copy of the manifest
   and fill in the placeholders.
2. Save this page locally as `register.html`, paste the manifest JSON into the `value` attribute (HTML-escape the
   quotes), open it in a browser signed in as an org owner, and press the button:

   ```html
   <form action="https://github.com/organizations/shrincsnet/settings/apps/new?state=RANDOM" method="post">
     <input type="hidden" name="manifest" value="…manifest JSON…">
     <button type="submit">Create GitHub App</button>
   </form>
   ```
3. GitHub shows the App settings it will create. Check them against the table above, then confirm.
4. Copy `code` (and check that `state` matches) from the redirect URL. Within one hour, on the admin box, run
   `curl -fsS -X POST https://api.github.com/app-manifests/<code>/conversions > /dev/shm/app.json`
   (mode 0600, tmpfs only). The response holds the App ID, `pem`, `webhook_secret`, `client_id` and
   `client_secret`.
5. Store the secrets as 03 §2.3 D says, then delete `/dev/shm/app.json`:
   - `pem`: import into the App's KMS key (bot, orchestrator). The login App's key is not needed; you can delete
     it on github.com.
   - `webhook_secret` (bot only): the Secrets Manager secret read by `webhook-ingest`.
   - `client_id` / `client_secret` (login only): the API host's `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET`.
6. Finish the settings the manifest format can't express, on the App's settings page:
   - **login:** enable **Device flow**; keep **Expire user authorization tokens** on; make sure the webhook is
     inactive.
   - **bot:** device flow off; no callback URL; webhook active. `installation` and `installation_repositories`
     events are delivered to every App with an active webhook, so they are not listed in `default_events`
     (UNVERIFIED against the current GitHub UI; tick them there if they are offered).
   - **orchestrator:** webhook inactive; device flow off.
7. Install: **bot** and **orchestrator** on `shrincsnet/shrincs.review` only (select repositories, not "All").
   The login App needs no installation.
