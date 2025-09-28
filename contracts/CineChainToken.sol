// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

/**
 * @title CineChainToken
 * @dev ERC20 token for CineChain platform with staking and governance features
 * @notice Implements the native token for video creation, insurance, and governance
 */
contract CineChainToken is ERC20, ERC20Burnable, Ownable, ReentrancyGuard {
    // Token economics
    uint256 public constant INITIAL_SUPPLY = 1_000_000_000 * 10**18; // 1 billion tokens
    uint256 public constant MAX_SUPPLY = 10_000_000_000 * 10**18; // 10 billion max supply

    // Staking variables
    mapping(address => uint256) public stakedBalance;
    mapping(address => uint256) public stakingTimestamp;
    uint256 public totalStaked;
    uint256 public rewardRate = 125; // 12.5% APY in basis points (125 = 12.5%)

    // Insurance pool allocation
    uint256 public insurancePoolAllocation = 200_000_000 * 10**18; // 200M for insurance
    address public insurancePool;

    // Events
    event Staked(address indexed user, uint256 amount);
    event Unstaked(address indexed user, uint256 amount, uint256 reward);
    event InsurancePoolSet(address indexed pool);
    event RewardsDistributed(address indexed user, uint256 amount);

    /**
     * @dev Constructor
     * @param initialOwner Address that will own the contract
     */
    constructor(address initialOwner)
        ERC20("CineChain Token", "CINE")
        Ownable(initialOwner)
    {
        _mint(initialOwner, INITIAL_SUPPLY);
    }

    /**
     * @dev Set the insurance pool contract address
     * @param _insurancePool Address of the insurance pool contract
     */
    function setInsurancePool(address _insurancePool) external onlyOwner {
        require(_insurancePool != address(0), "Invalid insurance pool address");
        insurancePool = _insurancePool;

        // Allocate tokens to insurance pool
        _transfer(owner(), _insurancePool, insurancePoolAllocation);

        emit InsurancePoolSet(_insurancePool);
    }

    /**
     * @dev Stake tokens to earn rewards
     * @param amount Amount of tokens to stake
     */
    function stake(uint256 amount) external nonReentrant {
        require(amount > 0, "Cannot stake 0 tokens");
        require(balanceOf(msg.sender) >= amount, "Insufficient balance");

        // Transfer tokens to contract
        _transfer(msg.sender, address(this), amount);

        // Update staking info
        stakedBalance[msg.sender] += amount;
        totalStaked += amount;
        stakingTimestamp[msg.sender] = block.timestamp;

        emit Staked(msg.sender, amount);
    }

    /**
     * @dev Unstake tokens and claim rewards
     * @param amount Amount of tokens to unstake
     */
    function unstake(uint256 amount) external nonReentrant {
        require(amount > 0, "Cannot unstake 0 tokens");
        require(stakedBalance[msg.sender] >= amount, "Insufficient staked balance");

        // Calculate rewards
        uint256 reward = calculateReward(msg.sender);

        // Update staking info
        stakedBalance[msg.sender] -= amount;
        totalStaked -= amount;

        // Transfer staked tokens back
        _transfer(address(this), msg.sender, amount);

        // Mint reward tokens if any
        if (reward > 0) {
            _mint(msg.sender, reward);
            emit RewardsDistributed(msg.sender, reward);
        }

        emit Unstaked(msg.sender, amount, reward);
    }

    /**
     * @dev Calculate staking rewards for a user
     * @param user Address of the user
     * @return reward Amount of reward tokens
     */
    function calculateReward(address user) public view returns (uint256) {
        if (stakedBalance[user] == 0) return 0;

        uint256 stakingDuration = block.timestamp - stakingTimestamp[user];
        uint256 annualReward = (stakedBalance[user] * rewardRate) / 10000; // rewardRate in basis points
        uint256 reward = (annualReward * stakingDuration) / 365 days;

        return reward;
    }

    /**
     * @dev Get user's staking information
     * @param user Address of the user
     * @return stakedAmount Amount staked, stakingTime Timestamp when staking started, pendingReward Calculated reward
     */
    function getStakingInfo(address user) external view returns (uint256 stakedAmount, uint256 stakingTime, uint256 pendingReward) {
        return (stakedBalance[user], stakingTimestamp[user], calculateReward(user));
    }

    /**
     * @dev Update reward rate (only owner)
     * @param newRate New reward rate in basis points
     */
    function updateRewardRate(uint256 newRate) external onlyOwner {
        require(newRate <= 5000, "Reward rate too high"); // Max 50%
        rewardRate = newRate;
    }

    /**
     * @dev Mint new tokens (only owner, for controlled inflation)
     * @param to Address to mint tokens to
     * @param amount Amount to mint
     */
    function mint(address to, uint256 amount) external onlyOwner {
        require(totalSupply() + amount <= MAX_SUPPLY, "Exceeds max supply");
        _mint(to, amount);
    }

    /**
     * @dev Override transfer to include staking rewards claim
     */
    function transfer(address to, uint256 amount) public override returns (bool) {
        // Claim any pending rewards before transfer
        if (stakedBalance[msg.sender] > 0) {
            uint256 reward = calculateReward(msg.sender);
            if (reward > 0) {
                _mint(msg.sender, reward);
                emit RewardsDistributed(msg.sender, reward);
            }
            stakingTimestamp[msg.sender] = block.timestamp; // Reset staking time
        }

        return super.transfer(to, amount);
    }

    /**
     * @dev Override transferFrom to include staking rewards claim
     */
    function transferFrom(address from, address to, uint256 amount) public override returns (bool) {
        // Claim any pending rewards before transfer
        if (stakedBalance[from] > 0) {
            uint256 reward = calculateReward(from);
            if (reward > 0) {
                _mint(from, reward);
                emit RewardsDistributed(from, reward);
            }
            stakingTimestamp[from] = block.timestamp; // Reset staking time
        }

        return super.transferFrom(from, to, amount);
    }
}

