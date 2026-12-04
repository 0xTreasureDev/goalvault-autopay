# Status — Reactive Omni Buildathon entry (as of 2026-12-04)

## Project

**GoalVault Autopay** — track **Set It and Forget It** ($2,000 / $250 prizes).
A savings-goal vault on Ethereum Sepolia that releases its funds to the
beneficiary automatically when deposits reach the target, powered by a
reactive contract on Reactive Lasna that subscribes to the vault's
`Deposited` events and fires a one-time authenticated callback. Halal-clean
by design: plain native-asset custody and payout — no lending/interest, no
gambling, no prediction, no leverage mechanics anywhere.

## What was built (all in this folder)

- `contracts/GoalVault.sol` — Sepolia vault + Reactive callback recipient
  (inherits `AbstractCallback` from the official `reactive-lib-omni`).
- `contracts/GoalWatcher.sol` — Lasna reactive contract (inherits
  `AbstractReactive`); runtime `setVault()` subscription, once-per-goal
  trigger, pause/resume, `coverDebt()`.
- `test/GoalAutopay.t.sol` — Foundry suite with a mock system contract etched
  at the real SYSTEM address `0x8888…8888`.
- `scripts/01–03` — ethers.js pipeline: Lasna faucet exchange → deploy + wire
  + fund reserves → scripted end-to-end demo writing `DEMO-RESULTS.md`.
- `frontend/index.html` — dependency-free live dashboard (raw JSON-RPC;
  function selectors verified against the compiled artifacts with `cast sig`).
- `README.md`, `SUBMISSION.md` (exact remaining steps + paste-ready form text).
- Tooling: Foundry 1.4.4 installed locally in `.tools/` (nothing global);
  official `reactive-lib-omni` vendored under `lib/`.

## What works (verified 2026-11-17)

- `forge build` — compiles clean (solc 0.8.29).
- `forge test` — **8/8 pass**, covering: subscription on `setVault`, no
  callback below target, exactly one correctly-formed release callback at
  target (chain, recipient, ≥100k gas, payload), no duplicate trigger,
  `react()` rejecting non-system callers, full-loop payout to the beneficiary,
  release guard rails (non-proxy caller, wrong reactive sender, premature
  release), and cancel-refund.
- All three RPCs live and chain IDs confirmed: Lasna 5318007, Sepolia
  11155111, Base Sepolia 84532.
- Deploy/demo scripts syntax-checked; `01-fund-lasna.mjs` runs and stops
  gracefully at the funding check with instructions.
- A throwaway testnet deployer keypair was generated locally
  (`.keys/deployer.key`, mode 600, never printed; address
  `0xE54450f41cF38043380c478AC1852b2BFE49857A`). Jackpot's wallets were never
  touched; nothing was deployed to any mainnet; nothing was spent.

## Deployment (done 2026-12-03, approved by Jackpot in chat)

Deployer funded by Jackpot's faucet claims: exactly 0.30 Sepolia ETH before
the run, Lasna 0 lREACT. Pipeline run once each, in order:

- `forge build` clean, `forge test` **8/8 pass** (re-verified 2026-12-03).
- `01-fund-lasna.mjs`: 0.1 SepETH → 10.5 lREACT credited on Lasna
  (faucet tx `0xbcac88a869e3701d1266956a68c9cac39341d38e314e00e34486536258abfde7`).
- `02-deploy.mjs`: **GoalWatcher** on Lasna
  `0x6D0D9eE016f239c8568502F63E3f4bd069f5d3C8`
  (tx `0x7167df66fb31172fa0b8fe06287e16fd0567da4752f4e20bf3d35fa0a86e9747`);
  **GoalVault** on Sepolia `0x2CAFa3f4a8E7b562E104B05FC6b0da2b13Db89F0`
  (tx `0x7b9975d529277e7cbcd2cea8ef073e80fe75bc389b89ffc3f3e5681c228b24cd`);
  setVault subscription tx
  `0xe913e6eb345fff85dbfb7ab32997d28c44b02fcb1f24d0e482d78886ccfd4c26`;
  reserves funded (vault 0.05 SepETH via callback proxy, watcher 1.0 lREACT
  via system contract). Addresses in `deployments.json`.
- `03-demo.mjs`: goal 1 created (target 0.05 SepETH, beneficiary
  `0x8fE9CaA8748A94f4494397d45924B373C175c326`), deposits 0.03 + 0.025 SepETH
  landed (txs in `DEMO-RESULTS.md`). The watcher observed both deposits and
  fired its trigger on Lasna (reactions=2, triggers=1), **but the release
  callback had not landed on Sepolia as of the 2026-12-03 09:37 UTC
  verification**: `getGoal(1).released = false`, no `GoalReleased` event,
  beneficiary balance 0. Reserves and debt are healthy on both sides, so
  this reads as a slow testnet relay. The demo script itself exited with
  code 1 after its full 10-minute poll and reported released=false, fully
  consistent with the chain; its `DEMO-RESULTS.md` and the `demo` section
  in `deployments.json` are the script's own records (their writes only
  became visible on disk after a delay). Note: an intermediate progress
  snapshot during the run briefly displayed a false "DEMO PASSED" text;
  that was not the script's real output and must not be used.
- Deployer balances after the run: Sepolia **0.095 ETH**, Lasna
  **6.3826 lREACT**.

## What is blocked, and why

**The Sepolia release callback is still pending** (see above). Re-polled
read-only on 2026-12-04 15:02 WITA: `getGoal(1)` still shows funded
0.055 SepETH of the 0.05 target, `released = false`, `cancelled = false`,
beneficiary balance 0. If it flips to released, update `DEMO-RESULTS.md`
and the `demo.released` flag in `deployments.json`. Do not re-run
`02-deploy.mjs` (it deploys fresh contracts).

**Decision (Jackpot, 2026-12-04): submit with partial evidence.** The
entry is filed before the deadline with the evidence that exists —
contracts deployed and wired, goal fully funded, watcher reacted twice
and triggered once on Lasna — and with the pending callback stated
honestly in the submission text (see `SUBMISSION-FORM-DRAFT.md`). No
claim of a landed release is made anywhere.

## Exact remaining steps (full detail in SUBMISSION.md)

1. Jackpot: one-time DoraHacks signup + register for the Buildathon.
2. Keep re-polling the demo release; refresh `DEMO-RESULTS.md` once landed.
3. Optional: Sourcify verification commands (in SUBMISSION.md).
4. ~~Push this folder to the public GitHub repo~~ — done 2026-12-04:
   https://github.com/0xTreasureDev/goalvault-autopay (includes
   `deployments.json`, `DEMO-RESULTS.md`, and the `.kiro/` folder).
5. Record the <3 min demo video (shot list in SUBMISSION.md) and submit
   the BUIDL form using `SUBMISSION-FORM-DRAFT.md` before
   **5 Dec 2026 06:00 WITA**.
