import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("PiggyBankModule", (m) => {
  const token = m.contract("MockToken", []);
  const piggyBank = m.contract("PiggyBank", [token]);

  return { piggyBank };
});
