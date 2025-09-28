'use client';

import { useState } from 'react';
import { FileText, Upload, AlertCircle, CheckCircle } from 'lucide-react';

interface ClaimData {
  type: 'content_strike' | 'platform_issue' | 'revenue_loss' | 'technical_failure';
  videoId?: string;
  description: string;
  evidence: File[];
  estimatedLoss: number;
  incidentDate: string;
}

interface ClaimFormProps {
  variant?: 'new' | 'review';
  onSubmit?: (claimData: ClaimData) => void;
  existingClaim?: ClaimData;
}

export function ClaimForm({ variant = 'new', onSubmit, existingClaim }: ClaimFormProps) {
  const [claimData, setClaimData] = useState<ClaimData>(
    existingClaim || {
      type: 'content_strike',
      description: '',
      evidence: [],
      estimatedLoss: 0,
      incidentDate: new Date().toISOString().split('T')[0],
    }
  );

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const claimTypes = {
    content_strike: 'Content Strike/Removal',
    platform_issue: 'Platform Technical Issue',
    revenue_loss: 'Revenue Loss',
    technical_failure: 'Technical Failure'
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!claimData.description || claimData.estimatedLoss <= 0) return;

    setIsSubmitting(true);
    try {
      await onSubmit?.(claimData);
    } catch (error) {
      console.error('Claim submission failed:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileUpload = (files: FileList | null) => {
    if (!files) return;
    
    const newFiles = Array.from(files).filter(file => 
      file.type.startsWith('image/') || 
      file.type.startsWith('video/') || 
      file.type === 'application/pdf'
    );
    
    setClaimData(prev => ({
      ...prev,
      evidence: [...prev.evidence, ...newFiles]
    }));
  };

  const removeFile = (index: number) => {
    setClaimData(prev => ({
      ...prev,
      evidence: prev.evidence.filter((_, i) => i !== index)
    }));
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    handleFileUpload(e.dataTransfer.files);
  };

  if (variant === 'review') {
    return (
      <div className="glass-card p-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-10 h-10 bg-warning/20 rounded-lg flex items-center justify-center">
            <FileText className="w-5 h-5 text-warning" />
          </div>
          <div>
            <h3 className="font-semibold text-fg">Claim Under Review</h3>
            <p className="text-text-secondary text-sm">Your claim is being assessed</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-text-secondary text-sm">Claim Type</span>
              <div className="text-fg font-medium">{claimTypes[claimData.type]}</div>
            </div>
            <div>
              <span className="text-text-secondary text-sm">Estimated Loss</span>
              <div className="text-fg font-medium">${claimData.estimatedLoss}</div>
            </div>
          </div>

          <div>
            <span className="text-text-secondary text-sm">Description</span>
            <div className="text-fg mt-1">{claimData.description}</div>
          </div>

          <div>
            <span className="text-text-secondary text-sm">Evidence Submitted</span>
            <div className="text-fg mt-1">{claimData.evidence.length} files</div>
          </div>

          <div className="flex items-center space-x-2 p-4 bg-warning/10 rounded-lg">
            <AlertCircle className="w-5 h-5 text-warning" />
            <span className="text-warning text-sm">
              Review typically takes 3-5 business days. You'll be notified of the outcome.
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card p-6">
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center">
          <FileText className="w-5 h-5 text-accent" />
        </div>
        <div>
          <h3 className="font-semibold text-fg">File Insurance Claim</h3>
          <p className="text-text-secondary text-sm">Submit a claim for covered incidents</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Claim Type */}
        <div>
          <label className="block text-text-secondary text-sm mb-2">Claim Type</label>
          <select
            value={claimData.type}
            onChange={(e) => setClaimData(prev => ({ 
              ...prev, 
              type: e.target.value as ClaimData['type'] 
            }))}
            className="input-field w-full"
          >
            {Object.entries(claimTypes).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>

        {/* Video ID (optional) */}
        <div>
          <label className="block text-text-secondary text-sm mb-2">
            Affected Video ID (optional)
          </label>
          <input
            type="text"
            value={claimData.videoId || ''}
            onChange={(e) => setClaimData(prev => ({ ...prev, videoId: e.target.value }))}
            placeholder="Enter video ID if applicable"
            className="input-field w-full"
          />
        </div>

        {/* Incident Date */}
        <div>
          <label className="block text-text-secondary text-sm mb-2">Incident Date</label>
          <input
            type="date"
            value={claimData.incidentDate}
            onChange={(e) => setClaimData(prev => ({ ...prev, incidentDate: e.target.value }))}
            className="input-field w-full"
            required
          />
        </div>

        {/* Estimated Loss */}
        <div>
          <label className="block text-text-secondary text-sm mb-2">Estimated Loss (USD)</label>
          <input
            type="number"
            value={claimData.estimatedLoss}
            onChange={(e) => setClaimData(prev => ({ 
              ...prev, 
              estimatedLoss: parseFloat(e.target.value) || 0 
            }))}
            placeholder="0.00"
            min="0"
            step="0.01"
            className="input-field w-full"
            required
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-text-secondary text-sm mb-2">
            Detailed Description
          </label>
          <textarea
            value={claimData.description}
            onChange={(e) => setClaimData(prev => ({ ...prev, description: e.target.value }))}
            placeholder="Provide a detailed description of the incident, including what happened, when it occurred, and how it affected your content or revenue..."
            rows={4}
            className="input-field w-full resize-none"
            required
          />
        </div>

        {/* Evidence Upload */}
        <div>
          <label className="block text-text-secondary text-sm mb-2">Supporting Evidence</label>
          
          <div
            className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors duration-200 ${
              dragActive 
                ? 'border-accent bg-accent/5' 
                : 'border-border hover:border-accent/50'
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <Upload className="w-8 h-8 text-text-secondary mx-auto mb-2" />
            <p className="text-text-secondary mb-2">
              Drag and drop files here, or{' '}
              <label className="text-accent cursor-pointer hover:text-accent/80">
                browse
                <input
                  type="file"
                  multiple
                  accept="image/*,video/*,.pdf"
                  onChange={(e) => handleFileUpload(e.target.files)}
                  className="hidden"
                />
              </label>
            </p>
            <p className="text-text-secondary text-xs">
              Supports images, videos, and PDF files
            </p>
          </div>

          {/* Uploaded Files */}
          {claimData.evidence.length > 0 && (
            <div className="mt-4 space-y-2">
              {claimData.evidence.map((file, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-surface rounded-lg">
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="w-4 h-4 text-success" />
                    <span className="text-fg text-sm">{file.name}</span>
                    <span className="text-text-secondary text-xs">
                      ({(file.size / 1024 / 1024).toFixed(2)} MB)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFile(index)}
                    className="text-error hover:text-error/80 text-sm"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting || !claimData.description || claimData.estimatedLoss <= 0}
          className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? (
            <div className="flex items-center justify-center space-x-2">
              <div className="w-4 h-4 border-2 border-bg border-t-transparent rounded-full animate-spin" />
              <span>Submitting Claim...</span>
            </div>
          ) : (
            'Submit Insurance Claim'
          )}
        </button>

        {/* Disclaimer */}
        <div className="flex items-start space-x-2 p-4 bg-surface/50 rounded-lg">
          <AlertCircle className="w-5 h-5 text-warning mt-0.5" />
          <div className="text-text-secondary text-sm">
            <p className="font-medium text-fg mb-1">Important:</p>
            <p>
              Claims are reviewed by smart contracts and community validators. 
              Fraudulent claims may result in policy termination and forfeiture of staked tokens.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
