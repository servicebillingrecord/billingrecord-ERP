import React, { useState } from 'react';
import { Repeat, Plus, Search, Calendar, RefreshCw, AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { Subscription, Customer, Business, SoftwarePlan, SubscriptionStatus } from '../types';
import { parseLocalDate, formatLocalDate, getDynamicSubscriptionStatus } from '../utils/dateUtils';

interface SubscriptionViewProps {
  subscriptions: Subscription[];
  customers: Customer[];
  businesses: Business[];
  plans: SoftwarePlan[];
  onAddSubscription: (sub: Omit<Subscription, 'id' | 'subscriptionNo' | 'createdAt'>) => void;
  onQuickRenew: (subId: string) => void;
  currencySymbol: string;
}

export default function SubscriptionView({
  subscriptions,
  customers,
  businesses,
  plans,
  onAddSubscription,
  onQuickRenew,
  currencySymbol
}: SubscriptionViewProps) {
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form
  const [customerId, setCustomerId] = useState(customers[0]?.id || '');
  const [businessId, setBusinessId] = useState(businesses[0]?.id || '');
  const [planId, setPlanId] = useState(plans[0]?.id || '');
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('yearly');
  const [startDate, setStartDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [amount, setAmount] = useState<number>(25000);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const cust = customers.find(c => c.id === customerId);
    const biz = businesses.find(b => b.id === businessId);
    const pl = plans.find(p => p.id === planId);

    // Calculate expiry date timezone-safely
    const start = parseLocalDate(startDate);
    const exp = new Date(start);
    if (billingCycle === 'monthly') exp.setMonth(exp.getMonth() + 1);
    else exp.setFullYear(exp.getFullYear() + 1);
    const expiryDate = formatLocalDate(exp);

    onAddSubscription({
      customerId,
      customerName: cust?.companyName || 'Unknown Shop',
      customerPhone: cust?.phone || '',
      businessId,
      businessName: biz?.businessName || 'Main Store',
      planId,
      planName: pl?.name || 'Custom Plan',
      billingCycle,
      startDate,
      expiryDate,
      amount,
      discount: 0,
      tax: 0,
      netAmount: amount,
      paidAmount: amount,
      dueAmount: 0,
      status: 'active',
      autoRenewal: true,
      notes: 'New POS software subscription activated.'
    });

    setIsAddModalOpen(false);
  };

  const filtered = subscriptions.filter(sub => {
    const currentStatus = getDynamicSubscriptionStatus(sub.expiryDate, sub.status);
    const matchesStatus = filterStatus === 'all' || currentStatus === filterStatus;
    const q = searchQuery.toLowerCase().trim();
    const matchesQuery = !q || 
      sub.subscriptionNo.toLowerCase().includes(q) || 
      sub.customerName.toLowerCase().includes(q) || 
      sub.planName.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const getStatusBadge = (status: SubscriptionStatus) => {
    switch (status) {
      case 'active': return 'bg-emerald-50 text-emerald-800 shadow-border';
      case 'expiring_soon': return 'bg-amber-50 text-amber-800 shadow-border';
      case 'expired': return 'bg-red-50 text-red-700 shadow-border';
      case 'suspended': return 'bg-gray-100 text-gray-700 shadow-border';
      default: return 'bg-[#FAFAFA] text-[#171717] shadow-border';
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-[#171717] tracking-tight-display">
            Software Subscriptions Management
          </h1>
          <p className="text-xs text-[#737373]">
            Track customer software license activation dates, recurring billing cycles, and status.
          </p>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="bg-[#171717] hover:bg-[#000000] text-white text-xs font-medium py-2 px-3.5 rounded-lg shadow-border flex items-center gap-1.5 transition-colors cursor-pointer self-start"
        >
          <Plus className="w-4 h-4" /> Activate New Subscription
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-3 rounded-xl shadow-border flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto">
          {['all', 'active', 'expiring_soon', 'expired', 'suspended'].map(st => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`text-xs font-medium px-3 py-1.5 rounded-lg capitalize transition-colors cursor-pointer whitespace-nowrap ${
                filterStatus === st 
                  ? 'bg-[#171717] text-white shadow-border' 
                  : 'bg-[#FAFAFA] text-[#4D4D4D] hover:bg-[#F0F0F0]'
              }`}
            >
              {st.replace('_', ' ')}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <Search className="w-3.5 h-3.5 text-[#737373] absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search subscriptions..."
            className="w-full bg-[#FAFAFA] text-xs font-medium pl-8 pr-3 py-1.5 rounded-lg shadow-border focus-ring text-[#171717]"
          />
        </div>
      </div>

      {/* Subscriptions Table / Cards */}
      <div className="bg-white rounded-xl shadow-border overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#FAFAFA] border-b border-black/8 text-[#737373] font-medium uppercase tracking-wider">
            <tr>
              <th className="p-3">Sub # / Plan</th>
              <th className="p-3">Customer & Business</th>
              <th className="p-3">Billing Cycle</th>
              <th className="p-3">Start & Expiry Date</th>
              <th className="p-3">Amount</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/8 text-[#171717]">
            {filtered.map(sub => (
              <tr key={sub.id} className="hover:bg-[#FAFAFA]/80 transition-colors">
                <td className="p-3">
                  <div className="font-mono font-semibold text-[#171717]">{sub.subscriptionNo}</div>
                  <div className="text-[11px] text-[#737373]">{sub.planName}</div>
                </td>
                <td className="p-3">
                  <div className="font-semibold">{sub.customerName}</div>
                  <div className="text-[11px] text-[#737373]">{sub.businessName} ({sub.customerPhone})</div>
                </td>
                <td className="p-3 capitalize text-[#737373]">
                  {sub.billingCycle}
                </td>
                <td className="p-3 font-mono text-[11px]">
                  <div>Start: {sub.startDate}</div>
                  <div className="font-semibold text-red-600">Exp: {sub.expiryDate}</div>
                </td>
                <td className="p-3 font-semibold">
                  {currencySymbol}{sub.netAmount.toLocaleString()}
                </td>
                <td className="p-3">
                  {(() => {
                    const st = getDynamicSubscriptionStatus(sub.expiryDate, sub.status);
                    return (
                      <span className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded ${getStatusBadge(st)}`}>
                        {st.replace('_', ' ')}
                      </span>
                    );
                  })()}
                </td>
                <td className="p-3 text-right">
                  <button
                    onClick={() => onQuickRenew(sub.id)}
                    className="bg-[#171717] hover:bg-[#000000] text-white text-[11px] font-medium px-2.5 py-1 rounded shadow-border inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" /> Renew
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-xl shadow-2xl border border-black/10 w-full max-w-md overflow-hidden font-sans">
            <div className="p-4 border-b border-black/8 bg-[#FAFAFA]">
              <h2 className="text-sm font-semibold text-[#171717]">Activate New Software Subscription</h2>
            </div>
            <form onSubmit={handleCreate} className="p-4 space-y-3">
              <div>
                <label className="text-xs font-medium text-[#171717] block mb-1">Select Customer *</label>
                <select
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                >
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.companyName} ({c.name})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-[#171717] block mb-1">Select Software Plan *</label>
                <select
                  value={planId}
                  onChange={(e) => setPlanId(e.target.value)}
                  className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                >
                  {plans.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({currencySymbol}{p.price.toLocaleString()})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Billing Cycle</label>
                  <select
                    value={billingCycle}
                    onChange={(e) => setBillingCycle(e.target.value as any)}
                    className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                  >
                    <option value="monthly">Monthly</option>
                    <option value="yearly">Yearly</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Start Date</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-[#171717] block mb-1">Amount ({currencySymbol})</label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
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
                  Activate License
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
