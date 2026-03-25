import { createWalletClient, createPublicClient, http, parseAbi } from "viem";
import { hardhat } from "viem/chains";
import { mnemonicToAccount } from "viem/accounts";

const sender = mnemonicToAccount(
  "test test test test test test test test test test test junk",
  { addressIndex: 0 }
);

const receiver = mnemonicToAccount(
  "test test test test test test test test test test test junk",
  { addressIndex: 1 }
);

const wallet = createWalletClient({
  account: sender,
  chain: hardhat,
  transport: http("http://127.0.0.1:8545"),
});

const public_ = createPublicClient({
  chain: hardhat,
  transport: http("http://127.0.0.1:8545"),
});

const PIGGY_BANK = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";

const piggyAbi = parseAbi([
  "function transfer(address to, uint256 amount) external",
  "function payments(address) view returns (uint256)",
]);

const amount = 200n;

// 1. Check balances before
const senderBefore = await public_.readContract({
  address: PIGGY_BANK,
  abi: piggyAbi,
  functionName: "payments",
  args: [sender.address],
});
const receiverBefore = await public_.readContract({
  address: PIGGY_BANK,
  abi: piggyAbi,
  functionName: "payments",
  args: [receiver.address],
});
console.log("Sender balance before:", senderBefore.toString());
console.log("Receiver balance before:", receiverBefore.toString());

// 2. Transfer
const hash = await wallet.writeContract({
  address: PIGGY_BANK,
  abi: piggyAbi,
  functionName: "transfer",
  args: [receiver.address, amount],
});
await public_.waitForTransactionReceipt({ hash });
console.log("Transferred", amount.toString(), "tokens. TX:", hash);

// 3. Check balances after
const senderAfter = await public_.readContract({
  address: PIGGY_BANK,
  abi: piggyAbi,
  functionName: "payments",
  args: [sender.address],
});
const receiverAfter = await public_.readContract({
  address: PIGGY_BANK,
  abi: piggyAbi,
  functionName: "payments",
  args: [receiver.address],
});
console.log("Sender balance after:", senderAfter.toString());
console.log("Receiver balance after:", receiverAfter.toString());
