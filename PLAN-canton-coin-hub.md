# Plan: Canton Coin hub page and the CC burn docs (PR #2310 follow-up)

Status: draft for review. This file is a planning aid on `doris/document-cc-burn-2237`; it is dropped before the PR is opened.

## Goal

Document burning CC (#2237) in the right context, with a small diff. Burning is an operational exception, so it belongs at the end of an overview of what CC holders can do, not as a top-level reference page with links from many places.

The PR builds on Srikanth's commits in #2310 (branch `srikanth/document-cc-burn/2237`) and supersedes that PR.

## Changes

### 1. New hub page `global-synchronizer/splice-fundamentals/canton-coin.mdx` (~60 lines)

Title "Using Canton Coin", description "What Canton Coin holders can do with CC, and where each operation is documented".

One intro paragraph: CC is the native token of the Global Synchronizer, and wallets use it through the [token standard](/overview/reference/cip-0056). This page lists what a CC holder can do, most frequent first, and links to the page that documents each operation. For background, it links to [Canton Coin and the Global Synchronizer](/overview/understand/canton-coin) and [Tokenomics](/overview/reference/tokenomics-of-gsync).

Sections: each has one sentence of context and a bullet list of operations, one line per operation. The hub contains no procedures.

Audiences of the linked pages: the linked pages serve three audiences. Each operation line names the operation, then gives its links labelled by audience, always in this order:

- **Wallet users**: the Splice Portfolio guides (`sdks-tools/development-tools/splice-portfolio/*`), which walk through the UI.
- **Wallet developers**: the Wallet SDK guides (`sdks-tools/sdks/wallet-sdk/guides/*`) and the token standard deep dive (`appdev/deep-dives/token-standard`).
- **App developers**: the app development modules (`appdev/modules/*`).

An audience is omitted when it has no page. The intro paragraph states this convention in one sentence.

Example line: `- Transfer CC in one or two steps: [in Splice Portfolio](…) · [with the Wallet SDK](…)`.

> merge app and wallet developers

| Section | Operation | Wallet users | Wallet developers | App developers |
|---|---|---|---|---|
| Hold and move CC | Check balance and transaction history | `splice-portfolio/overview` | `token-standard#reading-and-parsing-transaction-history-involving-token-standard-contracts` | |
| | Transfer CC in one step (to a pre-approved receiver) or in two steps (an offer) | `splice-portfolio/transfers` | `wallet-sdk/guides/transfer-types` | |
| | Accept, reject or withdraw a two-step transfer | `splice-portfolio/transfers#accept-or-reject-a-transfer-offer` | `transfer-types#accepting-or-rejecting-a-two-step-transfer` | |
| | Enable, renew or cancel a transfer pre-approval | `splice-portfolio/pre-approvals` | `transfer-types#how-to-renew-or-cancel-a-transfer-preapproval` | `appdev/modules/m7-canton-coin-preapprovals` |
| | Allocate CC for DvP settlement | `splice-portfolio/allocations` | `token-standard#allocation` | |
| | Merge holdings (UTXOs) | — (wallets merge automatically) | `token-standard#holding-utxo-management` | |
| Buy traffic | Buy traffic for any synchronizer member with a token standard transfer | `synchronizer-traffic#buying-traffic-with-a-token-standard-transfer` (one page for all audiences) | | |
| DevNet only | Tap the faucet | `splice-portfolio/devnet-faucet` | `wallet-sdk/guides/performing-a-cc-tap` | |
| Exceptional operations | Burn CC | `splice-fundamentals/burning-canton-coin` (moved, see 2) | | |

The "Merge holdings" row no longer links `splice-wallet-reference#utxo-management`, because that page describes the deprecated Splice wallet.

"See also": one bullet per role, each a single line listing links:

| Role | Links |
|---|---|
| Validator operators | users and parties (`global-synchronizer/deployment/validator-users`), external parties (`sdks-tools/sdks/wallet-sdk/guides/creating-an-external-party`), sweeps (`validator-docker-compose#configuring-sweeps-and-auto-accepts-of-transfer-offers`), automatic traffic top-ups (`synchronizer-traffic#buying-traffic-with-the-validator-apps-top-up-automation`), reward collection (`overview/reference/splice-wallet-reference#wallet-automation`), minting delegations (`splice-fundamentals/rewards-minting`) |
| App providers | getting featured (`overview/understand/getting-app-featured`), app rewards (`appdev/app-rewards`), traffic-based app rewards (`splice-fundamentals/traffic-based-app-rewards`), reward sharing (`splice-fundamentals/reward-sharing`) |
| Super Validators | governance locks (`overview/reference/governance-locks`), SV rewards (`splice-fundamentals/sv-live-tokenomics`), development fund (`splice-fundamentals/validator-development-fund`) |

Navigation: in `docs.json`, a nested group "Canton Coin" goes first in "Splice Fundamentals" and contains the hub, then the burn page. The pattern is the same as the "Ledger Model" group. Burn stays reachable, but under the CC context.

Considered and rejected: turning the hub into a section of `overview/understand/canton-coin`. That page is a conceptual introduction for newcomers, while the hub is reference material. The hub links to that page for background instead.

Inbound links: method. List every page by how many of the hub's link targets it already links to, plus the pages that link to `overview/understand/canton-coin`. Pages that link to many of the targets are where a reader is already orienting across CC operations. Result (targets linked):

- 9 targets: `overview/reference/tokenomics-of-gsync`
- 7: `appdev/app-rewards`
- 6: `splice-fundamentals/traffic-based-app-rewards`
- 4: `splice-portfolio/navigation`
- Each linking to `overview/understand/canton-coin`: `appdev/modules/m4-canton-coin`, `appdev/modules/m2-canton-for-solana-devs`, `sdks-tools/reference-projects/splice-reference-apps`

The rewards pages link to the hub's see-also targets, not its holder operations, so they don't need a link to the hub.

Add one line each, in the page's existing closing section:

- `overview/understand/canton-coin` "Next Steps": a card "Using Canton Coin". This is the conceptual-to-reference handoff.
- `overview/reference/tokenomics-of-gsync` "Further Reading": one bullet.
- `appdev/modules/m4-canton-coin` "Further Reading": one bullet.

### 2. Burn page: move, reframe and trim to the UX

The changes below address all of the review comments on #2310: the review submitted on 2026-12-16 and the current draft.

- Move it (draft review, `docs.json` line 139): `git mv overview/reference/burning-canton-coin.mdx global-synchronizer/splice-fundamentals/burning-canton-coin.mdx`, nested under the hub (see 1). No redirect is needed, because the page has not been published yet.
- Intro (draft review, line 6): open by saying that holders normally have no reason to burn CC. Burning exists for operational exceptions, for example burning the CC calculated for ghost SVs removed under [CIP-0111](https://github.com/canton-foundation/cips/blob/main/cip-0111/cip-0111.md) ([tokenomics-announce message 328](https://lists.sync.global/g/tokenomics-announce/message/328)). This is distinct from SV votes that burn unminted rewards (splice#8654), which need no holder action.
- Focus on the UX only (draft review, line 42): drop the whole "Integrate CC Burning" section, about 40 lines: burn account addressing, V1/V2 metadata and the transfer result. In its place, add one closing line saying that the burn account and the memo are specified in [CIP-0112](https://github.com/canton-foundation/cips/blob/main/cip-0112/cip-0112.md#4321-special-account-identifiers-for-mint-and-burn). That follows "technical details belong at the bottom of the page" from the 2026-12-16 review, and the governance locks page has the same layout.
> memo is not specified, not sure whether I'll land the PR or not
- Drop the "CC transfers to other fixed addresses also support ..." paragraph, because the hub lists traffic purchases, and governance locks appear in its SV see-also line. That is how the burn page relates to the other memo-based CC operations, which the 2026-12-16 review summary asked about.
- Memo: keep `cip-112/memo:receiver.id=cip-112/burn`, which is what Splice 0.11.0 ships and what meiersi-da/cips#17 specifies. You removed the draft comment that questioned it.
- Comments already addressed in Srikanth's commits:
  - "make this specific to CC" and "not a token standard functionality": there is now a CC page, and no token standard section.
  - "link to release notes": done.
  - "check how version notes are done elsewhere": one sentence, "available from Splice 0.11.0 onwards", the same form the governance locks page uses.
  - The two "drop" comments (`transferKind = offer`, V2 history legs): both dropped.

  Srikanth asked "can you confirm if it is the correct place". The answer is the hub-nested page: the PR description can say so, so no reply is needed in the thread.

### 3. Revert #2310's scattered cross-links (removes ~15 lines)

- Remove from: `overview/reference/governance-locks.mdx`, `overview/reference/tokenomics-of-gsync.mdx`, `sdks-tools/development-tools/splice-portfolio/transfers.mdx`, `appdev/deep-dives/token-standard.mdx`, plus the template `src/appdev/deep-dives/token-standard.mdx`, `global-synchronizer/deployment/synchronizer-traffic.mdx`, plus the template `src/global-synchronizer/deployment/synchronizer-traffic.mdx`.
- Replace the removed `docs.json` entry under "Global Synchronizer & Tokenomics" with the nested group from 1.

Net diff against `main`: two new pages (~60 + ~40 lines), ~8 lines in `docs.json`, and one line or card each in three pages for the inbound links.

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
