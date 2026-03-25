import { createWalletClient, createPublicClient, http, parseAbi } from "viem";
import { hardhat } from "viem/chains";
import { mnemonicToAccount } from "viem/accounts";

// account[0] is the owner (deployed the contract)
const owner = mnemonicToAccount(
  "test test test test test test test test test test test junk",
  { addressIndex: 0 }
);

const ownerWallet = createWalletClient({
  account: owner,
  chain: hardhat,
  transport: http("http://127.0.0.1:8545"),
});

const public_ = createPublicClient({
  chain: hardhat,
  transport: http("http://127.0.0.1:8545"),
});

const MOCK_TOKEN = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
const PIGGY_BANK = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";

const piggyAbi = parseAbi([
  "function toggleRefund() external",
  "function refund() external",
  "function payments(address) view returns (uint256)",
  "function refundsEnabled() view returns (bool)",
]);

const tokenAbi = parseAbi([
  "function balanceOf(address) view returns (uint256)",
]);

// 1. Enable refunds (only owner can do this)
let hash = await ownerWallet.writeContract({
  address: PIGGY_BANK,
  abi: piggyAbi,
  functionName: "toggleRefund",
});
await public_.waitForTransactionReceipt({ hash });

const enabled = await public_.readContract({
  address: PIGGY_BANK,
  abi: piggyAbi,
  functionName: "refundsEnabled",
});
console.log("Refunds enabled:", enabled);

// 2. Check balance before refund
const piggyBalance = await public_.readContract({
  address: PIGGY_BANK,
  abi: piggyAbi,
  functionName: "payments",
  args: [owner.address],
});
console.log("PiggyBank balance:", piggyBalance.toString());

const tokensBefore = await public_.readContract({
  address: MOCK_TOKEN,
  abi: tokenAbi,
  functionName: "balanceOf",
  args: [owner.address],
});
console.log("Token balance before:", tokensBefore.toString());

// 3. Refund
hash = await ownerWallet.writeContract({
  address: PIGGY_BANK,
  abi: piggyAbi,
  functionName: "refund",
});
await public_.waitForTransactionReceipt({ hash });
console.log("Refunded. TX:", hash);

// 4. Verify
const piggyAfter = await public_.readContract({
  address: PIGGY_BANK,
  abi: piggyAbi,
  functionName: "payments",
  args: [owner.address],
});
const tokensAfter = await public_.readContract({
  address: MOCK_TOKEN,
  abi: tokenAbi,
  functionName: "balanceOf",
  args: [owner.address],
});
console.log("PiggyBank balance after:", piggyAfter.toString());
console.log("Token balance after:", tokensAfter.toString());