'use client';

import { useState } from 'react';
import { AppShell } from '../components/AppShell';
import { InsuranceStatus } from '../components/InsuranceStatus';
import { StakingWidget } from '../components/StakingWidget';
import { ClaimForm } from '../components/ClaimForm';
import { 
  Shield, 
  Plus, 
  TrendingUp, 
  Users, 
  AlertTriangle,
  CheckCircle,
  DollarSign,
  FileText,
  Info
} from 'lucide-react';

// Mock data
const userPolicies = [
  {
    id: 'POL-001',
    type: 'content' as const,
    status: 'active' as const,
    coverage: 10000,
    premium: 50,
    expiryDate: '2024-12-31',
    claimsUsed: 1,
    maxClaims: 5
  },
  {
    id: 'POL-002',
    type: 'revenue' as const,
    status: 'active' as const,
    coverage: 5000,
    premium: 25,
    expiryDate: '2024-11-15',
    claimsUsed: 0,
    maxClaims: 3
  },
  {
    id: 'POL-003',
    type: 'channel' as const,
    status: 'expired' as const,
    coverage: 15000,
    premium: 75,
    expiryDate: '2024-01-15',
    claimsUsed: 2,
    maxClaims: 5
  }
];

const stakingData = {
  totalStaked: 1250000,
  userStaked: 5000,
  apy: 12.5,
  rewards: 125.50,
  poolCapacity: 2000000,
  userTokenBalance: 1500
};

const poolStats = {
  totalValue: 1250000,
  activeClaims: 12,
  paidClaims: 156,
  totalPayout: 890000,
  utilizationRate: 62.5
};

