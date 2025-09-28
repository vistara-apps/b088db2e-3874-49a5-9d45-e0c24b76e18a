// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "./CineChainToken.sol";

/**
 * @title RightsManagement
 * @dev Smart contract for managing content rights and royalty distribution
 * @notice Handles content licensing, usage tracking, and automated royalty payments
 */
contract RightsManagement is Ownable, ReentrancyGuard, Pausable {
    CineChainToken public cineToken;

    // Content rights structure
    struct ContentRights {
        uint256 contentId;
        address originalCreator;
        string contentHash; // IPFS hash or similar
        uint256 royaltyPercentage; // in basis points
        bool isLicensed;
        uint256 licenseFee;
        address[] collaborators;
        mapping(address => uint256) collaboratorShares; // in basis points
        uint256 totalViews;
        uint256 totalRevenue;
    }

    struct License {
        uint256 id;
        uint256 contentId;
        address licensee;
        address licensor;
        uint256 fee;
        uint256 expiryTimestamp;
        bool active;
        string usageRights;
    }

    struct RoyaltyPayment {
        uint256 id;
        uint256 contentId;
        address payer;
        uint256 amount;
        uint256 timestamp;
        string usageType;
    }

    // State variables
    uint256 public nextLicenseId = 1;
    uint256 public nextRoyaltyId = 1;

    mapping(uint256 => ContentRights) public contentRights;
    mapping(uint256 => License) public licenses;
    mapping(address => uint256[]) public creatorContent;
    mapping(address => uint256[]) public licenseeLicenses;

    RoyaltyPayment[] public royaltyPayments;

    // Royalty distribution settings
    uint256 public platformRoyaltyFee = 200; // 2% platform fee in basis points

    // Events
    event ContentRegistered(uint256 indexed contentId, address indexed creator, string contentHash);
    event LicensePurchased(uint256 indexed licenseId, uint256 indexed contentId, address indexed licensee);
    event RoyaltyPaid(uint256 indexed royaltyId, uint256 indexed contentId, address indexed payer, uint256 amount);
    event CollaboratorAdded(uint256 indexed contentId, address indexed collaborator, uint256 share);

    /**
     * @dev Constructor
     * @param _cineToken Address of the CineChain token contract
     * @param initialOwner Address that will own the contract
     */
    constructor(address _cineToken, address initialOwner) Ownable(initialOwner) {
        cineToken = CineChainToken(_cineToken);
    }

    /**
     * @dev Register content rights
     * @param contentId Unique identifier for the content
     * @param contentHash IPFS hash or content identifier
     * @param royaltyPercentage Royalty percentage in basis points
     * @param collaborators Array of collaborator addresses
     * @param collaboratorShares Array of collaborator shares in basis points
     */
    function registerContent(
        uint256 contentId,
        string calldata contentHash,
        uint256 royaltyPercentage,
        address[] calldata collaborators,
        uint256[] calldata collaboratorShares
    ) external whenNotPaused {
        require(royaltyPercentage <= 5000, "Royalty percentage too high"); // Max 50%
        require(collaborators.length == collaboratorShares.length, "Collaborator data mismatch");

        // Check total shares don't exceed 100%
        uint256 totalShares = royaltyPercentage;
        for (uint256 i = 0; i < collaboratorShares.length; i++) {
            totalShares += collaboratorShares[i];
        }
        require(totalShares <= 10000, "Total shares exceed 100%");

        ContentRights storage rights = contentRights[contentId];
        rights.contentId = contentId;
        rights.originalCreator = msg.sender;
        rights.contentHash = contentHash;
        rights.royaltyPercentage = royaltyPercentage;
        rights.isLicensed = false;
        rights.licenseFee = 0;
        rights.collaborators = collaborators;
        rights.totalViews = 0;
        rights.totalRevenue = 0;

        // Set collaborator shares
        for (uint256 i = 0; i < collaborators.length; i++) {
            rights.collaboratorShares[collaborators[i]] = collaboratorShares[i];
        }

        creatorContent[msg.sender].push(contentId);

        emit ContentRegistered(contentId, msg.sender, contentHash);
    }

    /**
     * @dev Set content as licensed for commercial use
     * @param contentId ID of the content
     * @param licenseFee Fee for licensing the content
     */
    function setLicensed(uint256 contentId, uint256 licenseFee) external {
        ContentRights storage rights = contentRights[contentId];
        require(rights.originalCreator == msg.sender, "Not content owner");
        require(!rights.isLicensed, "Already licensed");

        rights.isLicensed = true;
        rights.licenseFee = licenseFee;
    }

    /**
     * @dev Purchase a license for content
     * @param contentId ID of the content to license
     * @param usageRights Description of usage rights
     * @param duration License duration in seconds
     */
    function purchaseLicense(
        uint256 contentId,
        string calldata usageRights,
        uint256 duration
    ) external whenNotPaused nonReentrant {
        ContentRights storage rights = contentRights[contentId];
        require(rights.isLicensed, "Content not available for licensing");
        require(rights.licenseFee > 0, "Invalid license fee");

        uint256 totalFee = rights.licenseFee;

        // Check balance and transfer fee
        require(cineToken.balanceOf(msg.sender) >= totalFee, "Insufficient balance");
        require(cineToken.transferFrom(msg.sender, address(this), totalFee), "License fee transfer failed");

        // Create license
        uint256 licenseId = nextLicenseId++;
        licenses[licenseId] = License({
            id: licenseId,
            contentId: contentId,
            licensee: msg.sender,
            licensor: rights.originalCreator,
            fee: totalFee,
            expiryTimestamp: block.timestamp + duration,
            active: true,
            usageRights: usageRights
        });

        licenseeLicenses[msg.sender].push(licenseId);

        // Distribute license fee
        _distributeLicenseFee(contentId, totalFee);

        emit LicensePurchased(licenseId, contentId, msg.sender);
    }

    /**
     * @dev Pay royalties for content usage
     * @param contentId ID of the content being used
     * @param usageAmount Amount to pay for usage
     * @param usageType Description of the usage type
     */
    function payRoyalty(
        uint256 contentId,
        uint256 usageAmount,
        string calldata usageType
    ) external whenNotPaused nonReentrant {
        require(usageAmount > 0, "Usage amount must be > 0");

        ContentRights storage rights = contentRights[contentId];
        require(rights.contentId != 0, "Content not registered");

        // Calculate royalty amount
        uint256 royaltyAmount = (usageAmount * rights.royaltyPercentage) / 10000;

        // Check balance and transfer
        require(cineToken.balanceOf(msg.sender) >= royaltyAmount, "Insufficient balance");
        require(cineToken.transferFrom(msg.sender, address(this), royaltyAmount), "Royalty transfer failed");

        // Record payment
        uint256 royaltyId = nextRoyaltyId++;
        royaltyPayments.push(RoyaltyPayment({
            id: royaltyId,
            contentId: contentId,
            payer: msg.sender,
            amount: royaltyAmount,
            timestamp: block.timestamp,
            usageType: usageType
        }));

        // Update content stats
        rights.totalRevenue += royaltyAmount;
        rights.totalViews += 1; // Simplified view tracking

        // Distribute royalties
        _distributeRoyalties(contentId, royaltyAmount);

        emit RoyaltyPaid(royaltyId, contentId, msg.sender, royaltyAmount);
    }

    /**
     * @dev Add a collaborator to existing content
     * @param contentId ID of the content
     * @param collaborator Address of the collaborator
     * @param sharePercentage Share percentage in basis points
     */
    function addCollaborator(
        uint256 contentId,
        address collaborator,
        uint256 sharePercentage
    ) external {
        ContentRights storage rights = contentRights[contentId];
        require(rights.originalCreator == msg.sender, "Not content owner");
        require(sharePercentage > 0 && sharePercentage <= 10000, "Invalid share percentage");

        // Check total shares don't exceed 100%
        uint256 totalShares = rights.royaltyPercentage;
        for (uint256 i = 0; i < rights.collaborators.length; i++) {
            totalShares += rights.collaboratorShares[rights.collaborators[i]];
        }
        totalShares += sharePercentage;
        require(totalShares <= 10000, "Total shares would exceed 100%");

        rights.collaborators.push(collaborator);
        rights.collaboratorShares[collaborator] = sharePercentage;

        emit CollaboratorAdded(contentId, collaborator, sharePercentage);
    }

    /**
     * @dev Check if address has active license for content
     * @param contentId ID of the content
     * @param user Address to check
     * @return Whether user has active license
     */
    function hasActiveLicense(uint256 contentId, address user) external view returns (bool) {
        uint256[] memory userLicenses = licenseeLicenses[user];
        for (uint256 i = 0; i < userLicenses.length; i++) {
            License memory license = licenses[userLicenses[i]];
            if (license.contentId == contentId &&
                license.active &&
                block.timestamp < license.expiryTimestamp) {
                return true;
            }
        }
        return false;
    }

    /**
     * @dev Get content rights information
     * @param contentId ID of the content
     * @return ContentRights struct (without mapping)
     */
    function getContentRights(uint256 contentId) external view returns (
        address originalCreator,
        string memory contentHash,
        uint256 royaltyPercentage,
        bool isLicensed,
        uint256 licenseFee,
        address[] memory collaborators,
        uint256 totalViews,
        uint256 totalRevenue
    ) {
        ContentRights storage rights = contentRights[contentId];
        return (
            rights.originalCreator,
            rights.contentHash,
            rights.royaltyPercentage,
            rights.isLicensed,
            rights.licenseFee,
            rights.collaborators,
            rights.totalViews,
            rights.totalRevenue
        );
    }

    /**
     * @dev Get creator's content
     * @param creator Address of the creator
     * @return Array of content IDs
     */
    function getCreatorContent(address creator) external view returns (uint256[] memory) {
        return creatorContent[creator];
    }

    /**
     * @dev Get licensee's licenses
     * @param licensee Address of the licensee
     * @return Array of license IDs
     */
    function getLicenseeLicenses(address licensee) external view returns (uint256[] memory) {
        return licenseeLicenses[licensee];
    }

    /**
     * @dev Get royalty payments for content
     * @param contentId ID of the content
     * @return Array of royalty payment IDs
     */
    function getContentRoyalties(uint256 contentId) external view returns (uint256[] memory) {
        uint256[] memory royaltyIds = new uint256[](royaltyPayments.length);
        uint256 count = 0;

        for (uint256 i = 0; i < royaltyPayments.length; i++) {
            if (royaltyPayments[i].contentId == contentId) {
                royaltyIds[count] = royaltyPayments[i].id;
                count++;
            }
        }

        // Resize array to actual count
        uint256[] memory result = new uint256[](count);
        for (uint256 i = 0; i < count; i++) {
            result[i] = royaltyIds[i];
        }

        return result;
    }

    /**
     * @dev Update platform royalty fee (only owner)
     * @param newFee New platform fee in basis points
     */
    function updatePlatformRoyaltyFee(uint256 newFee) external onlyOwner {
        require(newFee <= 1000, "Platform fee too high"); // Max 10%
        platformRoyaltyFee = newFee;
    }

    // Internal functions

    function _distributeLicenseFee(uint256 contentId, uint256 totalFee) internal {
        ContentRights storage rights = contentRights[contentId];

        // Calculate shares
        uint256 creatorShare = (totalFee * rights.royaltyPercentage) / 10000;
        uint256 platformFee = (totalFee * platformRoyaltyFee) / 10000;
        uint256 remainingAmount = totalFee - creatorShare - platformFee;

        // Distribute to creator
        if (creatorShare > 0) {
            require(cineToken.transfer(rights.originalCreator, creatorShare), "Creator fee transfer failed");
        }

        // Distribute to collaborators
        uint256 totalCollaboratorShares = 0;
        for (uint256 i = 0; i < rights.collaborators.length; i++) {
            totalCollaboratorShares += rights.collaboratorShares[rights.collaborators[i]];
        }

        if (totalCollaboratorShares > 0 && remainingAmount > 0) {
            for (uint256 i = 0; i < rights.collaborators.length; i++) {
                address collaborator = rights.collaborators[i];
                uint256 collaboratorShare = (remainingAmount * rights.collaboratorShares[collaborator]) / totalCollaboratorShares;
                if (collaboratorShare > 0) {
                    require(cineToken.transfer(collaborator, collaboratorShare), "Collaborator fee transfer failed");
                }
            }
        }

        // Platform fee to owner
        if (platformFee > 0) {
            require(cineToken.transfer(owner(), platformFee), "Platform fee transfer failed");
        }
    }

    function _distributeRoyalties(uint256 contentId, uint256 royaltyAmount) internal {
        ContentRights storage rights = contentRights[contentId];

        // Calculate shares
        uint256 creatorShare = (royaltyAmount * rights.royaltyPercentage) / 10000;
        uint256 platformFee = (royaltyAmount * platformRoyaltyFee) / 10000;
        uint256 remainingAmount = royaltyAmount - creatorShare - platformFee;

        // Distribute to creator
        if (creatorShare > 0) {
            require(cineToken.transfer(rights.originalCreator, creatorShare), "Creator royalty transfer failed");
        }

        // Distribute to collaborators
        uint256 totalCollaboratorShares = 0;
        for (uint256 i = 0; i < rights.collaborators.length; i++) {
            totalCollaboratorShares += rights.collaboratorShares[rights.collaborators[i]];
        }

        if (totalCollaboratorShares > 0 && remainingAmount > 0) {
            for (uint256 i = 0; i < rights.collaborators.length; i++) {
                address collaborator = rights.collaborators[i];
                uint256 collaboratorShare = (remainingAmount * rights.collaboratorShares[collaborator]) / totalCollaboratorShares;
                if (collaboratorShare > 0) {
                    require(cineToken.transfer(collaborator, collaboratorShare), "Collaborator royalty transfer failed");
                }
            }
        }

        // Platform fee to owner
        if (platformFee > 0) {
            require(cineToken.transfer(owner(), platformFee), "Platform royalty fee transfer failed");
        }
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

