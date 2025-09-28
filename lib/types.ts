// Core entity types based on the data model specification

export interface User {
  userId: string;
  walletAddress: string;
  username: string;
  profilePictureUrl?: string;
  tokenBalance: number;
  stakedAmount: number;
}

export interface Video {
  videoId: string;
  creatorId: string;
  title: string;
  description: string;
  videoUrl: string;
  templateUsed?: string;
  creationTimestamp: string;
  assetIds: string[];
  monetizationSettings: MonetizationSettings;
  views?: number;
  earnings?: number;
  status: 'draft' | 'published' | 'archived';
}

export interface Template {
  templateId: string;
  name: string;
  description: string;
  previewUrl: string;
  thumbnailUrl: string;
  assetPlaceholders: string[];
  category: string;
  duration: number;
  popularity: number;
  isPremium: boolean;
}

export interface InsurancePool {
  poolId: string;
  totalStaked: number;
  availableCapacity: number;
  coverageParameters: CoverageParameters;
}

export interface Claim {
  claimId: string;
  userId: string;
  videoId?: string;
  claimDetails: ClaimDetails;
  status: 'pending' | 'approved' | 'rejected' | 'paid';
  assessmentTimestamp?: string;
  payoutAmount?: number;
}

// Supporting types

export interface MonetizationSettings {
  ads: {
    enabled: boolean;
    revenueShare: number;
    adFrequency: 'low' | 'medium' | 'high';
  };
  subscriptions: {
    enabled: boolean;
    monthlyPrice: number;
    benefits: string[];
  };
  tips: {
    enabled: boolean;
    suggestedAmounts: number[];
    nftRewards: boolean;
  };
}

export interface CoverageParameters {
  maxClaimAmount: number;
  deductible: number;
  coverageTypes: string[];
  premiumRate: number;
}

export interface ClaimDetails {
  type: 'content_strike' | 'platform_issue' | 'revenue_loss' | 'technical_failure';
  description: string;
  evidence: File[];
  estimatedLoss: number;
  incidentDate: string;
}

export interface InsurancePolicy {
  id: string;
  type: 'content' | 'channel' | 'revenue';
  status: 'active' | 'pending' | 'expired';
  coverage: number;
  premium: number;
  expiryDate: string;
  claimsUsed: number;
  maxClaims: number;
}

export interface StakingData {
  totalStaked: number;
  userStaked: number;
  apy: number;
  rewards: number;
  poolCapacity: number;
  userTokenBalance: number;
}

// Theme types
export type Theme = 'default' | 'celo' | 'solana' | 'base' | 'coinbase';

// API response types
export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
  error?: string;
}

// Component prop types
export interface ComponentVariant {
  variant?: string;
}

export interface SelectableItem<T> {
  item: T;
  isSelected?: boolean;
  onSelect?: (item: T) => void;
}
