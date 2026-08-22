import React, { useState } from 'react';
import { CreditCard, Search, DollarSign, Calendar, FileText, CheckCircle2 } from 'lucide-react';
import { Payment } from '../types';

interface PaymentViewProps {
  payments: Payment[];
  currencySymbol: string;
}

export default function PaymentView({ payments, currencySymbol }: PaymentViewProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = payments.filter(p => {
    const q = searchQuery.toLowerCase().trim();
    return !q || 
      p.paymentNo.toLowerCase().includes(q) || 
      p.invoiceNo.toLowerCase().includes(q) || 
      p.customerName.toLowerCase().includes(q) || 
      p.paymentMethod.toLowerCase().includes(q);
  });

  const totalCollected = payments.reduce((acc, p) => acc + p.amount, 0);

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-[#171717] tracking-tight-display">
            Payments Received Ledger
          </h1>
          <p className="text-xs text-[#737373]">
            Track all incoming payments from software subscriptions and setup invoices.
          </p>
        </div>
        <div className="bg-white p-3 rounded-xl shadow-border text-right">
          <div className="text-[10px] text-[#737373] uppercase font-semibold tracking-wider">Total Received</div>
          <div className="text-base font-semibold text-emerald-800 font-mono">{currencySymbol}{totalCollected.toLocaleString()}</div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-3 rounded-xl shadow-border flex items-center gap-2">
        <Search className="w-3.5 h-3.5 text-[#737373]" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by payment #, invoice #, customer or bKash TrxID..."
          className="w-full bg-transparent text-xs font-medium focus:outline-none text-[#171717] placeholder:text-[#737373]"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-border overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#FAFAFA] border-b border-black/8 text-[#737373] font-medium uppercase tracking-wider">
            <tr>
              <th className="p-3">Payment #</th>
              <th className="p-3">Invoice #</th>
              <th className="p-3">Customer</th>
              <th className="p-3">Method & Reference</th>
              <th className="p-3">Date</th>
              <th className="p-3 text-right">Amount Received</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/8 text-[#171717]">
            {filtered.map(p => (
              <tr key={p.id} className="hover:bg-[#FAFAFA]/80 transition-colors">
                <td className="p-3 font-mono font-semibold">{p.paymentNo}</td>
                <td className="p-3 font-mono text-[#0072F5]">{p.invoiceNo}</td>
                <td className="p-3 font-semibold">{p.customerName}</td>
                <td className="p-3">
                  <span className="font-semibold text-[#171717]">{p.paymentMethod}</span>
                  <div className="text-[11px] text-[#737373] font-mono">{p.referenceNo}</div>
                </td>
                <td className="p-3 font-mono text-[#737373]">{p.paymentDate}</td>
                <td className="p-3 text-right font-semibold font-mono text-emerald-800">
                  {currencySymbol}{p.amount.toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
