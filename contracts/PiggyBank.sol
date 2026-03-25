// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

contract PiggyBank {
  using SafeERC20 for IERC20;

  IERC20 public token;
  address public owner;
  mapping(address => uint256) public payments;
  bool public refundsEnabled;

  event Deposit(address indexed sender, uint256 amount);
  event Withdrawal(address indexed sender, uint256 amount);
  event Refund(address indexed sender, uint256 amount);
  event Transfer(address indexed from, address indexed to, uint256 amount);

  modifier onlyOwner() {
    require(msg.sender == owner, "onlyOwner: not an owner");
    _;
  }

  constructor(address _token) {
    require(_token != address(0), "constructor: zero token address");

    token = IERC20(_token);
    owner = msg.sender;
  }

  function deposit(uint256 amount) external {
    require(amount > 0, "deposit: amount must be positive");

    token.safeTransferFrom(msg.sender, address(this), amount);
    payments[msg.sender] += amount;

    emit Deposit(msg.sender, amount);
  }

  function withdraw(uint256 amount) external {
    require(amount > 0, "withdraw: amount must be positive");
    require(amount <= payments[msg.sender], "withdraw: insufficient balance");

    payments[msg.sender] -= amount;
    token.safeTransfer(msg.sender, amount);

    emit Withdrawal(msg.sender, amount);
  }

  function toggleRefund() external onlyOwner {
    refundsEnabled = !refundsEnabled;
  }

  function refund() external {
    require(refundsEnabled, "refund: refunds disabled");

    uint256 amount = payments[msg.sender];
    require(amount > 0, "refund: nothing to refund");

    payments[msg.sender] = 0;
    token.safeTransfer(msg.sender, amount);

    emit Refund(msg.sender, amount);
  }

  function transfer(address to, uint256 amount) external {
    require(to != address(0), "transfer: zero address");
    require(to != msg.sender, "transfer: self-transfer");
    require(amount > 0, "transfer: amount must be positive");
    require(amount <= payments[msg.sender], "transfer: insufficient balance");

    payments[msg.sender] -= amount;
    payments[to] += amount;

    emit Transfer(msg.sender, to, amount);
  }
}
