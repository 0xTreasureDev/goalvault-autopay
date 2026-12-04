# Requirements — GoalVault Autopay

## Overview

A user creates a savings goal in `GoalVault` on Ethereum Sepolia (a
beneficiary address and a target amount). Anyone can deposit toward the
goal. When total funding reaches the target, the full amount must be paid
to the beneficiary automatically, with no human transaction after the
final deposit.

## Functional requirements

1. **Goal creation.** Any address can create a goal with a beneficiary and
   a positive target amount. Each goal gets a sequential id.
2. **Deposits.** Any address can deposit native Sepolia ETH toward an open
   goal. Every deposit emits
   `Deposited(goalId, depositor, amount, totalFunded, target)`.
3. **Reactive observation.** A reactive contract on Reactive Lasna
   subscribes to the vault's `Deposited` events and observes every deposit.
4. **Trigger condition.** The watcher requests a release callback only when
   a deposit pushes `totalFunded` to or past the target, and at most once
   per goal.
5. **Authenticated release.** The vault's `release(goalId)` may only run
   through the Reactive callback proxy on behalf of the authorized watcher.
   It pays the full funded amount to the beneficiary exactly once and marks
   the goal released.
6. **Cancellation.** A goal owner can cancel an unreleased goal and reclaim
   the deposits.
7. **Watcher operations.** The watcher supports a runtime `setVault()`
   subscription, pause/resume, and `coverDebt()` for its Reactive account.

## Non-functional requirements

- Guard rails proven by tests: no callback below target, no duplicate
  trigger, `react()` rejects non-system callers, forged callbacks and
  premature releases revert.
- All automation on-chain: no keeper service, cron job, or server-side key
  is part of the release path.
- Testnet only; no real funds.
