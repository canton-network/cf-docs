# Plan: Canton Coin hub page and the CC burn docs (PR #2310 follow-up)

Status: draft for review. This file is a planning aid on `doris/document-cc-burn-2237`; it is dropped before the PR is opened.

## Goal

Document burning CC (#2237) in the right context, with a small diff. Burning is an operational exception, so it belongs at the end of an overview of what CC holders can do, not as a top-level reference page with links from many places.

The PR builds on Srikanth's commits in #2310 (branch `srikanth/document-cc-burn/2237`) and supersedes that PR.

## Changes

### 1. New hub page `global-synchronizer/splice-fundamentals/canton-coin.mdx` (~60 lines)

Title "Using Canton Coin", description "What Canton Coin holders, validators and app providers can do with CC, and where each operation is documented".

One intro paragraph: CC is the native token of the Global Synchronizer. Wallets use it through the [token standard](/overview/reference/cip-0056). The page lists the operations, most frequent first, and links to the page that documents each. For background on CC, link to [Canton Coin and the Global Synchronizer](/overview/understand/canton-coin) and [Tokenomics](/overview/reference/tokenomics-of-gsync).

Sections: each gets one sentence of context and a bullet list of operations, one line per operation plus a link. There are no procedures on the hub.

| Section | Operation | Link target (exists on `main`) |
|---|---|---|
| Hold and move CC | Check balance and transaction history | `sdks-tools/development-tools/splice-portfolio/overview`, `appdev/deep-dives/token-standard#reading-and-parsing-transaction-history-involving-token-standard-contracts` |
| | Transfer CC in one step (pre-approved receiver) or two steps (offer) | `sdks-tools/development-tools/splice-portfolio/transfers`, `sdks-tools/sdks/wallet-sdk/guides/transfer-types` |
| | Accept, reject or withdraw a two-step transfer | `splice-portfolio/transfers#accept-or-reject-a-transfer-offer`, `transfer-types#accepting-or-rejecting-a-two-step-transfer` |
| | Enable, renew or cancel a transfer pre-approval | `splice-portfolio/pre-approvals`, `appdev/modules/m7-canton-coin-preapprovals` |
| | Merge holdings (UTXOs) | `appdev/deep-dives/token-standard#holding-utxo-management`, `overview/reference/splice-wallet-reference#utxo-management` |
| | Allocate CC for DvP settlement | `splice-portfolio/allocations`, `appdev/deep-dives/token-standard` (Allocation API section) |
| Operate wallets on a validator | Onboard users and their parties | `global-synchronizer/deployment/validator-users` |
| | Onboard an external party | `sdks-tools/sdks/wallet-sdk/guides/creating-an-external-party` |
| | Sweep CC above a threshold to another party | `validator-docker-compose#configuring-sweeps-and-auto-accepts-of-transfer-offers`, `validator-kubernetes#` same anchor |
| Buy traffic | Automatic top-ups | `global-synchronizer/deployment/synchronizer-traffic#buying-traffic-with-the-validator-apps-top-up-automation` |
| | Buy traffic with a token standard transfer | `synchronizer-traffic#buying-traffic-with-a-token-standard-transfer` |
| | Check a traffic balance | `global-synchronizer/troubleshooting-guide/common-questions#how-do-i-check-my-traffic-balance` |
| Rewards and minting | Reward collection by the wallet automation | `overview/reference/splice-wallet-reference#wallet-automation` |
| | Share rewards with beneficiaries | `splice-fundamentals/reward-sharing` |
| | Delegate minting | `splice-fundamentals/rewards-minting` |
| | Development fund coupons | `splice-fundamentals/validator-development-fund` |
| Featured apps | Get featured | `overview/understand/getting-app-featured` |
| | Record app activity (markers today, traffic-based rewards with CIP-0104) | `appdev/app-rewards`, `appdev/modules/m4-featured-app-activity-marker`, `splice-fundamentals/traffic-based-app-rewards` |
| Exceptional operations | Governance locks (SVs and featured app providers) | `overview/reference/governance-locks` |
| | Burn CC | `splice-fundamentals/burning-canton-coin` (moved, see 2) |
| DevNet only | Tap the faucet | `splice-portfolio/devnet-faucet`, `wallet-sdk/guides/performing-a-cc-tap` |
| | Self-grant a featured app right | `appdev/app-rewards` (anchor to confirm) |

Navigation: in `docs.json`, a nested group "Canton Coin" goes first in "Splice Fundamentals" and contains the hub, then the burn page. The pattern is the same as the "Ledger Model" group. Burn stays reachable, but under the CC context.

Considered and rejected: turning the hub into a section of `overview/understand/canton-coin`. That page is a conceptual introduction for newcomers, while the hub is reference material. The hub links to that page for background instead.

### 2. Burn page: move and reframe (net ~+5 lines vs. #2310)

- `git mv overview/reference/burning-canton-coin.mdx global-synchronizer/splice-fundamentals/burning-canton-coin.mdx`. No redirect is needed, because the page has not been published yet.
- Intro (review comment on line 6): open by saying that holders normally have no reason to burn CC. Burning exists for operational exceptions, for example burning the CC calculated for ghost SVs removed under [CIP-0111](https://github.com/canton-foundation/cips/blob/main/cip-0111/cip-0111.md) ([tokenomics-announce message 328](https://lists.sync.global/g/tokenomics-announce/message/328)), or featured apps burning the rewards tied to flagged overages before reinstatement (Aug 26, 2026 announcement). This is distinct from SV votes that burn unminted rewards (splice#8654), which need no holder action.
- Drop the "CC transfers to other fixed addresses also support ..." paragraph, because the hub lists those.
- Memo (review comment on line 32): keep `cip-112/memo:receiver.id=cip-112/burn`, which is what Splice 0.11.0 ships and what meiersi-da/cips#17 specifies. Switching to `splice/memo:` needs a Splice change first and is a follow-up (see below).

### 3. Revert #2310's scattered cross-links (removes ~15 lines)

- Remove from: `overview/reference/governance-locks.mdx`, `overview/reference/tokenomics-of-gsync.mdx`, `sdks-tools/development-tools/splice-portfolio/transfers.mdx`, `appdev/deep-dives/token-standard.mdx`, plus the template `src/appdev/deep-dives/token-standard.mdx`, `global-synchronizer/deployment/synchronizer-traffic.mdx`, plus the template `src/global-synchronizer/deployment/synchronizer-traffic.mdx`.
- Replace the removed `docs.json` entry under "Global Synchronizer & Tokenomics" with the nested group from 1.

Net diff against `main`: two new pages (~60 + ~85 lines) and ~8 lines in `docs.json`. No other page changes.

### 4. Checks

- `npm run validate:network-variable-tabs` (templates unchanged relative to `main`).
- A link and anchor check on the two new pages, using `mint broken-links` if it is available, otherwise a script that resolves every link against the files and headings.
- A Mintlify preview of the nav: the nested group renders and the hub reads well top to bottom.

## Open decisions

1. Hub title and slug: "Using Canton Coin" at `splice-fundamentals/canton-coin`, or "Canton Coin Operations".
2. Memo: document the shipped `cip-112/memo:` (recommended), or hold the PR for a `splice/memo:` switch in Splice.
3. Resolved: the intro example is the CIP-0111 ghost SV burn announced in tokenomics-announce message 328.

## Follow-up issues (not in this PR)

- Fill the gaps the hub exposes:
  - There is no end-user page on merging holdings (only the integrator deep dive).
  - The traffic balance check is documented only via the Canton Console FAQ.
  - Managing a featured app right (update, withdraw, cancel) is not documented.
- Consolidate overlap between the hub, `overview/understand/canton-coin`, `appdev/modules/m4-canton-coin` and `overview/reference/splice-wallet-reference`, much of which describes the deprecated Splice wallet UI.
- Make the special transfers (traffic purchase, governance locks, burn) a consistent family: one shared explanation of fixed receiver parties and memo prefixes.
- Optionally switch the burn memo to the `splice/memo:` prefix: Splice change, update to CIP-0112 (meiersi-da/cips#17), then the docs.
- Deliberately out of scope for the hub:
  - Splice wallet UI flows (transfer offers, payment requests, subscriptions) and raw lock and unlock.
  - Pre-signed transfer commands, fee quotes, ANS, the conversion-rate feed, validator licences, and SV and DSO internals.
