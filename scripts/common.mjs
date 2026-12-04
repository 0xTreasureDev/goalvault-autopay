// Shared helpers for the GoalVault Autopay deploy/demo scripts.
// Reads the throwaway testnet key from ../.keys/deployer.key (never prints it).
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ethers } from "ethers";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

export const LASNA_RPC = "https://lasna-rpc.rnk.dev/";
export const SEPOLIA_RPC = "https://ethereum-sepolia-rpc.publicnode.com";
export const SEPOLIA_CHAIN_ID = 11155111n;
export const LASNA_CHAIN_ID = 5318007n;

// Reactive system contract (same address on Lasna and mainnet).
export const SYSTEM = "0x8888888888888888888888888888888888888888";
// Reactive callback proxy on Ethereum Sepolia.
export const SEPOLIA_CALLBACK_PROXY = "0xAa14d9Cd0f788Ca23d11805986C1d8bd035D23b4";
// Lasna faucet contract on Ethereum Sepolia: send Sepolia ETH, receive lREACT
// on Lasna at 1 ETH -> 100 lREACT. request(address) credits that address.
export const LASNA_FAUCET_ON_SEPOLIA = "0x9b9BB25f1A81078C544C829c5EB7822d747Cf434";

export function loadKey() {
  const key = readFileSync(join(ROOT, ".keys", "deployer.key"), "utf8").trim();
  if (!key) throw new Error(".keys/deployer.key is empty");
  return key.startsWith("0x") ? key : `0x${key}`;
}

export function lasnaWallet() {
  const provider = new ethers.JsonRpcProvider(LASNA_RPC);
  return new ethers.Wallet(loadKey(), provider);
}

export function sepoliaWallet() {
  const provider = new ethers.JsonRpcProvider(SEPOLIA_RPC);
  return new ethers.Wallet(loadKey(), provider);
}

export function artifact(name) {
  const path = join(ROOT, "out", `${name}.sol`, `${name}.json`);
  const json = JSON.parse(readFileSync(path, "utf8"));
  return { abi: json.abi, bytecode: json.bytecode.object };
}

export function loadDeployments() {
  try {
    return JSON.parse(readFileSync(join(ROOT, "deployments.json"), "utf8"));
  } catch {
    return {};
  }
}

export function saveDeployments(data) {
  writeFileSync(join(ROOT, "deployments.json"), JSON.stringify(data, null, 2) + "\n");
}

export const fmt = (wei) => ethers.formatEther(wei);
