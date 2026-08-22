import React, { useState } from 'react';
import { PackageCheck, Plus, Check, Edit2, ToggleLeft, ToggleRight, Sparkles } from 'lucide-react';
import { SoftwarePlan } from '../types';

interface PlanManagementViewProps {
  plans: SoftwarePlan[];
  onAddPlan: (plan: Omit<SoftwarePlan, 'id'>) => void;
  onTogglePlanActive: (id: string) => void;
  currencySymbol: string;
}

export default function PlanManagementView({
  plans,
  onAddPlan,
  onTogglePlanActive,
  currencySymbol
}: PlanManagementViewProps) {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly' | 'one_time'>('monthly');
  const [price, setPrice] = useState<number>(2500);
  const [userLimit, setUserLimit] = useState<number>(3);
  const [branchLimit, setBranchLimit] = useState<number>(1);
  const [featuresStr, setFeaturesStr] = useState('');
  const [description, setDescription] = useState('');
  const [isPopular, setIsPopular] = useState(false);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !code || !price) {
      alert('Please fill in Plan Name, Code, and Price.');
      return;
    }
    const features = featuresStr.split('\n').filter(f => f.trim().length > 0);
    onAddPlan({
      name,
      code,
      billingCycle,
      price,
      userLimit,
      branchLimit,
      features,
      description,
      isPopular,
      isActive: true
    });
    setIsAddModalOpen(false);
    setName('');
    setCode('');
    setFeaturesStr('');
    setDescription('');
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-[#171717] tracking-tight-display">
            POS Software Subscription Tiers
          </h1>
          <p className="text-xs text-[#737373]">
            Configure software pricing packages, billing frequencies, and feature limits.
          </p>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="bg-[#171717] hover:bg-[#000000] text-white text-xs font-medium py-2 px-3.5 rounded-lg shadow-border flex items-center gap-1.5 transition-colors cursor-pointer self-start"
        >
          <Plus className="w-4 h-4" /> Add Software Plan
        </button>
      </div>

      {/* Grid of Plans */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {plans.map(plan => (
          <div key={plan.id} className={`bg-white rounded-xl shadow-border p-5 flex flex-col justify-between space-y-4 relative ${
            plan.isPopular ? 'border-2 border-[#0072F5]' : ''
          }`}>
            {plan.isPopular && (
              <span className="absolute -top-3 right-4 bg-[#0072F5] text-white text-[10px] font-semibold uppercase px-2.5 py-0.5 rounded-full shadow-border flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Most Popular
              </span>
            )}

            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-semibold text-[#737373] bg-[#FAFAFA] px-2 py-0.5 rounded shadow-border">
                  {plan.code}
                </span>
                <button
                  onClick={() => onTogglePlanActive(plan.id)}
                  className="text-xs font-medium text-[#737373] hover:text-[#171717] flex items-center gap-1 cursor-pointer"
                >
                  {plan.isActive ? (
                    <span className="text-emerald-700 font-semibold flex items-center gap-1">Active <ToggleRight className="w-5 h-5 text-emerald-600" /></span>
                  ) : (
                    <span className="text-red-600 font-semibold flex items-center gap-1">Inactive <ToggleLeft className="w-5 h-5 text-red-400" /></span>
                  )}
                </button>
              </div>

              <h3 className="text-base font-semibold text-[#171717] mt-3 tracking-tight">
                {plan.name}
              </h3>

              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-2xl font-semibold text-[#171717] tracking-tight-headline">
                  {currencySymbol}{plan.price.toLocaleString()}
                </span>
                <span className="text-xs text-[#737373] font-medium">
                  / {plan.billingCycle.replace('_', ' ')}
                </span>
              </div>

              <p className="text-xs text-[#737373] mt-2">
                {plan.description}
              </p>

              <div className="mt-4 pt-3 border-t border-black/8 space-y-1.5 text-xs text-[#171717]">
                <div className="font-semibold text-[11px] uppercase tracking-wider text-[#737373] mb-2">
                  Plan Limits & Features:
                </div>
                <div className="flex items-center gap-1.5 text-xs">
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Up to <strong>{plan.userLimit} Users</strong> & <strong>{plan.branchLimit} Branch(es)</strong></span>
                </div>
                {plan.features.map((feat, idx) => (
                  <div key={idx} className="flex items-start gap-1.5 text-xs">
                    <Check className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-black/8 text-[11px] text-[#737373] text-center font-mono">
              Status: {plan.isActive ? 'Available for Billing' : 'Hidden from Sales'}
            </div>
          </div>
        ))}
      </div>

      {/* Add Plan Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-xl shadow-2xl border border-black/10 w-full max-w-md overflow-hidden font-sans">
            <div className="p-4 border-b border-black/8 bg-[#FAFAFA]">
              <h2 className="text-sm font-semibold text-[#171717]">Create Software Subscription Tier</h2>
            </div>
            <form onSubmit={handleCreate} className="p-4 space-y-3">
              <div>
                <label className="text-xs font-medium text-[#171717] block mb-1">Plan Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Standard POS Plan"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Plan Code *</label>
                  <input
                    type="text"
                    required
                    placeholder="BRPOS-STD"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Billing Cycle</label>
                  <select
                    value={billingCycle}
                    onChange={(e) => setBillingCycle(e.target.value as any)}
                    className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                  >
                    <option value="monthly">Monthly</option>
                    <option value="yearly">Yearly</option>
                    <option value="one_time">One-Time Setup</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Price ({currencySymbol}) *</label>
                  <input
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Max Users</label>
                  <input
                    type="number"
                    value={userLimit}
                    onChange={(e) => setUserLimit(Number(e.target.value))}
                    className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Max Outlets</label>
                  <input
                    type="number"
                    value={branchLimit}
                    onChange={(e) => setBranchLimit(Number(e.target.value))}
                    className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-[#171717] block mb-1">Features (One feature per line)</label>
                <textarea
                  rows={3}
                  placeholder="Multi-branch sync&#10;Barcode scanner support&#10;Cloud database auto backup"
                  value={featuresStr}
                  onChange={(e) => setFeaturesStr(e.target.value)}
                  className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-[#171717] block mb-1">Description</label>
                <input
                  type="text"
                  placeholder="Target audience for this package..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                />
              </div>

              <div className="pt-3 border-t border-black/8 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-3 py-1.5 text-xs text-[#737373] hover:text-[#171717]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#171717] hover:bg-[#000000] text-white text-xs font-medium px-4 py-1.5 rounded shadow-border"
                >
                  Save Software Plan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
