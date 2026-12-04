// Step 1: turn Sepolia ETH into Lasna lREACT via the official Reactive faucet
// contract on Ethereum Sepolia (1 SepETH -> 100 lREACT, max 5 ETH per tx).
// Usage: node scripts/01-fund-lasna.mjs [sepEthAmount]   (default 0.1 -> 10 lREACT)
import { ethers } from "ethers";
import { LASNA_FAUCET_ON_SEPOLIA, fmt, lasnaWallet, sepoliaWallet } from "./common.mjs";

const amount = process.argv[2] ?? "0.1";
const sep = sepoliaWallet();
const lasnaProvider = lasnaWallet().provider;

const sepBal = await sep.provider.getBalance(sep.address);
console.log(`Deployer (Sepolia): ${sep.address}`);
console.log(`Sepolia balance:    ${fmt(sepBal)} SepETH`);
if (sepBal < ethers.parseEther(amount)) {
  console.error(
    `\nNot enough Sepolia ETH. Fund ${sep.address} with at least ${amount} SepETH first ` +
      `(see SUBMISSION.md, step 2) and re-run.`
  );
  process.exit(1);
}

const lasnaBefore = await lasnaProvider.getBalance(sep.address);
console.log(`Lasna balance before: ${fmt(lasnaBefore)} lREACT`);

const faucet = new ethers.Contract(
  LASNA_FAUCET_ON_SEPOLIA,
  ["function request(address) payable"],
  sep
);
console.log(`Requesting lREACT: sending ${amount} SepETH to the Lasna faucet contract...`);
const tx = await faucet.request(sep.address, { value: ethers.parseEther(amount) });
console.log(`Faucet tx (Sepolia): ${tx.hash}`);
await tx.wait();
console.log("Faucet tx confirmed. Waiting for the Lasna credit...");

for (let i = 0; i < 30; i++) {
  const bal = await lasnaProvider.getBalance(sep.address);
  if (bal > lasnaBefore) {
    console.log(`Lasna balance after: ${fmt(bal)} lREACT  (+${fmt(bal - lasnaBefore)})`);
    console.log("Step 1 done. Next: node scripts/02-deploy.mjs");
    process.exit(0);
  }
  await new Promise((r) => setTimeout(r, 10_000));
}
console.error("Timed out waiting for the Lasna credit; check the faucet tx on Sepolia Etherscan and re-check the Lasna balance shortly.");
process.exit(1);
