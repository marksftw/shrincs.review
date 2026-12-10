# 5060 — Refresh-token replay window and reuse detection

Status: PROPOSED
Date: 2026-12-10
Spec references: 03 §2.3 A / C9 (30-day rotating refresh token, revocable `session_id`); 01 §6.2
`POST /api/v1/auth/refresh`; RFC 9700 §2.2.2 and §4.14.2 (refresh token rotation, reuse detection)

## Context
`api/src/auth.ts` kept each successful refresh (and device-poll) response in memory for 10 minutes and returned it
to anyone who presented the same refresh token again. So for 10 minutes after a rotation, an already-rotated
refresh token still returned the current access and refresh tokens, with no limit on how often. Reuse after the
window revoked the session, but only for the previous generation (`prev_refresh_hash`). A token from two or more
rotations back was just rejected, with no theft signal.
The replay exists for one reason: a client whose refresh response got lost (timeout, dropped connection) must be
able to retry without losing the session, because its old token has already been rotated.

## Options considered
1. Keep 10 minutes: too long. It turns any leaked, already-used refresh token into a working credential.
2. No replay at all (strict rotation): every lost response becomes a forced sign-in. RFC 9700 allows a grace
   period for exactly this case.
3. A short window, one replay, and family revocation on any other reuse (chosen).

## Decision
- The replay window is **60 s** (`REPLAY_MS`) for refresh and device-poll responses. This covers an immediate
  retry and a client with a 30 s timeout plus one retry. It is still in memory only, never persisted, and lost on
  restart.
- A refresh response is replayed **at most once**, and only while the tokens it returns are still the session's
  current ones (same `refresh_hash` and `access_hash`, session not revoked).
- Any other presentation of a rotated-out refresh token revokes the whole session (the token family; audit
  `auth.session.revoke`, reason `refresh-token-reuse`) and returns 401 `refresh-token-invalid`. That covers a second
  replay inside the window, a replay after the new token was already rotated, and any reuse after the window. The
  old token's reuse can't tell attacker from client, so both lose the session, as RFC 9700 §4.14.2 intends.
- Every rotated-out hash is recorded in `refresh_retired (hash, session, at)` (schema v3). It is kept for
  `REFRESH_TTL + 1 day` and pruned on each rotation, so reuse of **any** earlier generation is detected.
  `prev_refresh_hash` stays as a fallback for sessions rotated before v3.

## Consequences
- A client that loses a refresh response and retries after more than 60 s, or retries twice, is signed out and
  has to sign in again. The CLI/site should retry a failed refresh once, promptly (documentation for the client).
- The remaining exposure is one replay within 60 s of a legitimate rotation.
- Schema v3 migration runs automatically at API start (adds one table and an index; no data change).

## Session-3 review addendum
- Device-poll replays are also returned only while the tokens are still the session's current ones; otherwise `poll-token-already-exchanged` (no revocation).
- The replay cache is in memory. A retry that crosses an API restart finds no entry, hits `refresh_retired` and revokes the session; the client signs in again. Accepted for now.
