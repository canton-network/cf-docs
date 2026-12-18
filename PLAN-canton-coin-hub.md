# Plan: Canton Coin hub page and the CC burn docs (PR #2310 follow-up)

Status: draft for review. This file is a planning aid on `doris/document-cc-burn-2237`; it is dropped before the PR is opened.

## Goal

Document burning CC (#2237) in the right context, with a small diff. Burning is an operational exception, so it belongs at the end of an overview of what CC holders can do, not as a top-level reference page with links from many places.

The PR builds on Srikanth's commits in #2310 (branch `srikanth/document-cc-burn/2237`) and supersedes that PR.

## Changes

### 1. New hub page `global-synchronizer/splice-fundamentals/canton-coin.mdx` (~60 lines)

Title "Using Canton Coin", description "What Canton Coin holders can do with CC, and where each operation is documented".

One intro paragraph: CC is the native token of the Global Synchronizer, and wallets use it through the [token standard](/overview/reference/cip-0056). This page lists what a CC holder can do, most frequent first, and links to the page that documents each operation. For background, it links to [Canton Coin and the Global Synchronizer](/overview/understand/canton-coin) and [Tokenomics](/overview/reference/tokenomics-of-gsync).

Sections: each has one sentence of context and a bullet list of operations, one line per operation plus a link. The hub contains no procedures.

| Section | Operation | Link target (exists on `main`) |
|---|---|---|
| Hold and move CC | Check balance and transaction history | `sdks-tools/development-tools/splice-portfolio/overview`, `appdev/deep-dives/token-standard#reading-and-parsing-transaction-history-involving-token-standard-contracts` |
distinguish between the audience of the page; e.g, separate rows per role ==> determine the roles of these pages, figure out a good way to contextualize the links wrt them
| | Transfer CC in one step (to a pre-approved receiver) or in two steps (an offer) | `sdks-tools/development-tools/splice-portfolio/transfers`, `sdks-tools/sdks/wallet-sdk/guides/transfer-types` |
| | Accept, reject or withdraw a two-step transfer | `splice-portfolio/transfers#accept-or-reject-a-transfer-offer`, `transfer-types#accepting-or-rejecting-a-two-step-transfer` |
| | Enable, renew or cancel a transfer pre-approval | `splice-portfolio/pre-approvals`, `appdev/modules/m7-canton-coin-preapprovals` |
| | Allocate CC for DvP settlement | `splice-portfolio/allocations`, `appdev/deep-dives/token-standard` (Allocation API section) |
| | Merge holdings (UTXOs) | `appdev/deep-dives/token-standard#holding-utxo-management`, `overview/reference/splice-wallet-reference#utxo-management` |
| Buy traffic | Buy traffic for any synchronizer member with a token standard transfer | `global-synchronizer/deployment/synchronizer-traffic#buying-traffic-with-a-token-standard-transfer` |
| DevNet only | Tap the faucet | `splice-portfolio/devnet-faucet`, `wallet-sdk/guides/performing-a-cc-tap` |
| Exceptional operations | Burn CC | `splice-fundamentals/burning-canton-coin` (moved, see 2) |

"See also": one bullet per role, each a single line listing links:

| Role | Links |
|---|---|
| Validator operators | users and parties (`global-synchronizer/deployment/validator-users`), external parties (`sdks-tools/sdks/wallet-sdk/guides/creating-an-external-party`), sweeps (`validator-docker-compose#configuring-sweeps-and-auto-accepts-of-transfer-offers`), automatic traffic top-ups (`synchronizer-traffic#buying-traffic-with-the-validator-apps-top-up-automation`), reward collection (`overview/reference/splice-wallet-reference#wallet-automation`), minting delegations (`splice-fundamentals/rewards-minting`) |
| App providers | getting featured (`overview/understand/getting-app-featured`), app rewards (`appdev/app-rewards`), traffic-based app rewards (`splice-fundamentals/traffic-based-app-rewards`), reward sharing (`splice-fundamentals/reward-sharing`) |
| Super Validators | governance locks (`overview/reference/governance-locks`), SV rewards (`splice-fundamentals/sv-live-tokenomics`), development fund (`splice-fundamentals/validator-development-fund`) |

Navigation: in `docs.json`, a nested group "Canton Coin" goes first in "Splice Fundamentals" and contains the hub, then the burn page. The pattern is the same as the "Ledger Model" group. Burn stays reachable, but under the CC context.

Considered and rejected: turning the hub into a section of `overview/understand/canton-coin`. That page is a conceptual introduction for newcomers, while the hub is reference material. The hub links to that page for background instead.

> missing: adding links to this page; figure out a good way to learn where these links should be placed and execute it

### 2. Burn page: move and reframe (net ~+5 lines vs. #2310)

- `git mv overview/reference/burning-canton-coin.mdx global-synchronizer/splice-fundamentals/burning-canton-coin.mdx`. No redirect is needed, because the page has not been published yet.
- Intro (review comment on line 6): open by saying that holders normally have no reason to burn CC. Burning exists for operational exceptions, for example burning the CC calculated for ghost SVs removed under [CIP-0111](https://github.com/canton-foundation/cips/blob/main/cip-0111/cip-0111.md) ([tokenomics-announce message 328](https://lists.sync.global/g/tokenomics-announce/message/328)). This is distinct from SV votes that burn unminted rewards (splice#8654), which need no holder action.
- Drop the "CC transfers to other fixed addresses also support ..." paragraph, because the hub lists those.
> see my review comment: consider dropping the integration part; make sure you fully address my review
- Memo (review comment on line 32): keep `cip-112/memo:receiver.id=cip-112/burn`, which is what Splice 0.11.0 ships and what meiersi-da/cips#17 specifies.

### 3. Revert #2310's scattered cross-links (removes ~15 lines)

- Remove from: `overview/reference/governance-locks.mdx`, `overview/reference/tokenomics-of-gsync.mdx`, `sdks-tools/development-tools/splice-portfolio/transfers.mdx`, `appdev/deep-dives/token-standard.mdx`, plus the template `src/appdev/deep-dives/token-standard.mdx`, `global-synchronizer/deployment/synchronizer-traffic.mdx`, plus the template `src/global-synchronizer/deployment/synchronizer-traffic.mdx`.
- Replace the removed `docs.json` entry under "Global Synchronizer & Tokenomics" with the nested group from 1.

Net diff against `main`: two new pages (~60 + ~85 lines) and ~8 lines in `docs.json`. No other page changes.

### 4. Checks

- `npm run validate:network-variable-tabs` (templates unchanged relative to `main`).
- A link and anchor check on the two new pages, using `mint broken-links` if it is available, otherwise a script that resolves every link against the files and headings.
- A Mintlify preview of the nav: the nested group renders and the hub reads well top to bottom.

## Decisions

1. Hub title and slug: "Using Canton Coin" at `splice-fundamentals/canton-coin`.
2. Memo: document the shipped `cip-112/memo:`.
3. Burn example: the CIP-0111 ghost SV burn announced in tokenomics-announce message 328.

## Follow-up issues (not in this PR)

- Fill the documentation gaps found while surveying the operations:
  - There is no end-user page on merging holdings (only the integrator deep dive).
  - The traffic balance check is documented only via the Canton Console FAQ.
  - Managing a featured app right (update, withdraw, cancel) is not documented.
- Consolidate overlap between the hub, `overview/understand/canton-coin`, `appdev/modules/m4-canton-coin` and `overview/reference/splice-wallet-reference`, much of which describes the deprecated Splice wallet UI.
- Make the special transfers (traffic purchase, governance locks, burn) a consistent family: one shared explanation of fixed receiver parties and memo prefixes.
- Deliberately out of scope for the hub:
  - Splice wallet UI flows (transfer offers, payment requests, subscriptions) and raw lock and unlock.
  - Pre-signed transfer commands, fee quotes, ANS, the conversion-rate feed, validator licences, and SV and DSO internals.
