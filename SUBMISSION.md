# Submission Checklist — Reactive Omni Buildathon (deadline 5 Dec 2026)

Everything code-side is done: contracts compile, all 8 Foundry tests pass
(including an end-to-end loop test), deploy/demo scripts are written and
syntax-checked. What remains needs either an account or a browser captcha —
the steps below take minutes each once started.

Event facts (from the official announcement,
blog.reactive.network/reactive-omni-buildathon-thirty-days-to-find-out-what-one-second-buys):
$5,500 in REACT total; our track **Set It and Forget It** pays $2,000 / $250.
Judging (1–5 each, equal weight): **Execution** (reactive txs + callbacks must
be visible on-chain — entries without them are not scored further),
**Integration**, **Usefulness**, **Craft**. Submission needs: public repo link,
deployed contract addresses, tx hashes showing the full loop (origin event →
callback), and a demo video under 3 minutes. Work must be built during the
event (5 Nov – 5 Dec 2026) and the repo must be public/open-source at submit time.

---

## Step 1 — DoraHacks signup (Jackpot, one-time, ~5 min)

1. Create a DoraHacks account at https://dorahacks.io (email or wallet).
2. Open the **Reactive Omni Buildathon** page (linked from the Reactive blog
   announcement above) and register as a participant.
3. Note the exact BUIDL submission form fields for step 6 below.

## Step 2 — Fund the throwaway deployer with Sepolia ETH (browser, ~10 min)

The deployer address (throwaway, testnet only) is in `.keys/deployer.address`:

```
0xE54450f41cF38043380c478AC1852b2BFE49857A
```

It needs **≈ 0.3 Sepolia ETH** in total (0.1 for the Lasna faucet exchange,
~0.1 for vault deployment + callback-fee reserves, 0.055 for the demo goal,
plus gas headroom). Every public faucet requires an account login or a
browser captcha — pick any one:

- **Google Cloud Web3 faucet** (Google account): https://cloud.google.com/application/web3/faucet/ethereum/sepolia
- **Alchemy Sepolia faucet** (free Alchemy account): https://www.alchemy.com/faucets/ethereum-sepolia
- **pk910 PoW faucet** (no account; browser captcha + a few minutes of in-browser mining; min claim 0.05 ETH): https://sepolia-faucet.pk910.de

Send the faucet payout to the deployer address above. (The private key never
leaves `.keys/deployer.key`, mode 600 — faucets only need the address.)

## Step 3 — Deploy and run the demo (terminal, ~10 min, fully scripted)

From this folder, with Foundry's binaries in `.tools/`:

```bash
export PATH="$PWD/.tools:$PATH"
forge build && forge test                    # sanity: 8/8 tests pass
cd scripts && npm install && cd ..           # one-time (ethers)
node scripts/01-fund-lasna.mjs               # 0.1 SepETH -> 10 lREACT for the deployer
node scripts/02-deploy.mjs                   # deploy watcher + vault, subscribe, fund reserves
node scripts/03-demo.mjs                     # goal fills in two deposits; payout fires itself
```

Outputs: `deployments.json` (addresses + deploy tx hashes) and
`DEMO-RESULTS.md` (the full loop: createGoal, both deposits, release proof,
watcher counters). If step 3's polling times out, check the watcher's
debt/reserves on https://lasna.reactscan.net and the vault's reserves via the
Sepolia proxy before re-running — do not re-run 02 (it deploys fresh contracts).

## Step 4 — Verify the contracts on Sourcify (optional but good for "Craft")

```bash
forge verify-contract --verifier sourcify --chain-id 5318007 <WATCHER_ADDRESS> GoalWatcher
forge verify-contract --verifier sourcify --chain-id 11155111 <VAULT_ADDRESS> GoalVault
```
(Vault verification may need `--constructor-args` with the proxy and watcher
addresses, ABI-encoded.)

## Step 5 — Publish the repository (needs a GitHub account, ~5 min)

The buildathon requires a public open-source repo. Push this folder
(`.gitignore` already excludes `.keys/`, `.tools/`, `out/`, `node_modules/` —
**never** commit `.keys/`). Include `deployments.json` and `DEMO-RESULTS.md`
as on-chain evidence.

## Step 6 — Record the demo video (< 3 min) and submit on DoraHacks

Shot list (≈2.5 min):
1. (0:00) README one-liner + architecture diagram in words: vault on Sepolia,
   watcher on Lasna.
2. (0:30) Sepolia Etherscan: create the goal, deposit #1 (0.03 of 0.05 target).
   Show the dashboard: funding bar at 60%, status "funding in progress".
3. (1:15) Lasna Reactscan: the watcher's `GoalObserved` reaction to deposit #1
   — proof it saw the event and correctly did *not* fire.
4. (1:45) Deposit #2 (0.025). Wait; refresh the dashboard: status flips to
   RELEASED, beneficiary balance +0.055 SepETH — with no release transaction
   ever sent by a human.
5. (2:20) Show the callback on Sepolia Etherscan (sender: callback proxy) and
   the watcher's `GoalTriggered` on Lasna. Close with the tx-hash list from
   `DEMO-RESULTS.md`.

DoraHacks BUIDL form — paste-ready values:
- **Project name:** GoalVault Autopay
- **Track:** Set It and Forget It
- **Repository:** <public repo URL from step 5>
- **Contract addresses:** from `deployments.json` (GoalWatcher on Lasna
  5318007; GoalVault on Sepolia 11155111)
- **Transaction hashes (full loop):** from `DEMO-RESULTS.md` (createGoal,
  deposit #1, deposit #2, plus the watcher address for its reactive txs on
  Lasna Reactscan)
- **Demo video:** <URL from this step>
- **Description:** "GoalVault Autopay is a savings goal that pays itself out.
  Anyone can open a goal in the GoalVault contract on Ethereum Sepolia — a
  beneficiary and a target amount — and anyone can deposit toward it. A
  reactive contract (GoalWatcher) on Reactive Lasna subscribes to the vault's
  Deposited events; the moment a deposit pushes funding to the target, it
  requests a callback through the Reactive system contract, and the vault
  releases the full amount to the beneficiary automatically. No keeper, no
  off-chain bot, no private key sitting on a server: the automation is the
  contract. The vault authenticates callbacks twice (callback proxy +
  authorized reactive sender), fires at most once per goal, and lets owners
  cancel and reclaim deposits before release. Built with Reactive's
  reactive-lib-omni base contracts; 8 Foundry tests cover the full loop,
  including guard rails against forged callbacks and premature releases."

## After submission

- Winners are announced by the Reactive team after 5 Dec 2026 (date
  unpublished); prizes are paid in REACT to the submitter's DoraHacks-linked
  wallet — that payout identity is Jackpot's.
- The watcher keeps costing tiny lREACT per Sepolia deposit event hitting the
  demo vault only; it can be paused with `pause()` from the deployer key.