export default function InsurancePage() {
  const [activeTab, setActiveTab] = useState<'overview' | 'policies' | 'claims' | 'staking'>('overview');
  const [showNewPolicyForm, setShowNewPolicyForm] = useState(false);
  const [showClaimForm, setShowClaimForm] = useState(false);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const activePolicies = userPolicies.filter(policy => policy.status === 'active');
  const totalCoverage = activePolicies.reduce((sum, policy) => sum + policy.coverage, 0);
  const totalPremiums = activePolicies.reduce((sum, policy) => sum + policy.premium, 0);

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-fg mb-2">Insurance & Protection</h1>
            <p className="text-text-secondary">
              Protect your content and revenue with decentralized insurance
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setShowClaimForm(true)}
              className="btn-secondary inline-flex items-center"
            >
              <FileText className="w-5 h-5 mr-2" />
              File Claim
            </button>
            <button
              onClick={() => setShowNewPolicyForm(true)}
              className="btn-primary inline-flex items-center"
            >
              <Plus className="w-5 h-5 mr-2" />
              New Policy
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="glass-card p-1 mb-8">
          <div className="flex space-x-1">
            {[
              { id: 'overview', label: 'Overview', icon: Shield },
              { id: 'policies', label: 'My Policies', icon: FileText },
              { id: 'claims', label: 'Claims', icon: AlertTriangle },
              { id: 'staking', label: 'Staking', icon: TrendingUp }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center space-x-2 px-4 py-3 rounded-lg transition-all duration-200 ${
                    activeTab === tab.id
                      ? 'bg-accent text-bg font-semibold'
                      : 'text-text-secondary hover:text-fg hover:bg-surface/50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* User Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="metric-card">
                <div className="flex items-center space-x-2 mb-2">
                  <Shield className="w-5 h-5 text-accent" />
                  <span className="text-text-secondary text-sm">Active Policies</span>
                </div>
                <div className="text-2xl font-bold text-fg">{activePolicies.length}</div>
              </div>

              <div className="metric-card">
                <div className="flex items-center space-x-2 mb-2">
                  <DollarSign className="w-5 h-5 text-accent" />
                  <span className="text-text-secondary text-sm">Total Coverage</span>
                </div>
                <div className="text-2xl font-bold text-accent">{formatCurrency(totalCoverage)}</div>
              </div>

              <div className="metric-card">
                <div className="flex items-center space-x-2 mb-2">
                  <TrendingUp className="w-5 h-5 text-accent" />
                  <span className="text-text-secondary text-sm">Monthly Premiums</span>
                </div>
                <div className="text-2xl font-bold text-fg">{formatCurrency(totalPremiums)}</div>
              </div>

              <div className="metric-card">
                <div className="flex items-center space-x-2 mb-2">
                  <Users className="w-5 h-5 text-accent" />
                  <span className="text-text-secondary text-sm">Staked Tokens</span>
                </div>
                <div className="text-2xl font-bold text-fg">{stakingData.userStaked.toLocaleString()}</div>
              </div>
            </div>

            {/* Pool Overview */}
            <div className="glass-card p-6">
              <h3 className="text-xl font-semibold text-fg mb-6">Insurance Pool Overview</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-accent mb-1">
                    {formatCurrency(poolStats.totalValue)}
                  </div>
                  <div className="text-text-secondary text-sm">Total Pool Value</div>
                </div>

                <div className="text-center">
                  <div className="text-2xl font-bold text-warning mb-1">
                    {poolStats.activeClaims}
                  </div>
                  <div className="text-text-secondary text-sm">Active Claims</div>
                </div>

                <div className="text-center">
                  <div className="text-2xl font-bold text-success mb-1">
                    {poolStats.paidClaims}
                  </div>
                  <div className="text-text-secondary text-sm">Claims Paid</div>
                </div>

                <div className="text-center">
                  <div className="text-2xl font-bold text-fg mb-1">
                    {formatCurrency(poolStats.totalPayout)}
                  </div>
                  <div className="text-text-secondary text-sm">Total Payouts</div>
                </div>

                <div className="text-center">
                  <div className="text-2xl font-bold text-fg mb-1">
                    {poolStats.utilizationRate}%
                  </div>
                  <div className="text-text-secondary text-sm">Utilization Rate</div>
                </div>
              </div>

              <div className="mt-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-text-secondary text-sm">Pool Utilization</span>
                  <span className="text-fg font-medium">{poolStats.utilizationRate}%</span>
                </div>
                <div className="w-full bg-surface rounded-full h-3">
                  <div 
                    className="bg-accent h-3 rounded-full transition-all duration-300"
                    style={{ width: `${poolStats.utilizationRate}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Recent Policies */}
            <div>
              <h3 className="text-xl font-semibold text-fg mb-6">Your Insurance Policies</h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {userPolicies.slice(0, 2).map((policy) => (
                  <InsuranceStatus key={policy.id} policy={policy} />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Policies Tab */}
        {activeTab === 'policies' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-fg">Your Insurance Policies</h3>
              <button
                onClick={() => setShowNewPolicyForm(true)}
                className="btn-primary inline-flex items-center"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Policy
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {userPolicies.map((policy) => (
                <InsuranceStatus key={policy.id} policy={policy} />
              ))}
            </div>

            {/* Available Coverage Types */}
            <div className="glass-card p-6">
              <h4 className="text-lg font-semibold text-fg mb-4">Available Coverage Types</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 border border-border rounded-lg">
                  <h5 className="font-semibold text-fg mb-2">Content Protection</h5>
                  <p className="text-text-secondary text-sm mb-3">
                    Covers losses from content strikes, takedowns, and platform issues
                  </p>
                  <div className="text-accent font-semibold">From $25/month</div>
                </div>

                <div className="p-4 border border-border rounded-lg">
                  <h5 className="font-semibold text-fg mb-2">Revenue Protection</h5>
                  <p className="text-text-secondary text-sm mb-3">
                    Protects against revenue loss from technical failures or platform changes
                  </p>
                  <div className="text-accent font-semibold">From $15/month</div>
                </div>

                <div className="p-4 border border-border rounded-lg">
                  <h5 className="font-semibold text-fg mb-2">Channel Insurance</h5>
                  <p className="text-text-secondary text-sm mb-3">
                    Comprehensive coverage for your entire channel and brand
                  </p>
                  <div className="text-accent font-semibold">From $50/month</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Claims Tab */}
        {activeTab === 'claims' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-fg">Insurance Claims</h3>
              <button
                onClick={() => setShowClaimForm(true)}
                className="btn-primary inline-flex items-center"
              >
                <Plus className="w-4 h-4 mr-2" />
                File New Claim
              </button>
            </div>

            {/* Claims History */}
            <div className="glass-card p-6">
              <h4 className="text-lg font-semibold text-fg mb-4">Recent Claims</h4>
              <div className="space-y-4">
                {[
                  {
                    id: 'CLM-001',
                    type: 'Content Strike',
                    amount: 500,
                    status: 'approved',
                    date: '2024-01-15',
                    payout: 450
                  },
                  {
                    id: 'CLM-002',
                    type: 'Platform Issue',
                    amount: 200,
                    status: 'pending',
                    date: '2024-01-20',
                    payout: 0
                  },
                  {
                    id: 'CLM-003',
                    type: 'Revenue Loss',
                    amount: 800,
                    status: 'rejected',
                    date: '2024-01-10',
                    payout: 0
                  }
                ].map((claim) => (
                  <div key={claim.id} className="flex items-center justify-between p-4 bg-surface/50 rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className={`w-3 h-3 rounded-full ${
                        claim.status === 'approved' ? 'bg-success' :
                        claim.status === 'pending' ? 'bg-warning' : 'bg-error'
                      }`} />
                      <div>
                        <div className="font-medium text-fg">{claim.type}</div>
                        <div className="text-text-secondary text-sm">Claim #{claim.id}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-fg">
                        {claim.payout > 0 ? formatCurrency(claim.payout) : formatCurrency(claim.amount)}
                      </div>
                      <div className={`text-sm capitalize ${
                        claim.status === 'approved' ? 'text-success' :
                        claim.status === 'pending' ? 'text-warning' : 'text-error'
                      }`}>
                        {claim.status}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Claims Process Info */}
            <div className="glass-card p-6">
              <div className="flex items-start space-x-3">
                <Info className="w-6 h-6 text-accent mt-1" />
                <div>
                  <h4 className="font-semibold text-fg mb-2">How Claims Work</h4>
                  <div className="text-text-secondary text-sm space-y-2">
                    <p>1. Submit your claim with detailed description and supporting evidence</p>
                    <p>2. Smart contracts automatically validate basic claim requirements</p>
                    <p>3. Community validators review complex claims (typically 3-5 days)</p>
                    <p>4. Approved claims are paid out automatically from the insurance pool</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Staking Tab */}
        {activeTab === 'staking' && (
          <div className="space-y-8">
            <div>
              <h3 className="text-xl font-semibold text-fg mb-2">Stake & Earn</h3>
              <p className="text-text-secondary">
                Stake CINE tokens to earn rewards and help provide insurance coverage for the community
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <StakingWidget variant="stake" data={stakingData} />
              <StakingWidget variant="unstake" data={stakingData} />
            </div>

            {/* Staking Info */}
            <div className="glass-card p-6">
              <h4 className="text-lg font-semibold text-fg mb-4">Staking Benefits</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="w-12 h-12 bg-accent/20 rounded-lg flex items-center justify-center mx-auto mb-3">
                    <TrendingUp className="w-6 h-6 text-accent" />
                  </div>
                  <h5 className="font-semibold text-fg mb-2">Earn Rewards</h5>
                  <p className="text-text-secondary text-sm">
                    Earn up to 12.5% APY on your staked tokens
                  </p>
                </div>

                <div className="text-center">
                  <div className="w-12 h-12 bg-accent/20 rounded-lg flex items-center justify-center mx-auto mb-3">
                    <Shield className="w-6 h-6 text-accent" />
                  </div>
                  <h5 className="font-semibold text-fg mb-2">Support Coverage</h5>
                  <p className="text-text-secondary text-sm">
                    Help provide insurance coverage for creators
                  </p>
                </div>

                <div className="text-center">
                  <div className="w-12 h-12 bg-accent/20 rounded-lg flex items-center justify-center mx-auto mb-3">
                    <Users className="w-6 h-6 text-accent" />
                  </div>
                  <h5 className="font-semibold text-fg mb-2">Governance Rights</h5>
                  <p className="text-text-secondary text-sm">
                    Vote on protocol changes and claim decisions
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Claim Form Modal */}
        {showClaimForm && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
            <div className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-white">File Insurance Claim</h3>
                <button
                  onClick={() => setShowClaimForm(false)}
                  className="text-white hover:text-gray-300"
                >
                  ✕
                </button>
              </div>
              <ClaimForm
                onSubmit={(claimData) => {
                  console.log('Claim submitted:', claimData);
                  setShowClaimForm(false);
                }}
              />
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
