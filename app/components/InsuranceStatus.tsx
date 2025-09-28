'use client';

import { Shield, AlertTriangle, CheckCircle, Clock } from 'lucide-react';

interface InsurancePolicy {
  id: string;
  type: 'content' | 'channel' | 'revenue';
  status: 'active' | 'pending' | 'expired';
  coverage: number;
  premium: number;
  expiryDate: string;
  claimsUsed: number;
  maxClaims: number;
}

interface InsuranceStatusProps {
  policy: InsurancePolicy;
  variant?: 'active' | 'pending' | 'expired';
}

export function InsuranceStatus({ policy, variant }: InsuranceStatusProps) {
  const statusConfig = {
    active: {
      icon: CheckCircle,
      color: 'text-success',
      bgColor: 'bg-success/20',
      borderColor: 'border-success/30'
    },
    pending: {
      icon: Clock,
      color: 'text-warning',
      bgColor: 'bg-warning/20',
      borderColor: 'border-warning/30'
    },
    expired: {
      icon: AlertTriangle,
      color: 'text-error',
      bgColor: 'bg-error/20',
      borderColor: 'border-error/30'
    }
  };

  const config = statusConfig[variant || policy.status];
  const StatusIcon = config.icon;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getCoverageType = (type: string) => {
    const types = {
      content: 'Content Protection',
      channel: 'Channel Insurance',
      revenue: 'Revenue Protection'
    };
    return types[type as keyof typeof types] || type;
  };

  return (
    <div className={`glass-card p-6 border-l-4 ${config.borderColor}`}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${config.bgColor}`}>
            <Shield className="w-5 h-5 text-accent" />
          </div>
          <div>
            <h3 className="font-semibold text-fg">{getCoverageType(policy.type)}</h3>
            <p className="text-text-secondary text-sm">Policy #{policy.id}</p>
          </div>
        </div>

        <div className={`flex items-center space-x-2 px-3 py-1 rounded-full ${config.bgColor}`}>
          <StatusIcon className={`w-4 h-4 ${config.color}`} />
          <span className={`text-sm font-medium capitalize ${config.color}`}>
            {policy.status}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <div className="text-text-secondary text-sm">Coverage Amount</div>
          <div className="text-lg font-semibold text-fg">{formatCurrency(policy.coverage)}</div>
        </div>
        <div>
          <div className="text-text-secondary text-sm">Monthly Premium</div>
          <div className="text-lg font-semibold text-fg">{formatCurrency(policy.premium)}</div>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-text-secondary text-sm">Claims Used</span>
          <span className="text-fg font-medium">{policy.claimsUsed} / {policy.maxClaims}</span>
        </div>

        <div className="w-full bg-surface rounded-full h-2">
          <div 
            className="bg-accent h-2 rounded-full transition-all duration-300"
            style={{ width: `${(policy.claimsUsed / policy.maxClaims) * 100}%` }}
          />
        </div>

        <div className="flex justify-between items-center text-sm">
          <span className="text-text-secondary">Expires: {formatDate(policy.expiryDate)}</span>
          {policy.status === 'active' && (
            <button className="text-accent hover:text-accent/80 font-medium">
              Renew Policy
            </button>
          )}
        </div>
      </div>

      {policy.status === 'expired' && (
        <div className="mt-4 pt-4 border-t border-border">
          <button className="w-full btn-primary">
            Renew Insurance Policy
          </button>
        </div>
      )}

      {policy.status === 'pending' && (
        <div className="mt-4 pt-4 border-t border-border">
          <div className="flex items-center space-x-2 text-warning text-sm">
            <Clock className="w-4 h-4" />
            <span>Policy activation pending blockchain confirmation</span>
          </div>
        </div>
      )}
    </div>
  );
}
