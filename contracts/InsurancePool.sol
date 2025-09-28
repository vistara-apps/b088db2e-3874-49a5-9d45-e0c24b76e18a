// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "./CineChainToken.sol";

/**
 * @title InsurancePool
 * @dev Decentralized insurance pool for video creators using CineChain tokens
 * @notice Handles insurance policies, claims assessment, and automated payouts
 */
contract InsurancePool is Ownable, ReentrancyGuard, Pausable {
    CineChainToken public cineToken;

    // Insurance policy types
    enum PolicyType { Content, Revenue, Channel }
    enum ClaimStatus { Pending, Approved, Rejected, Paid }

    struct InsurancePolicy {
        uint256 id;
        address creator;
        PolicyType policyType;
        uint256 coverageAmount;
        uint256 premium;
        uint256 expiryTimestamp;
        uint256 claimsUsed;
        uint256 maxClaims;
        bool active;
    }

    struct Claim {
        uint256 id;
        uint256 policyId;
        address claimant;
        string description;
        uint256 estimatedLoss;
        ClaimStatus status;
        uint256 assessmentTimestamp;
        uint256 payoutAmount;
        address[] validators;
        mapping(address => bool) validatorVotes;
        uint256 votesFor;
        uint256 votesAgainst;
    }

    // State variables
    uint256 public nextPolicyId = 1;
    uint256 public nextClaimId = 1;
    uint256 public totalPoolValue;
    uint256 public activeClaimsCount;

    // Policy settings by type
    struct PolicyConfig {
        uint256 basePremium;
        uint256 coverageMultiplier;
        uint256 maxClaims;
        uint256 validityPeriod; // in seconds
    }

    mapping(PolicyType => PolicyConfig) public policyConfigs;
    mapping(uint256 => InsurancePolicy) public policies;
    mapping(uint256 => Claim) public claims;
    mapping(address => uint256[]) public userPolicies;
    mapping(address => uint256[]) public userClaims;

    // Validators for claim assessment
    mapping(address => bool) public validators;
    address[] public validatorList;
    uint256 public minValidatorsForConsensus = 3;
    uint256 public consensusThreshold = 66; // 66% approval needed

    // Events
    event PolicyCreated(uint256 indexed policyId, address indexed creator, PolicyType policyType);
    event ClaimFiled(uint256 indexed claimId, uint256 indexed policyId, address indexed claimant);
    event ClaimAssessed(uint256 indexed claimId, ClaimStatus status, uint256 payoutAmount);
    event PayoutProcessed(uint256 indexed claimId, address indexed recipient, uint256 amount);
    event ValidatorAdded(address indexed validator);
    event ValidatorRemoved(address indexed validator);

    /**
     * @dev Constructor
     * @param _cineToken Address of the CineChain token contract
     * @param initialOwner Address that will own the contract
     */
    constructor(address _cineToken, address initialOwner) Ownable(initialOwner) {
        cineToken = CineChainToken(_cineToken);

        // Initialize policy configurations
        policyConfigs[PolicyType.Content] = PolicyConfig({
            basePremium: 25 * 10**18, // 25 CINE tokens
            coverageMultiplier: 1000, // 1000x premium for coverage
            maxClaims: 5,
            validityPeriod: 365 days
        });

        policyConfigs[PolicyType.Revenue] = PolicyConfig({
            basePremium: 15 * 10**18, // 15 CINE tokens
            coverageMultiplier: 500, // 500x premium for coverage
            maxClaims: 3,
            validityPeriod: 180 days
        });

        policyConfigs[PolicyType.Channel] = PolicyConfig({
            basePremium: 50 * 10**18, // 50 CINE tokens
            coverageMultiplier: 2000, // 2000x premium for coverage
            maxClaims: 10,
            validityPeriod: 730 days // 2 years
        });
    }

    /**
     * @dev Create a new insurance policy
     * @param policyType Type of insurance policy
     * @param coverageAmount Desired coverage amount
     */
    function createPolicy(PolicyType policyType, uint256 coverageAmount) external whenNotPaused nonReentrant {
        PolicyConfig memory config = policyConfigs[policyType];

        // Calculate required premium
        uint256 requiredPremium = (coverageAmount * 10**18) / config.coverageMultiplier;
        require(requiredPremium >= config.basePremium, "Premium too low for coverage");

        // Check user has enough tokens
        require(cineToken.balanceOf(msg.sender) >= requiredPremium, "Insufficient CINE balance");

        // Transfer premium to pool
        require(cineToken.transferFrom(msg.sender, address(this), requiredPremium), "Premium transfer failed");

        // Create policy
        uint256 policyId = nextPolicyId++;
        policies[policyId] = InsurancePolicy({
            id: policyId,
            creator: msg.sender,
            policyType: policyType,
            coverageAmount: coverageAmount,
            premium: requiredPremium,
            expiryTimestamp: block.timestamp + config.validityPeriod,
            claimsUsed: 0,
            maxClaims: config.maxClaims,
            active: true
        });

        userPolicies[msg.sender].push(policyId);
        totalPoolValue += requiredPremium;

        emit PolicyCreated(policyId, msg.sender, policyType);
    }

    /**
     * @dev File an insurance claim
     * @param policyId ID of the policy to claim against
     * @param description Description of the incident
     * @param estimatedLoss Estimated loss amount
     */
    function fileClaim(
        uint256 policyId,
        string calldata description,
        uint256 estimatedLoss
    ) external whenNotPaused nonReentrant {
        InsurancePolicy storage policy = policies[policyId];
        require(policy.creator == msg.sender, "Not policy owner");
        require(policy.active, "Policy not active");
        require(block.timestamp < policy.expiryTimestamp, "Policy expired");
        require(policy.claimsUsed < policy.maxClaims, "Max claims reached");
        require(estimatedLoss <= policy.coverageAmount, "Claim exceeds coverage");

        uint256 claimId = nextClaimId++;
        Claim storage newClaim = claims[claimId];
        newClaim.id = claimId;
        newClaim.policyId = policyId;
        newClaim.claimant = msg.sender;
        newClaim.description = description;
        newClaim.estimatedLoss = estimatedLoss;
        newClaim.status = ClaimStatus.Pending;
        newClaim.assessmentTimestamp = block.timestamp;

        userClaims[msg.sender].push(claimId);
        activeClaimsCount++;

        // Initialize validator assessment
        _initiateClaimAssessment(claimId);

        emit ClaimFiled(claimId, policyId, msg.sender);
    }

    /**
     * @dev Assess a claim (validator function)
     * @param claimId ID of the claim to assess
     * @param approve Whether to approve the claim
     * @param payoutAmount Approved payout amount (if approving)
     */
    function assessClaim(
        uint256 claimId,
        bool approve,
        uint256 payoutAmount
    ) external {
        require(validators[msg.sender], "Not a validator");
        Claim storage claim = claims[claimId];
        require(claim.status == ClaimStatus.Pending, "Claim not pending");
        require(!claim.validatorVotes[msg.sender], "Already voted");

        claim.validatorVotes[msg.sender] = true;
        claim.validators.push(msg.sender);

        if (approve) {
            claim.votesFor++;
            if (payoutAmount > 0) {
                claim.payoutAmount = payoutAmount;
            }
        } else {
            claim.votesAgainst++;
        }

        // Check if consensus reached
        uint256 totalVotes = claim.votesFor + claim.votesAgainst;
        uint256 approvalPercentage = (claim.votesFor * 100) / totalVotes;

        if (totalVotes >= minValidatorsForConsensus) {
            if (approvalPercentage >= consensusThreshold) {
                _approveClaim(claimId);
            } else {
                _rejectClaim(claimId);
            }
        }
    }

    /**
     * @dev Process approved claim payout
     * @param claimId ID of the approved claim
     */
    function processPayout(uint256 claimId) external nonReentrant {
        Claim storage claim = claims[claimId];
        require(claim.status == ClaimStatus.Approved, "Claim not approved");
        require(totalPoolValue >= claim.payoutAmount, "Insufficient pool funds");

        claim.status = ClaimStatus.Paid;
        totalPoolValue -= claim.payoutAmount;
        activeClaimsCount--;

        // Transfer payout
        require(cineToken.transfer(claim.claimant, claim.payoutAmount), "Payout transfer failed");

        // Update policy claims used
        InsurancePolicy storage policy = policies[claim.policyId];
        policy.claimsUsed++;

        emit PayoutProcessed(claimId, claim.claimant, claim.payoutAmount);
    }

    /**
     * @dev Add a validator
     * @param validator Address to add as validator
     */
    function addValidator(address validator) external onlyOwner {
        require(!validators[validator], "Already a validator");
        validators[validator] = true;
        validatorList.push(validator);
        emit ValidatorAdded(validator);
    }

    /**
     * @dev Remove a validator
     * @param validator Address to remove
     */
    function removeValidator(address validator) external onlyOwner {
        require(validators[validator], "Not a validator");
        validators[validator] = false;

        // Remove from list
        for (uint256 i = 0; i < validatorList.length; i++) {
            if (validatorList[i] == validator) {
                validatorList[i] = validatorList[validatorList.length - 1];
                validatorList.pop();
                break;
            }
        }

        emit ValidatorRemoved(validator);
    }

    /**
     * @dev Get user's policies
     * @param user Address of the user
     * @return Array of policy IDs
     */
    function getUserPolicies(address user) external view returns (uint256[] memory) {
        return userPolicies[user];
    }

    /**
     * @dev Get user's claims
     * @param user Address of the user
     * @return Array of claim IDs
     */
    function getUserClaims(address user) external view returns (uint256[] memory) {
        return userClaims[user];
    }

    /**
     * @dev Get pool statistics
     * @return totalValue Total pool value, activeClaims Number of active claims
     */
    function getPoolStats() external view returns (uint256 totalValue, uint256 activeClaims) {
        return (totalPoolValue, activeClaimsCount);
    }

    // Internal functions

    function _initiateClaimAssessment(uint256 claimId) internal {
        // Select random validators for assessment
        uint256 validatorCount = validatorList.length;
        require(validatorCount >= minValidatorsForConsensus, "Not enough validators");

        // For simplicity, assign first N validators
        // In production, implement proper random selection
        Claim storage claim = claims[claimId];
        for (uint256 i = 0; i < minValidatorsForConsensus && i < validatorCount; i++) {
            claim.validators.push(validatorList[i]);
        }
    }

    function _approveClaim(uint256 claimId) internal {
        Claim storage claim = claims[claimId];
        claim.status = ClaimStatus.Approved;

        // Set payout amount if not set
        if (claim.payoutAmount == 0) {
            claim.payoutAmount = claim.estimatedLoss;
        }

        emit ClaimAssessed(claimId, ClaimStatus.Approved, claim.payoutAmount);
    }

    function _rejectClaim(uint256 claimId) internal {
        claims[claimId].status = ClaimStatus.Rejected;
        activeClaimsCount--;

        emit ClaimAssessed(claimId, ClaimStatus.Rejected, 0);
    }

    /**
     * @dev Emergency pause function
     */
    function pause() external onlyOwner {
        _pause();
    }

    /**
     * @dev Unpause function
     */
    function unpause() external onlyOwner {
        _unpause();
    }
}

