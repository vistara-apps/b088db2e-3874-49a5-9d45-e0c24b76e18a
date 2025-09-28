// Application constants

export const APP_CONFIG = {
  name: 'CineChain',
  tagline: 'Decentralized Video Creation, Distribution, and Monetization with Built-in Insurance',
  version: '1.0.0',
  network: 'Base',
} as const;

export const ROUTES = {
  home: '/',
  create: '/create',
  videos: '/videos',
  insurance: '/insurance',
  monetization: '/monetization',
  network: '/network',
  themePreview: '/theme-preview',
} as const;

export const VIDEO_CATEGORIES = [
  'Technology',
  'Finance',
  'Gaming',
  'Education',
  'Marketing',
  'Music',
  'Entertainment',
  'News',
  'Sports',
  'Lifestyle'
] as const;

export const INSURANCE_TYPES = {
  content: {
    name: 'Content Protection',
    description: 'Covers losses from content strikes, takedowns, and platform issues',
    basePremium: 25
  },
  revenue: {
    name: 'Revenue Protection', 
    description: 'Protects against revenue loss from technical failures or platform changes',
    basePremium: 15
  },
  channel: {
    name: 'Channel Insurance',
    description: 'Comprehensive coverage for your entire channel and brand',
    basePremium: 50
  }
} as const;

export const CLAIM_TYPES = {
  content_strike: 'Content Strike/Removal',
  platform_issue: 'Platform Technical Issue',
  revenue_loss: 'Revenue Loss',
  technical_failure: 'Technical Failure'
} as const;

export const MONETIZATION_DEFAULTS = {
  ads: {
    enabled: false,
    revenueShare: 70,
    adFrequency: 'medium' as const
  },
  subscriptions: {
    enabled: false,
    monthlyPrice: 5,
    benefits: [] as string[]
  },
  tips: {
    enabled: true,
    suggestedAmounts: [1, 5, 10, 25],
    nftRewards: false
  }
} as const;

export const STAKING_CONFIG = {
  minStakeAmount: 100,
  maxStakeAmount: 100000,
  unstakingPeriod: 7, // days
  rewardDistributionFrequency: 24 // hours
} as const;

export const THEME_CONFIG = {
  default: {
    name: 'CineChain Professional',
    description: 'Dark navy with gold accents - Wall Street meets crypto'
  },
  celo: {
    name: 'Celo',
    description: 'Black background with yellow accents'
  },
  solana: {
    name: 'Solana', 
    description: 'Dark purple with magenta accents'
  },
  base: {
    name: 'Base',
    description: 'Dark blue with Base blue accents'
  },
  coinbase: {
    name: 'Coinbase',
    description: 'Dark navy with Coinbase blue accents'
  }
} as const;

export const API_ENDPOINTS = {
  base: {
    name: 'Base Network RPC',
    description: 'Base blockchain interactions',
    docs: 'https://docs.base.org/tools/rpc-endpoints'
  },
  ipfs: {
    name: 'IPFS/Arweave Storage',
    description: 'Decentralized media storage',
    docs: 'https://docs.ipfs.tech/'
  },
  farcaster: {
    name: 'Farcaster API',
    description: 'Social primitives and frame actions',
    docs: 'https://docs.farcaster.xyz/developers/apis'
  },
  chainlink: {
    name: 'Chainlink Oracles',
    description: 'Off-chain data for smart contracts',
    docs: 'https://docs.chain.link/data-feeds/'
  }
} as const;

export const SUPPORTED_FILE_TYPES = {
  video: ['video/mp4', 'video/webm', 'video/ogg'],
  image: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  document: ['application/pdf']
} as const;

export const VIDEO_DURATIONS = {
  short: { min: 15, max: 60, label: 'Short (15-60s)' },
  medium: { min: 60, max: 180, label: 'Medium (1-3min)' },
  long: { min: 180, max: 600, label: 'Long (3-10min)' }
} as const;

export const ANIMATION_DURATIONS = {
  fast: 100,
  base: 200,
  slow: 350
} as const;
