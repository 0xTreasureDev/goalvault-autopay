// Step 3: scripted end-to-end demo of the full reactive loop.
//   1. Create a savings goal on Sepolia (target 0.05 SepETH, beneficiary = a
//      fresh demo address whose balance we watch).
//   2. Deposit 0.03 SepETH  -> goal NOT released (watcher observes, no trigger).
//   3. Deposit 0.025 SepETH -> total 0.055 >= target -> GoalWatcher reacts on
//      Lasna and requests a callback -> the vault releases 0.055 SepETH to the
//      beneficiary on Sepolia, with no further human transaction.
// Writes DEMO-RESULTS.md with every address and tx hash for the submission.
// Usage: node scripts/03-demo.mjs
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ethers } from "ethers";
import { ROOT, artifact, fmt, loadDeployments, saveDeployments, sepoliaWallet, lasnaWallet } from "./common.mjs";

const deployments = loadDeployments();
if (!deployments.goalVault || !deployments.goalWatcher) {
  console.error("deployments.json missing contracts. Run scripts/02-deploy.mjs first.");
  process.exit(1);
}

const sep = sepoliaWallet();
const lasna = lasnaWallet();
const vault = new ethers.Contract(deployments.goalVault, artifact("GoalVault").abi, sep);
const watcher = new ethers.Contract(deployments.goalWatcher, artifact("GoalWatcher").abi, lasna);

// Fresh beneficiary so the payout is unambiguous on the explorer.
const beneficiary = ethers.Wallet.createRandom().address;
const target = ethers.parseEther("0.05");
const dep1 = ethers.parseEther("0.03");
const dep2 = ethers.parseEther("0.025");

console.log(`Beneficiary (fresh demo address): ${beneficiary}`);
const benBefore = await sep.provider.getBalance(beneficiary);

console.log("\nCreating goal (target 0.05 SepETH)...");
const createTx = await vault.createGoal(beneficiary, target);
const createRcpt = await createTx.wait();
const goalId = await vault.nextGoalId() - 1n;
console.log(`createGoal tx (Sepolia): ${createTx.hash}; goalId = ${goalId}`);

console.log("\nDeposit #1: 0.03 SepETH (below target)...");
const depTx1 = await vault.deposit(goalId, { value: dep1 });
await depTx1.wait();
console.log(`deposit tx (Sepolia): ${depTx1.hash}`);

console.log("Waiting 45s for the watcher to observe deposit #1...");
await new Promise((r) => setTimeout(r, 45_000));
let goal = await vault.getGoal(goalId);
let reactions = await watcher.reactions();
console.log(`Watcher reactions so far: ${reactions}; goal released = ${goal.released}`);
if (goal.released) {
  console.error("Unexpected: goal released below target. Aborting.");
  process.exit(1);
}

console.log("\nDeposit #2: 0.025 SepETH (total 0.055 >= target)...");
const depTx2 = await vault.deposit(goalId, { value: dep2 });
await depTx2.wait();
console.log(`deposit tx (Sepolia): ${depTx2.hash}`);

console.log("Polling for the autonomous release (reactive tx on Lasna + callback on Sepolia)...");
let released = false;
for (let i = 0; i < 40; i++) {
  await new Promise((r) => setTimeout(r, 15_000));
  goal = await vault.getGoal(goalId);
  reactions = await watcher.reactions();
  const triggers = await watcher.triggers();
  console.log(`  [${(i + 1) * 15}s] reactions=${reactions} triggers=${triggers} released=${goal.released}`);
  if (goal.released) {
    released = true;
    break;
  }
}

const benAfter = await sep.provider.getBalance(beneficiary);
const received = benAfter - benBefore;

const lines = [
  "# Demo Results — GoalVault Autopay",
  "",
  `Run at: ${new Date().toISOString()}`,
  "",
  "## Contracts",
  `- GoalWatcher (Reactive Lasna, chain 5318007): ${deployments.goalWatcher}`,
  `- GoalVault (Ethereum Sepolia, chain 11155111): ${deployments.goalVault}`,
  `- Watcher deployment tx: ${deployments.goalWatcherDeployTx}`,
  `- Vault deployment tx: ${deployments.goalVaultDeployTx}`,
  `- setVault (subscription) tx: ${deployments.setVaultTx}`,
  "",
  "## Demo goal",
  `- Goal id: ${goalId}`,
  `- Beneficiary: ${beneficiary}`,
  `- Target: ${fmt(target)} SepETH`,
  `- createGoal tx: ${createTx.hash}`,
  `- Deposit #1 (0.03, below target) tx: ${depTx1.hash}`,
  `- Deposit #2 (0.025, crosses target) tx: ${depTx2.hash}`,
  `- Released automatically: ${released}`,
  `- Beneficiary received: ${fmt(received)} SepETH`,
  `- Watcher totals: reactions=${reactions}, triggers=${await watcher.triggers()}`,
  "",
  "Explorers: Lasna https://lasna.reactscan.net · Sepolia https://sepolia.etherscan.io",
  "",
].join("\n");
writeFileSync(join(ROOT, "DEMO-RESULTS.md"), lines);
saveDeployments({ ...deployments, demo: { goalId: goalId.toString(), beneficiary, createTx: createTx.hash, depositTx1: depTx1.hash, depositTx2: depTx2.hash, released } });

console.log("\n" + lines);
if (!released) {
  console.error("Release did not land within 10 minutes. Check watcher debt/reserves on Lasna Reactscan and the vault's reserves on the Sepolia proxy, then re-poll getGoal.");
  process.exit(1);
}
console.log("Demo complete: the release happened with no human transaction after deposit #2.");
