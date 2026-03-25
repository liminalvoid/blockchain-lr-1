import { createWalletClient, createPublicClient, http, parseAbi } from "viem";
import { hardhat } from "viem/chains";
import { mnemonicToAccount } from "viem/accounts";

// first Hardhat default account
const account = mnemonicToAccount(
  "test test test test test test test test test test test junk",
  { addressIndex: 0 }
);

const wallet = createWalletClient({
  account,
  chain: hardhat,
  transport: http("http://127.0.0.1:8545"),
});

const public_ = createPublicClient({
  chain: hardhat,
  transport: http("http://127.0.0.1:8545"),
});

// replace with your deployed addresses from Ignition output
const MOCK_TOKEN = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
const PIGGY_BANK = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";

const tokenAbi = parseAbi([
  "function mint(address to, uint256 amount) external",
  "function approve(address spender, uint256 amount) external returns (bool)",
  "function balanceOf(address) view returns (uint256)",
]);

const piggyAbi = parseAbi([
  "function deposit(uint256 amount) external",
  "function payments(address) view returns (uint256)",
]);

const amount = 1000n;

// 1. Mint tokens to yourself
let hash = await wallet.writeContract({
  address: MOCK_TOKEN,
  abi: tokenAbi,
  functionName: "mint",
  args: [account.address, amount],
});
await public_.waitForTransactionReceipt({ hash });
console.log("Minted", amount.toString(), "tokens");

// 2. Approve PiggyBank to spend them
hash = await wallet.writeContract({
  address: MOCK_TOKEN,
  abi: tokenAbi,
  functionName: "approve",
  args: [PIGGY_BANK, amount],
});
await public_.waitForTransactionReceipt({ hash });
console.log("Approved PiggyBank");

// 3. Deposit into PiggyBank
hash = await wallet.writeContract({
  address: PIGGY_BANK,
  abi: piggyAbi,
  functionName: "deposit",
  args: [amount],
});
await public_.waitForTransactionReceipt({ hash });
console.log("Deposited. TX:", hash);

// 4. Verify
const balance = await public_.readContract({
  address: PIGGY_BANK,
  abi: piggyAbi,
  functionName: "payments",
  args: [account.address],
});
console.log("PiggyBank balance:", balance.toString());
