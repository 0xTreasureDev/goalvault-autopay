// Step 2: deploy the full system and wire it up.
//   Lasna:   GoalWatcher (funded with lREACT at deployment)
//   Sepolia: GoalVault (callback proxy + watcher as authorized sender),
//            then watcher.setVault(vault) subscribes to Deposited events,
//            and the vault gets fee reserves via the proxy's depositTo().
// Writes deployments.json. Usage: node scripts/02-deploy.mjs
import { ethers } from "ethers";
import {
  SEPOLIA_CALLBACK_PROXY,
  SYSTEM,
  artifact,
  fmt,
  lasnaWallet,
  loadDeployments,
  saveDeployments,
  sepoliaWallet,
} from "./common.mjs";

const WATCHER_FUNDING = ethers.parseEther("3"); // lREACT: deploy value, covers many reactions
const VAULT_RESERVES = ethers.parseEther("0.05"); // SepETH held by the proxy for callback fees

const lasna = lasnaWallet();
const sep = sepoliaWallet();

const lasnaBal = await lasna.provider.getBalance(lasna.address);
console.log(`Lasna balance:   ${fmt(lasnaBal)} lREACT`);
if (lasnaBal < WATCHER_FUNDING + ethers.parseEther("0.5")) {
  console.error("Not enough lREACT. Run scripts/01-fund-lasna.mjs first.");
  process.exit(1);
}
const sepBal = await sep.provider.getBalance(sep.address);
console.log(`Sepolia balance: ${fmt(sepBal)} SepETH`);
if (sepBal < VAULT_RESERVES + ethers.parseEther("0.05")) {
  console.error("Not enough Sepolia ETH for vault deployment + reserves (need ~0.1 SepETH).");
  process.exit(1);
}

// 1. Deploy GoalWatcher on Lasna.
console.log("\nDeploying GoalWatcher on Lasna...");
const watcherArt = artifact("GoalWatcher");
const watcherFactory = new ethers.ContractFactory(watcherArt.abi, watcherArt.bytecode, lasna);
const watcher = await watcherFactory.deploy({ value: WATCHER_FUNDING });
const watcherDeployTx = watcher.deploymentTransaction().hash;
await watcher.waitForDeployment();
const watcherAddr = await watcher.getAddress();
console.log(`GoalWatcher: ${watcherAddr}  (tx ${watcherDeployTx})`);

// 2. Deploy GoalVault on Sepolia, authorizing the watcher.
console.log("\nDeploying GoalVault on Ethereum Sepolia...");
const vaultArt = artifact("GoalVault");
const vaultFactory = new ethers.ContractFactory(vaultArt.abi, vaultArt.bytecode, sep);
const vault = await vaultFactory.deploy(SEPOLIA_CALLBACK_PROXY, watcherAddr);
const vaultDeployTx = vault.deploymentTransaction().hash;
await vault.waitForDeployment();
const vaultAddr = await vault.getAddress();
console.log(`GoalVault:   ${vaultAddr}  (tx ${vaultDeployTx})`);

// 3. Wire the watcher to the vault (subscribes to Deposited on Sepolia).
console.log("\nWiring watcher -> vault (subscribe)...");
const setTx = await watcher.setVault(vaultAddr);
await setTx.wait();
console.log(`setVault tx (Lasna): ${setTx.hash}`);

// 4. Fund the vault's callback-fee reserves through the Sepolia proxy.
console.log("\nFunding vault reserves via callback proxy depositTo()...");
const proxy = new ethers.Contract(
  SEPOLIA_CALLBACK_PROXY,
  ["function depositTo(address) payable", "function reserves(address) view returns (uint256)"],
  sep
);
try {
  const depTx = await proxy.depositTo(vaultAddr, { value: VAULT_RESERVES });
  await depTx.wait();
  const reserves = await proxy.reserves(vaultAddr);
  console.log(`depositTo tx (Sepolia): ${depTx.hash}; vault reserves now ${fmt(reserves)} SepETH`);
} catch (e) {
  console.log(`depositTo failed (${e.shortMessage ?? e.message}); falling back to a direct transfer.`);
  const t = await sep.sendTransaction({ to: vaultAddr, value: VAULT_RESERVES });
  await t.wait();
  console.log(`Direct funding tx (Sepolia): ${t.hash}`);
}

// 5. Top up the watcher's reserves on Lasna through the system contract.
console.log("\nFunding watcher reserves via system contract depositTo()...");
const system = new ethers.Contract(
  SYSTEM,
  ["function depositTo(address) payable", "function reserves(address) view returns (uint256)"],
  lasna
);
try {
  const depTx = await system.depositTo(watcherAddr, { value: ethers.parseEther("1") });
  await depTx.wait();
  const reserves = await system.reserves(watcherAddr);
  console.log(`depositTo tx (Lasna): ${depTx.hash}; watcher reserves now ${fmt(reserves)} lREACT`);
} catch (e) {
  console.log(`System depositTo skipped (${e.shortMessage ?? e.message}); the watcher's own balance covers fees via pay().`);
}

const deployments = {
  ...loadDeployments(),
  network: {
    lasna: { chainId: 5318007, rpc: "https://lasna-rpc.rnk.dev/", explorer: "https://lasna.reactscan.net" },
    sepolia: { chainId: 11155111, rpc: "https://ethereum-sepolia-rpc.publicnode.com", explorer: "https://sepolia.etherscan.io" },
  },
  deployer: lasna.address,
  goalWatcher: watcherAddr,
  goalWatcherDeployTx: watcherDeployTx,
  goalVault: vaultAddr,
  goalVaultDeployTx: vaultDeployTx,
  setVaultTx: setTx.hash,
  deployedAt: new Date().toISOString(),
};
saveDeployments(deployments);
console.log("\nDeployment complete. Saved to deployments.json");
console.log("Next: node scripts/03-demo.mjs");
