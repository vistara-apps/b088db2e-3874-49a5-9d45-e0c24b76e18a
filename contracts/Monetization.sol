// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "./CineChainToken.sol";

/**
 * @title Monetization
 * @dev Smart contract for video monetization features: ads, subscriptions, and tips
 * @notice Handles revenue distribution, NFT tips, and subscription management
 */
contract Monetization is Ownable, ReentrancyGuard, Pausable {
    CineChainToken public cineToken;

    // Monetization types
    enum MonetizationType { Ads, Subscription, Tips }

    struct VideoMonetization {
        uint256 videoId;
        address creator;
        bool adsEnabled;
        uint256 adRevenueShare; // in basis points (e.g., 7000 = 70%)
        bool subscriptionsEnabled;
        uint256 subscriptionPrice; // in CINE tokens
        string[] subscriptionBenefits;
        bool tipsEnabled;
        uint256[] tipAmounts; // suggested tip amounts in CINE
        bool nftTipsEnabled;
    }

    struct Subscription {
        address subscriber;
        address creator;
        uint256 startTime;
        uint256 endTime;
        uint256 price;
        bool active;
    }

    struct Tip {
        uint256 id;
        address tipper;
        address creator;
        uint256 amount;
        string message;
        uint256 timestamp;
        bool isNFT;
        uint256 tokenId; // if NFT tip
    }

    // State variables
    uint256 public nextTipId = 1;
    uint256 public platformFee = 500; // 5% platform fee in basis points

    mapping(uint256 => VideoMonetization) public videoMonetizations;
    mapping(address => mapping(address => Subscription)) public subscriptions;
    mapping(uint256 => Tip) public tips;
    mapping(address => uint256[]) public creatorTips;
    mapping(address => uint256[]) public tipperTips;

    // Revenue tracking
    mapping(address => uint256) public creatorRevenue;
    mapping(uint256 => uint256) public videoRevenue;

    // NFT tipping (simplified - in production would use ERC721)
    mapping(uint256 => address) public tipNFTs;
    uint256 public nextTokenId = 1;

    // Events
    event VideoMonetizationSet(uint256 indexed videoId, address indexed creator, MonetizationType monetizationType);
    event SubscriptionPurchased(address indexed subscriber, address indexed creator, uint256 price, uint256 duration);
    event TipSent(uint256 indexed tipId, address indexed tipper, address indexed creator, uint256 amount, bool isNFT);
    event RevenueDistributed(uint256 indexed videoId, address indexed creator, uint256 amount);
    event PlatformFeeCollected(address indexed creator, uint256 amount);

    /**
     * @dev Constructor
     * @param _cineToken Address of the CineChain token contract
     * @param initialOwner Address that will own the contract
     */
    constructor(address _cineToken, address initialOwner) Ownable(initialOwner) {
        cineToken = CineChainToken(_cineToken);
    }

    /**
     * @dev Set up monetization for a video
     * @param videoId Unique identifier for the video
     * @param adsEnabled Whether ads are enabled
     * @param adRevenueShare Revenue share for ads (basis points)
     * @param subscriptionsEnabled Whether subscriptions are enabled
     * @param subscriptionPrice Price for subscription in CINE tokens
     * @param subscriptionBenefits Benefits included in subscription
     * @param tipsEnabled Whether tips are enabled
     * @param tipAmounts Suggested tip amounts
     * @param nftTipsEnabled Whether NFT tips are enabled
     */
    function setupVideoMonetization(
        uint256 videoId,
        bool adsEnabled,
        uint256 adRevenueShare,
        bool subscriptionsEnabled,
        uint256 subscriptionPrice,
        string[] calldata subscriptionBenefits,
        bool tipsEnabled,
        uint256[] calldata tipAmounts,
        bool nftTipsEnabled
    ) external whenNotPaused {
        require(adRevenueShare <= 10000, "Revenue share too high"); // Max 100%

        videoMonetizations[videoId] = VideoMonetization({
            videoId: videoId,
            creator: msg.sender,
            adsEnabled: adsEnabled,
            adRevenueShare: adRevenueShare,
            subscriptionsEnabled: subscriptionsEnabled,
            subscriptionPrice: subscriptionPrice,
            subscriptionBenefits: subscriptionBenefits,
            tipsEnabled: tipsEnabled,
            tipAmounts: tipAmounts,
            nftTipsEnabled: nftTipsEnabled
        });

        emit VideoMonetizationSet(videoId, msg.sender, MonetizationType.Ads);
        if (subscriptionsEnabled) {
            emit VideoMonetizationSet(videoId, msg.sender, MonetizationType.Subscription);
        }
        if (tipsEnabled) {
            emit VideoMonetizationSet(videoId, msg.sender, MonetizationType.Tips);
        }
    }

    /**
     * @dev Purchase a subscription to a creator
     * @param creator Address of the creator to subscribe to
     * @param duration Duration of subscription in seconds
     */
    function purchaseSubscription(address creator, uint256 duration) external whenNotPaused nonReentrant {
        require(duration > 0, "Invalid duration");

        // Find active video monetization for this creator
        // In production, this would be more sophisticated
        uint256 subscriptionPrice = 10 * 10**18; // Default 10 CINE, should be dynamic

        uint256 totalCost = (subscriptionPrice * duration) / 30 days; // Pro-rate

        require(cineToken.balanceOf(msg.sender) >= totalCost, "Insufficient balance");
        require(cineToken.transferFrom(msg.sender, address(this), totalCost), "Payment failed");

        // Calculate platform fee
        uint256 fee = (totalCost * platformFee) / 10000;
        uint256 creatorShare = totalCost - fee;

        // Update subscription
        subscriptions[msg.sender][creator] = Subscription({
            subscriber: msg.sender,
            creator: creator,
            startTime: block.timestamp,
            endTime: block.timestamp + duration,
            price: totalCost,
            active: true
        });

        // Distribute revenue
        creatorRevenue[creator] += creatorShare;
        require(cineToken.transfer(creator, creatorShare), "Revenue transfer failed");

        emit SubscriptionPurchased(msg.sender, creator, totalCost, duration);
        emit PlatformFeeCollected(creator, fee);
    }

    /**
     * @dev Send a tip to a creator
     * @param creator Address of the creator to tip
     * @param amount Amount to tip in CINE tokens
     * @param message Optional message with the tip
     * @param asNFT Whether to send as NFT tip
     */
    function sendTip(
        address creator,
        uint256 amount,
        string calldata message,
        bool asNFT
    ) external whenNotPaused nonReentrant {
        require(amount > 0, "Tip amount must be > 0");
        require(cineToken.balanceOf(msg.sender) >= amount, "Insufficient balance");

        uint256 tipId = nextTipId++;

        if (asNFT) {
            // Mint NFT tip (simplified)
            uint256 tokenId = nextTokenId++;
            tipNFTs[tokenId] = msg.sender;

            tips[tipId] = Tip({
                id: tipId,
                tipper: msg.sender,
                creator: creator,
                amount: amount,
                message: message,
                timestamp: block.timestamp,
                isNFT: true,
                tokenId: tokenId
            });
        } else {
            tips[tipId] = Tip({
                id: tipId,
                tipper: msg.sender,
                creator: creator,
                amount: amount,
                message: message,
                timestamp: block.timestamp,
                isNFT: false,
                tokenId: 0
            });
        }

        // Transfer tip amount
        require(cineToken.transferFrom(msg.sender, address(this), amount), "Tip transfer failed");

        // Calculate platform fee
        uint256 fee = (amount * platformFee) / 10000;
        uint256 creatorShare = amount - fee;

        // Distribute to creator
        creatorRevenue[creator] += creatorShare;
        require(cineToken.transfer(creator, creatorShare), "Tip distribution failed");

        creatorTips[creator].push(tipId);
        tipperTips[msg.sender].push(tipId);

        emit TipSent(tipId, msg.sender, creator, amount, asNFT);
        emit PlatformFeeCollected(creator, fee);
    }

    /**
     * @dev Distribute ad revenue for a video
     * @param videoId ID of the video
     * @param adRevenue Total ad revenue generated
     */
    function distributeAdRevenue(uint256 videoId, uint256 adRevenue) external onlyOwner whenNotPaused {
        VideoMonetization storage monetization = videoMonetizations[videoId];
        require(monetization.adsEnabled, "Ads not enabled for this video");

        uint256 creatorShare = (adRevenue * monetization.adRevenueShare) / 10000;
        uint256 platformShare = adRevenue - creatorShare;

        videoRevenue[videoId] += creatorShare;
        creatorRevenue[monetization.creator] += creatorShare;

        // Transfer platform share to owner
        if (platformShare > 0) {
            require(cineToken.transfer(owner(), platformShare), "Platform fee transfer failed");
        }

        emit RevenueDistributed(videoId, monetization.creator, creatorShare);
    }

    /**
     * @dev Check if user has active subscription to creator
     * @param user Address of the user
     * @param creator Address of the creator
     * @return Whether user has active subscription
     */
    function hasActiveSubscription(address user, address creator) external view returns (bool) {
        Subscription memory sub = subscriptions[user][creator];
        return sub.active && block.timestamp < sub.endTime;
    }

    /**
     * @dev Get creator's tips
     * @param creator Address of the creator
     * @return Array of tip IDs
     */
    function getCreatorTips(address creator) external view returns (uint256[] memory) {
        return creatorTips[creator];
    }

    /**
     * @dev Get tipper's tips
     * @param tipper Address of the tipper
     * @return Array of tip IDs
     */
    function getTipperTips(address tipper) external view returns (uint256[] memory) {
        return tipperTips[tipper];
    }

    /**
     * @dev Get video monetization settings
     * @param videoId ID of the video
     * @return VideoMonetization struct
     */
    function getVideoMonetization(uint256 videoId) external view returns (VideoMonetization memory) {
        return videoMonetizations[videoId];
    }

    /**
     * @dev Update platform fee (only owner)
     * @param newFee New platform fee in basis points
     */
    function updatePlatformFee(uint256 newFee) external onlyOwner {
        require(newFee <= 1000, "Platform fee too high"); // Max 10%
        platformFee = newFee;
    }

    /**
     * @dev Withdraw platform fees (only owner)
     */
    function withdrawPlatformFees() external onlyOwner nonReentrant {
        uint256 balance = cineToken.balanceOf(address(this));
        require(balance > 0, "No fees to withdraw");
        require(cineToken.transfer(owner(), balance), "Withdrawal failed");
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

