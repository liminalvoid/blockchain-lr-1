// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.28;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {Test} from "forge-std/Test.sol";

import {PiggyBank} from "./PiggyBank.sol";
import {MockToken} from "./MockToken.sol";

contract PiggyBankTest is Test {
  PiggyBank piggyBank;
  MockToken token;

  address user = address(0xDEAF);

  function setUp() public {
    token = new MockToken();
    piggyBank = new PiggyBank(address(token));
  }

  function test_InitialValue() public view {
    require(piggyBank.payments(user) == 0, "Initial value should be 0");
  }

  function testFuzz_Deposit(uint256 value) public {
    vm.assume(value > 0 && value <= 1e30);

    token.mint(user, value);
    vm.startPrank(user);
    token.approve(address(piggyBank), value);

    uint prevValue = piggyBank.payments(user);
    piggyBank.deposit(value);

    require(
      piggyBank.payments(user) == prevValue + value,
      "Value after calling deposit with value should be equal to value plus previous amount"
    );
    vm.stopPrank();
  }

  function test_DepositZero() public {
    vm.expectRevert();

    vm.prank(user);
    piggyBank.deposit(0);
  }
}
