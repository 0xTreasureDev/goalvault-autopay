# Tasks — GoalVault Autopay

- [x] Write `GoalVault.sol` (goals, deposits, authenticated release, cancel)
- [x] Write `GoalWatcher.sol` (subscription, fire-once trigger, pause, coverDebt)
- [x] Foundry test suite covering the full loop and guard rails (8/8 pass)
- [x] Dependency-free live dashboard (`frontend/index.html`)
- [x] Scripted pipeline: fund Lasna, deploy and wire, run the demo
- [x] Deploy both contracts (Lasna watcher, Sepolia vault) and fund reserves
- [x] Run the live demo: create goal 1, deposit 0.03 + 0.025 SepETH
- [x] Confirm the watcher reacted on Lasna (reactions=2, triggers=1)
- [ ] Confirm the release callback landed on Sepolia
      (still `released = false` at the last poll, 4 Dec 2026 15:02 WITA;
      submission proceeds with this partial evidence stated honestly)
- [x] Publish the public repository with deployment evidence
- [ ] Record the demo video (under 3 minutes, shot list in SUBMISSION.md)
- [ ] Submit the DoraHacks BUIDL form before 5 Dec 2026 06:00 WITA
