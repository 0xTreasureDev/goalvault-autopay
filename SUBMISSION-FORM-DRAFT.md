# DoraHacks BUIDL form — paste-ready draft

Prepared 2026-12-04 for the Reactive Omni Buildathon submission
(deadline 5 Dec 2026 06:00 WITA). Copy each field into the form as-is.
The only field still missing is the demo video URL (step: record the
<3 min video per the shot list in SUBMISSION.md and paste its link).

---

**Project name**

GoalVault Autopay

**Track**

Set It and Forget It

**Repository**

https://github.com/0xTreasureDev/goalvault-autopay

**Description**

GoalVault Autopay is a savings goal that pays itself out. Anyone can open
a goal in the GoalVault contract on Ethereum Sepolia — a beneficiary and
a target amount — and anyone can deposit toward it. A reactive contract
(GoalWatcher) on Reactive Lasna subscribes to the vault's Deposited
events; the moment a deposit pushes funding to the target, it requests a
callback through the Reactive system contract, and the vault releases the
full amount to the beneficiary automatically. No keeper, no off-chain
bot, no private key sitting on a server: the automation is the contract.
The vault authenticates callbacks twice (callback proxy + authorized
reactive sender), fires at most once per goal, and lets owners cancel and
reclaim deposits before release. Built with Reactive's reactive-lib-omni
base contracts; 8 Foundry tests cover the full loop, including guard
rails against forged callbacks and premature releases.

**Honest status note (include in the form's status/notes field if one
exists, otherwise append to the description)**

Live demo state as of 4 Dec 2026, 15:02 WITA: goal 1 is fully funded
(0.055 SepETH deposited against a 0.05 SepETH target), and the watcher
on Lasna reacted to both deposits and fired its release trigger
(reactions=2, triggers=1). The final leg of the loop — the Reactive
relay delivering the release callback to Sepolia — had not landed on
chain yet at the last poll (getGoal(1).released = false, no GoalReleased
event, beneficiary balance still 0), with reserves and watcher debt
healthy on both sides. We are submitting with this partial evidence
stated plainly rather than claiming a completed release; the repository
(DEMO-RESULTS.md, deployments.json) tracks the on-chain state and will
be updated if the callback lands.

**Contract addresses**

- GoalWatcher (Reactive Lasna, chain 5318007):
  0x6D0D9eE016f239c8568502F63E3f4bd069f5d3C8
  https://lasna.reactscan.net/address/0x6D0D9eE016f239c8568502F63E3f4bd069f5d3C8
- GoalVault (Ethereum Sepolia, chain 11155111):
  0x2CAFa3f4a8E7b562E104B05FC6b0da2b13Db89F0
  https://sepolia.etherscan.io/address/0x2CAFa3f4a8E7b562E104B05FC6b0da2b13Db89F0

**Transaction hashes (the loop so far)**

- Lasna faucet exchange (0.1 SepETH → 10.5 lREACT):
  0xbcac88a869e3701d1266956a68c9cac39341d38e314e00e34486536258abfde7
  https://sepolia.etherscan.io/tx/0xbcac88a869e3701d1266956a68c9cac39341d38e314e00e34486536258abfde7
- GoalWatcher deployment (Lasna):
  0x7167df66fb31172fa0b8fe06287e16fd0567da4752f4e20bf3d35fa0a86e9747
  https://lasna.reactscan.net/tx/0x7167df66fb31172fa0b8fe06287e16fd0567da4752f4e20bf3d35fa0a86e9747
- GoalVault deployment (Sepolia):
  0x7b9975d529277e7cbcd2cea8ef073e80fe75bc389b89ffc3f3e5681c228b24cd
  https://sepolia.etherscan.io/tx/0x7b9975d529277e7cbcd2cea8ef073e80fe75bc389b89ffc3f3e5681c228b24cd
- setVault subscription (Lasna):
  0xe913e6eb345fff85dbfb7ab32997d28c44b02fcb1f24d0e482d78886ccfd4c26
  https://lasna.reactscan.net/tx/0xe913e6eb345fff85dbfb7ab32997d28c44b02fcb1f24d0e482d78886ccfd4c26
- createGoal, goal 1 (Sepolia):
  0x5fbca5bea51c0c792a1fd4c21be1bdf83816b515b12257b806e538af83439894
  https://sepolia.etherscan.io/tx/0x5fbca5bea51c0c792a1fd4c21be1bdf83816b515b12257b806e538af83439894
- Deposit #1, 0.03 SepETH, below target (Sepolia):
  0x95e43f18ef474e7fc78fc2a2d5c89c2c36825a92832f1376f3e47d42d1358088
  https://sepolia.etherscan.io/tx/0x95e43f18ef474e7fc78fc2a2d5c89c2c36825a92832f1376f3e47d42d1358088
- Deposit #2, 0.025 SepETH, crosses target (Sepolia):
  0xf0720ba88b5d66400ea7246662fd58dbf6e8203f457c5bed8267f949a845fb95
  https://sepolia.etherscan.io/tx/0xf0720ba88b5d66400ea7246662fd58dbf6e8203f457c5bed8267f949a845fb95
- Watcher reactions and trigger: visible on the GoalWatcher contract page
  on Lasna Reactscan (reactions=2, triggers=1).

**Partial evidence checklist**

- [x] Both contracts deployed on-chain and publicly inspectable
- [x] Watcher subscribed to the vault (setVault tx above)
- [x] Reserves funded on both sides (vault SepETH via callback proxy,
      watcher lREACT via system contract)
- [x] Demo goal created; two deposits landed; goal funded at 110% of target
- [x] Watcher reacted to both deposits and fired exactly one trigger
- [ ] Release callback delivered to Sepolia (pending in the Reactive
      testnet relay at last poll — stated honestly, not claimed)

**Demo video**

<PASTE VIDEO URL HERE after recording — under 3 minutes, shot list in
SUBMISSION.md step 6. Note: scenes 4–5 of the shot list assume the
release has landed; if it has not, film scenes 1–3 and show the funded
goal plus the watcher's trigger on Lasna, with the pending callback
stated on screen.>
