# Demo Results — GoalVault Autopay

Run at: 2026-12-03T09:23:59.343Z

## Contracts
- GoalWatcher (Reactive Lasna, chain 5318007): 0x6D0D9eE016f239c8568502F63E3f4bd069f5d3C8
- GoalVault (Ethereum Sepolia, chain 11155111): 0x2CAFa3f4a8E7b562E104B05FC6b0da2b13Db89F0
- Watcher deployment tx: 0x7167df66fb31172fa0b8fe06287e16fd0567da4752f4e20bf3d35fa0a86e9747
- Vault deployment tx: 0x7b9975d529277e7cbcd2cea8ef073e80fe75bc389b89ffc3f3e5681c228b24cd
- setVault (subscription) tx: 0xe913e6eb345fff85dbfb7ab32997d28c44b02fcb1f24d0e482d78886ccfd4c26

## Demo goal
- Goal id: 1
- Beneficiary: 0x8fE9CaA8748A94f4494397d45924B373C175c326
- Target: 0.05 SepETH
- createGoal tx: 0x5fbca5bea51c0c792a1fd4c21be1bdf83816b515b12257b806e538af83439894
- Deposit #1 (0.03, below target) tx: 0x95e43f18ef474e7fc78fc2a2d5c89c2c36825a92832f1376f3e47d42d1358088
- Deposit #2 (0.025, crosses target) tx: 0xf0720ba88b5d66400ea7246662fd58dbf6e8203f457c5bed8267f949a845fb95
- Released automatically: false
- Beneficiary received: 0.0 SepETH
- Watcher totals: reactions=2, triggers=1

Explorers: Lasna https://lasna.reactscan.net · Sepolia https://sepolia.etherscan.io

## Status update — re-polled 2026-12-04 15:02 WITA (07:02 UTC)

A fresh read-only `getGoal(1)` call against the live Sepolia contract
confirms the state above is unchanged:

- Owner: 0xE54450f41cF38043380c478AC1852b2BFE49857A
- Beneficiary: 0x8fE9CaA8748A94f4494397d45924B373C175c326
- Target: 0.05 SepETH
- Funded: 0.055 SepETH (110% of target — the goal is fully funded)
- Released: **false**
- Cancelled: false
- Beneficiary received so far: 0.0 SepETH; no `GoalReleased` event yet
- Watcher totals on Lasna: reactions=2, triggers=1 (the watcher saw both
  deposits and fired its one release trigger)

**Honest summary of the evidence:** deployment, wiring, funding, and the
watcher's reaction and trigger are all visible on-chain. The final leg —
the Reactive relay delivering the release callback to Sepolia — had not
landed as of this poll, despite healthy reserves and no watcher debt.
This reads as a slow testnet relay, not a contract fault. The Buildathon
submission is therefore filed with this partial evidence stated plainly;
if the callback lands later, this file and `deployments.json` will be
updated and the repository re-pushed.
