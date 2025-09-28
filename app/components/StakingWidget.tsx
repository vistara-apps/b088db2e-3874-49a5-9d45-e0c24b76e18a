'use client';

import { useState } from 'react';
import { Coins, TrendingUp, Shield, Info } from 'lucide-react';

interface StakingData {
  totalStaked: number;
  userStaked: number;
  apy: number;
  rewards: number;
  poolCapacity: number;
  userTokenBalance: number;
}

interface StakingWidgetProps {
  variant?: 'stake' | 'unstake';
  data: StakingData;
  onStake?: (amount: number) => void;
  onUnstake?: (amount: number) => void;
}

export function StakingWidget({ 
  variant = 'stake', 
  data, 
  onStake, 
  onUnstake 
}: StakingWidgetProps) {
  const [amount, setAmount] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) return;

    setIsLoading(true);
    try {
      if (variant === 'stake' && onStake) {
        await onStake(parseFloat(amount));
      } else if (variant === 'unstake' && onUnstake) {
        await onUnstake(parseFloat(amount));
      }
      setAmount('');
    } catch (error) {
      console.error('Staking operation failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const maxAmount = variant === 'stake' ? data.userTokenBalance : data.userStaked;
  const poolUtilization = (data.totalStaked / data.poolCapacity) * 100;

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(num);
  };

  return (
    <div className="glass-card p-6">
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center">
          <Coins className="w-5 h-5 text-accent" />
        </div>
        <div>
          <h3 className="font-semibold text-fg">
            {variant === 'stake' ? 'Stake Tokens' : 'Unstake Tokens'}
          </h3>
          <p className="text-text-secondary text-sm">
            {variant === 'stake' 
              ? 'Earn rewards and provide insurance coverage' 
              : 'Withdraw your staked tokens'
            }
          </p>
        </div>
      </div>

      {/* Pool Stats */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="metric-card">
          <div className="flex items-center space-x-2 mb-2">
            <TrendingUp className="w-4 h-4 text-accent" />
            <span className="text-text-secondary text-sm">APY</span>
          </div>
          <div className="text-2xl font-bold text-accent">{data.apy}%</div>
        </div>

        <div className="metric-card">
          <div className="flex items-center space-x-2 mb-2">
            <Shield className="w-4 h-4 text-accent" />
            <span className="text-text-secondary text-sm">Pool Utilization</span>
          </div>
          <div className="text-2xl font-bold text-fg">{poolUtilization.toFixed(1)}%</div>
        </div>
      </div>

      {/* User Stats */}
      <div className="space-y-3 mb-6">
        <div className="flex justify-between items-center">
          <span className="text-text-secondary">Your Staked Amount</span>
          <span className="text-fg font-semibold">{formatNumber(data.userStaked)} CINE</span>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-text-secondary">Pending Rewards</span>
          <span className="text-accent font-semibold">{formatNumber(data.rewards)} CINE</span>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-text-secondary">Available Balance</span>
          <span className="text-fg font-semibold">{formatNumber(data.userTokenBalance)} CINE</span>
        </div>
      </div>

      {/* Staking Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-text-secondary text-sm mb-2">
            Amount to {variant === 'stake' ? 'Stake' : 'Unstake'}
          </label>
          <div className="relative">
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              min="0"
              max={maxAmount}
              step="0.01"
              className="input-field w-full pr-16"
              disabled={isLoading}
            />
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-text-secondary text-sm">
              CINE
            </div>
          </div>
          
          <div className="flex justify-between items-center mt-2">
            <button
              type="button"
              onClick={() => setAmount((maxAmount * 0.5).toString())}
              className="text-accent text-sm hover:text-accent/80"
            >
              50%
            </button>
            <button
              type="button"
              onClick={() => setAmount(maxAmount.toString())}
              className="text-accent text-sm hover:text-accent/80"
            >
              Max: {formatNumber(maxAmount)}
            </button>
          </div>
        </div>

        {/* Estimated Returns */}
        {variant === 'stake' && amount && parseFloat(amount) > 0 && (
          <div className="glass-card p-4 bg-accent/5">
            <div className="flex items-center space-x-2 mb-2">
              <Info className="w-4 h-4 text-accent" />
              <span className="text-accent text-sm font-medium">Estimated Returns</span>
            </div>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-text-secondary">Daily Rewards</span>
                <span className="text-fg">{formatNumber((parseFloat(amount) * data.apy) / 365 / 100)} CINE</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-secondary">Monthly Rewards</span>
                <span className="text-fg">{formatNumber((parseFloat(amount) * data.apy) / 12 / 100)} CINE</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-secondary">Yearly Rewards</span>
                <span className="text-accent font-semibold">{formatNumber((parseFloat(amount) * data.apy) / 100)} CINE</span>
              </div>
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading || !amount || parseFloat(amount) <= 0 || parseFloat(amount) > maxAmount}
          className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <div className="flex items-center justify-center space-x-2">
              <div className="w-4 h-4 border-2 border-bg border-t-transparent rounded-full animate-spin" />
              <span>Processing...</span>
            </div>
          ) : (
            `${variant === 'stake' ? 'Stake' : 'Unstake'} ${amount || '0'} CINE`
          )}
        </button>
      </form>

      {/* Claim Rewards Button */}
      {data.rewards > 0 && (
        <button className="w-full mt-4 btn-secondary">
          Claim {formatNumber(data.rewards)} CINE Rewards
        </button>
      )}
    </div>
  );
}
