import React, { useState } from 'react';
import { AlertTriangle, RefreshCw, Send, CheckCircle2, Clock, Phone, Search } from 'lucide-react';
import { Subscription } from '../types';
import { getDaysRemaining } from '../utils/dateUtils';

interface RenewalViewProps {
  subscriptions: Subscription[];
  onQuickRenew: (subId: string) => void;
  currencySymbol: string;
}

export default function RenewalView({
  subscriptions,
  onQuickRenew,
  currencySymbol
}: RenewalViewProps) {
  const [filterRange, setFilterRange] = useState<'all' | '7days' | '30days' | 'expired'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const enrichedSubs = subscriptions.map(s => {
    const daysRemaining = getDaysRemaining(s.expiryDate);
    return { ...s, daysRemaining };
  });

  const filtered = enrichedSubs.filter(sub => {
    const q = searchQuery.toLowerCase().trim();
    const matchesQuery = !q || 
      sub.customerName.toLowerCase().includes(q) || 
      sub.subscriptionNo.toLowerCase().includes(q) || 
      sub.planName.toLowerCase().includes(q);

    if (!matchesQuery) return false;

    if (filterRange === 'expired') return sub.daysRemaining <= 0 || sub.status === 'expired';
    if (filterRange === '7days') return sub.daysRemaining > 0 && sub.daysRemaining <= 7;
    if (filterRange === '30days') return sub.daysRemaining > 0 && sub.daysRemaining <= 30;

    return sub.daysRemaining <= 30 || sub.status === 'expiring_soon' || sub.status === 'expired';
  });

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-[#171717] tracking-tight-display">
            Subscription Renewals Command Center
          </h1>
          <p className="text-xs text-[#737373]">
            Proactively manage upcoming and overdue POS software client renewals to ensure zero churn.
          </p>
        </div>
      </div>

      {/* Filter Tabs & Search */}
      <div className="bg-white p-3 rounded-xl shadow-border flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto">
          {[
            { id: 'all', label: 'All Due / Expiring' },
            { id: '7days', label: 'Next 7 Days' },
            { id: '30days', label: 'Next 30 Days' },
            { id: 'expired', label: 'Expired / Overdue' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setFilterRange(tab.id as any)}
              className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                filterRange === tab.id 
                  ? 'bg-[#171717] text-white shadow-border' 
                  : 'bg-[#FAFAFA] text-[#4D4D4D] hover:bg-[#F0F0F0]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <Search className="w-3.5 h-3.5 text-[#737373] absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search renewal client..."
            className="w-full bg-[#FAFAFA] text-xs font-medium pl-8 pr-3 py-1.5 rounded-lg shadow-border focus-ring text-[#171717]"
          />
        </div>
      </div>

      {/* Renewals Grid Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(sub => {
          const isExpired = sub.daysRemaining <= 0;
          return (
            <div key={sub.id} className="bg-white p-4 rounded-xl shadow-border space-y-3 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded ${
                    isExpired ? 'bg-red-50 text-red-700 shadow-border' : 'bg-amber-50 text-amber-800 shadow-border'
                  }`}>
                    {isExpired ? `Expired (${Math.abs(sub.daysRemaining)} days ago)` : `Expires in ${sub.daysRemaining} days`}
                  </span>
                  <span className="font-semibold text-xs text-[#171717]">
                    {currencySymbol}{sub.netAmount.toLocaleString()}
                  </span>
                </div>

                <h3 className="text-sm font-semibold text-[#171717] mt-2 tracking-tight">
                  {sub.customerName}
                </h3>
                <div className="text-xs text-[#737373] mt-0.5">
                  Plan: <span className="font-medium text-[#171717]">{sub.planName}</span> ({sub.billingCycle})
                </div>

                <div className="mt-2 text-[11px] text-[#737373] space-y-1 bg-[#FAFAFA] p-2.5 rounded-lg shadow-border">
                  <div className="flex items-center justify-between">
                    <span>Expiry Date:</span>
                    <span className="font-mono font-semibold text-red-600">{sub.expiryDate}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Phone:</span>
                    <span className="font-mono font-medium text-[#171717]">{sub.customerPhone}</span>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-black/8 flex items-center justify-between gap-2">
                <button
                  onClick={() => alert(`Renewal notification reminder SMS/WhatsApp sent to ${sub.customerName} (${sub.customerPhone})!`)}
                  className="bg-[#FAFAFA] hover:bg-[#F0F0F0] text-[#171717] text-[11px] font-medium px-2.5 py-1.5 rounded shadow-border flex items-center gap-1 cursor-pointer"
                >
                  <Send className="w-3 h-3 text-[#737373]" />
                  Send Notice
                </button>

                <button
                  onClick={() => onQuickRenew(sub.id)}
                  className="bg-[#171717] hover:bg-[#000000] text-white text-[11px] font-medium px-3 py-1.5 rounded shadow-border flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Renew Subscription
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
