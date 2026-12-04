# Project steering — GoalVault Autopay

## Purpose

GoalVault Autopay is a two-contract demo for the Reactive Omni Buildathon
(track: Set It and Forget It). A savings-goal vault on Ethereum Sepolia
releases its funds to the beneficiary automatically when deposits reach the
target, driven by a reactive contract on Reactive Lasna. No keeper, no
off-chain bot, no private key on a server.

## Architecture rules

- `GoalVault` lives on the origin chain (Ethereum Sepolia, 11155111) and is
  the only contract that ever holds or moves funds.
- `GoalWatcher` lives on Reactive Lasna (5318007), inherits
  `AbstractReactive`, and subscribes to the vault's `Deposited` events.
- The watcher never fires below target, fires at most once per goal, and
  requests the callback through the Reactive system contract only.
- The vault authenticates every callback twice: the caller must be the
  Reactive callback proxy, and the reactive sender must be the authorized
  watcher address.

## Tech stack and conventions

- Solidity 0.8.29, Foundry (forge build / forge test), solc via foundry.toml.
- Official `reactive-lib-omni` base contracts, vendored under `lib/`.
- Deploy and demo automation in plain ethers.js scripts under `scripts/`
  (numbered pipeline: 01 fund Lasna, 02 deploy and wire, 03 demo).
- Tests use a mock system contract etched at the real SYSTEM address
  `0x8888…8888`; the suite must stay at 8/8 passing.
- Frontend is a single dependency-free HTML file using raw JSON-RPC.

## Design constraints

- Testnet only. No mainnet deployment, no real funds anywhere.
- Halal-clean by design: plain native-asset custody and payout. No lending
  or interest, no gambling, no prediction markets, no leverage mechanics.
- The deployer is a throwaway testnet keypair kept in `.keys/` (mode 600);
  it is never committed and never printed.
- On-chain state is the source of truth. Status documents must report what
  the chain actually shows, including a release that has not landed yet.
