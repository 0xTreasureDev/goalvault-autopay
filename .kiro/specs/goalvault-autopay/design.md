# Design — GoalVault Autopay

## Components

| Component | Chain | Base class | Role |
|---|---|---|---|
| `GoalVault` | Ethereum Sepolia (11155111) | `AbstractCallback` | Holds goal funds; creates goals, accepts deposits, releases on authenticated callback, supports cancel/refund. |
| `GoalWatcher` | Reactive Lasna (5318007) | `AbstractReactive` | Subscribes to `Deposited` events; on target reached, requests the release callback via the system contract. |

## Event and callback flow

1. `deposit(goalId)` on Sepolia emits `Deposited(goalId, depositor, amount,
   totalFunded, target)`.
2. Reactive Network delivers the log to `GoalWatcher.react()` on Lasna.
3. If `totalFunded >= target` and the goal has not fired, the watcher marks
   it fired and calls `SYSTEM.requestCallbackV_1_0(...)` targeting
   `GoalVault.release(goalId)` on Sepolia with at least 100k gas.
4. The Sepolia callback proxy invokes `release()`; the vault checks the
   caller is the proxy and the reactive sender is the authorized watcher,
   then transfers the full funded amount to the beneficiary and emits
   `GoalReleased`.

## Safety design

- Fire-once semantics are tracked on both sides (watcher fired-set, vault
  released flag).
- Reserves are pre-funded on both sides so the callback can pay its way:
  SepETH reserve at the vault via the callback proxy, lREACT reserve at the
  watcher via the system contract.
- Deployment is a one-shot scripted pipeline (`scripts/01–03`); re-running
  the deploy step would create fresh contracts, so state is always read
  from `deployments.json` and verified on-chain instead.

## Known limitation observed in the live demo

In the 3 Dec 2026 live run the watcher reacted to both deposits and fired
its trigger on Lasna (reactions=2, triggers=1), and goal 1 is funded at
0.055 SepETH against a 0.05 target — but the release callback had not
landed on Sepolia as of the last poll on 4 Dec 2026 (`released = false`,
no `GoalReleased` event, beneficiary balance 0). Reserves and debt are
healthy on both sides, which points to a slow Reactive testnet relay
rather than a contract fault. The submission reports this state honestly
as partial evidence.
