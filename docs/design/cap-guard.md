# Design: licence-cap guard (for approval)

Status: proposed. Not implemented; the server currently admits every user to N-ATLaS.

## Problem
N-ATLaS's terms allow 1,000 active end users per rolling 30 days. The SDK counts each distinct `user` ID. When the gateway's count is full it returns `license_cap_reached`, and every new user would get an error.

## What is already decided
- One anonymous random ID per browser, in local storage, with no personal data (built).
- The server HMACs it with a server secret before use (built). Only the hash is ever stored or sent.

## Proposed design

**1. Count locally, ahead of the gateway.** The server keeps a small table `hashedId → lastSeenDate` (day precision, no other data) in `var/cap.json`. Entries older than 30 days are deleted daily. "Active users" = number of entries.

**2. Three bands.** With `CAP_LIMIT=1000` and `CAP_SOFT_RATIO=0.9`:

| Active users | Returning users (already counted) | New users |
|---|---|---|
| below 900 | N-ATLaS | N-ATLaS, and counted |
| 900 to 999 | N-ATLaS | Not sent to N-ATLaS: the fallback model if configured (labelled), otherwise retrieval-only (official passages, no generated text). Not counted. |
| 1000 or gateway returns `license_cap_reached` | Fallback or retrieval-only | Fallback or retrieval-only |

Returning users keep full service because they no longer add to the count. The 10% headroom absorbs users counted by the gateway that the local table does not know about (for example after a server restart with a new secret).

**3. What users see.** A short notice: "The service is at capacity, so you are seeing the official passages only" (or the fallback label). Voice input and N-ATLaS speech are turned off for new users in the soft band, because they would count them.

**4. What judges and operators see.** `/api/health` gains `cap: { active, limit, band }` (counts only, no IDs).

## Privacy
The table holds hashed IDs and a date, nothing else, and is deleted after 30 days. It is listed in the privacy note.

## Trade-offs
- Local counting can drift from the gateway's own count. The headroom and the `license_cap_reached` fallback cover that.
- A user who clears browser storage becomes a new user. This can only make the count higher (more conservative), never lower.
- Rotating `SESSION_HASH_SECRET` resets everyone to "new". Rotate only with care.

## Alternatives considered
- Rely only on the gateway's 429: simple, but the first sign of trouble would be errors for everyone new.
- Queue new users until a slot frees up: unhelpful for someone who needs an answer now.
