import { createWalletClient, createPublicClient, http, parseAbi } from "viem";
import { hardhat } from "viem/chains";
import { mnemonicToAccount } from "viem/accounts";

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

const PIGGY_BANK = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";

const piggyAbi = parseAbi([
  "function withdraw(uint256 amount) external",
  "function payments(address) view returns (uint256)",
]);

const amount = 500n;

const before = await public_.readContract({
  address: PIGGY_BANK,
  abi: piggyAbi,
  functionName: "payments",
  args: [account.address],
});
console.log("Balance before:", before.toString());

const hash = await wallet.writeContract({
  address: PIGGY_BANK,
  abi: piggyAbi,
  functionName: "withdraw",
  args: [amount],
});
await public_.waitForTransactionReceipt({ hash });
console.log("Withdrawn", amount.toString(), "tokens. TX:", hash);

const after = await public_.readContract({
  address: PIGGY_BANK,
  abi: piggyAbi,
  functionName: "payments",
  args: [account.address],
});
console.log("Balance after:", after.toString());
