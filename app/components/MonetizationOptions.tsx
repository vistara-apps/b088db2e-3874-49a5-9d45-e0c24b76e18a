'use client';

import { useState } from 'react';
import { DollarSign, Users, Heart, Settings2 } from 'lucide-react';

interface MonetizationSettings {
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

interface MonetizationOptionsProps {
  variant?: 'ads' | 'subs' | 'tips';
  settings?: MonetizationSettings;
  onSettingsChange?: (settings: MonetizationSettings) => void;
}

export function MonetizationOptions({ 
  variant, 
  settings,
  onSettingsChange 
}: MonetizationOptionsProps) {
  const [currentSettings, setCurrentSettings] = useState<MonetizationSettings>(
    settings || {
      ads: { enabled: false, revenueShare: 70, adFrequency: 'medium' },
      subscriptions: { enabled: false, monthlyPrice: 5, benefits: [] },
      tips: { enabled: true, suggestedAmounts: [1, 5, 10, 25], nftRewards: false }
    }
  );

  const updateSettings = (newSettings: MonetizationSettings) => {
    setCurrentSettings(newSettings);
    onSettingsChange?.(newSettings);
  };

  if (variant === 'ads') {
    return (
      <div className="glass-card p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center">
            <DollarSign className="w-5 h-5 text-accent" />
          </div>
          <div>
            <h3 className="font-semibold text-fg">Advertisement Revenue</h3>
            <p className="text-text-secondary text-sm">Monetize through video ads</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-text-secondary">Enable Ads</span>
            <button
              onClick={() => updateSettings({
                ...currentSettings,
                ads: { ...currentSettings.ads, enabled: !currentSettings.ads.enabled }
              })}
              className={`w-12 h-6 rounded-full transition-colors duration-200 ${
                currentSettings.ads.enabled ? 'bg-accent' : 'bg-surface'
              }`}
            >
              <div className={`w-5 h-5 bg-white rounded-full transition-transform duration-200 ${
                currentSettings.ads.enabled ? 'translate-x-6' : 'translate-x-0.5'
              }`} />
            </button>
          </div>

          {currentSettings.ads.enabled && (
            <>
              <div>
                <label className="block text-text-secondary text-sm mb-2">
                  Revenue Share: {currentSettings.ads.revenueShare}%
                </label>
                <input
                  type="range"
                  min="50"
                  max="90"
                  value={currentSettings.ads.revenueShare}
                  onChange={(e) => updateSettings({
                    ...currentSettings,
                    ads: { ...currentSettings.ads, revenueShare: parseInt(e.target.value) }
                  })}
                  className="w-full accent-accent"
                />
              </div>

              <div>
                <label className="block text-text-secondary text-sm mb-2">Ad Frequency</label>
                <select
                  value={currentSettings.ads.adFrequency}
                  onChange={(e) => updateSettings({
                    ...currentSettings,
                    ads: { ...currentSettings.ads, adFrequency: e.target.value as 'low' | 'medium' | 'high' }
                  })}
                  className="input-field w-full"
                >
                  <option value="low">Low (1 per 10 minutes)</option>
                  <option value="medium">Medium (1 per 5 minutes)</option>
                  <option value="high">High (1 per 2 minutes)</option>
                </select>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  if (variant === 'subs') {
    return (
      <div className="glass-card p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center">
            <Users className="w-5 h-5 text-accent" />
          </div>
          <div>
            <h3 className="font-semibold text-fg">Subscription Model</h3>
            <p className="text-text-secondary text-sm">Monthly recurring revenue</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-text-secondary">Enable Subscriptions</span>
            <button
              onClick={() => updateSettings({
                ...currentSettings,
                subscriptions: { ...currentSettings.subscriptions, enabled: !currentSettings.subscriptions.enabled }
              })}
              className={`w-12 h-6 rounded-full transition-colors duration-200 ${
                currentSettings.subscriptions.enabled ? 'bg-accent' : 'bg-surface'
              }`}
            >
              <div className={`w-5 h-5 bg-white rounded-full transition-transform duration-200 ${
                currentSettings.subscriptions.enabled ? 'translate-x-6' : 'translate-x-0.5'
              }`} />
            </button>
          </div>

          {currentSettings.subscriptions.enabled && (
            <>
              <div>
                <label className="block text-text-secondary text-sm mb-2">Monthly Price (USD)</label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={currentSettings.subscriptions.monthlyPrice}
                  onChange={(e) => updateSettings({
                    ...currentSettings,
                    subscriptions: { ...currentSettings.subscriptions, monthlyPrice: parseInt(e.target.value) }
                  })}
                  className="input-field w-full"
                />
              </div>

              <div>
                <label className="block text-text-secondary text-sm mb-2">Subscriber Benefits</label>
                <div className="space-y-2">
                  {['Ad-free viewing', 'Early access', 'Exclusive content', 'Direct messaging'].map((benefit) => (
                    <label key={benefit} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={currentSettings.subscriptions.benefits.includes(benefit)}
                        onChange={(e) => {
                          const benefits = e.target.checked
                            ? [...currentSettings.subscriptions.benefits, benefit]
                            : currentSettings.subscriptions.benefits.filter(b => b !== benefit);
                          updateSettings({
                            ...currentSettings,
                            subscriptions: { ...currentSettings.subscriptions, benefits }
                          });
                        }}
                        className="accent-accent"
                      />
                      <span className="text-text-secondary text-sm">{benefit}</span>
                    </label>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  if (variant === 'tips') {
    return (
      <div className="glass-card p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center">
            <Heart className="w-5 h-5 text-accent" />
          </div>
          <div>
            <h3 className="font-semibold text-fg">Tips & Donations</h3>
            <p className="text-text-secondary text-sm">Direct support from viewers</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-text-secondary">Enable Tips</span>
            <button
              onClick={() => updateSettings({
                ...currentSettings,
                tips: { ...currentSettings.tips, enabled: !currentSettings.tips.enabled }
              })}
              className={`w-12 h-6 rounded-full transition-colors duration-200 ${
                currentSettings.tips.enabled ? 'bg-accent' : 'bg-surface'
              }`}
            >
              <div className={`w-5 h-5 bg-white rounded-full transition-transform duration-200 ${
                currentSettings.tips.enabled ? 'translate-x-6' : 'translate-x-0.5'
              }`} />
            </button>
          </div>

          {currentSettings.tips.enabled && (
            <>
              <div>
                <label className="block text-text-secondary text-sm mb-2">Suggested Tip Amounts (USD)</label>
                <div className="grid grid-cols-4 gap-2">
                  {currentSettings.tips.suggestedAmounts.map((amount, index) => (
                    <input
                      key={index}
                      type="number"
                      value={amount}
                      onChange={(e) => {
                        const newAmounts = [...currentSettings.tips.suggestedAmounts];
                        newAmounts[index] = parseInt(e.target.value);
                        updateSettings({
                          ...currentSettings,
                          tips: { ...currentSettings.tips, suggestedAmounts: newAmounts }
                        });
                      }}
                      className="input-field text-center"
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <span className="text-text-secondary">NFT Tip Rewards</span>
                  <p className="text-xs text-text-secondary">Give NFTs to top supporters</p>
                </div>
                <button
                  onClick={() => updateSettings({
                    ...currentSettings,
                    tips: { ...currentSettings.tips, nftRewards: !currentSettings.tips.nftRewards }
                  })}
                  className={`w-12 h-6 rounded-full transition-colors duration-200 ${
                    currentSettings.tips.nftRewards ? 'bg-accent' : 'bg-surface'
                  }`}
                >
                  <div className={`w-5 h-5 bg-white rounded-full transition-transform duration-200 ${
                    currentSettings.tips.nftRewards ? 'translate-x-6' : 'translate-x-0.5'
                  }`} />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // Full monetization dashboard
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-fg">Monetization Settings</h2>
        <button className="btn-secondary">
          <Settings2 className="w-4 h-4 mr-2" />
          Advanced Settings
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <MonetizationOptions variant="ads" settings={currentSettings} onSettingsChange={updateSettings} />
        <MonetizationOptions variant="subs" settings={currentSettings} onSettingsChange={updateSettings} />
        <MonetizationOptions variant="tips" settings={currentSettings} onSettingsChange={updateSettings} />
      </div>

      {/* Revenue Summary */}
      <div className="glass-card p-6">
        <h3 className="font-semibold text-fg mb-4">Revenue Projection</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-accent">$1,250</div>
            <div className="text-text-secondary text-sm">Monthly from Ads</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-accent">$850</div>
            <div className="text-text-secondary text-sm">Monthly from Subs</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-accent">$420</div>
            <div className="text-text-secondary text-sm">Monthly from Tips</div>
          </div>
        </div>
      </div>
    </div>
  );
}
