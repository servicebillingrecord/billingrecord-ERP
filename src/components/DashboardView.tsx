import React from 'react';
import { 
  Users, Repeat, AlertTriangle, DollarSign, Wallet, 
  Headphones, ArrowUpRight, Plus, RefreshCw, FileText, CheckCircle2
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Customer, Subscription, Invoice, Expense, Lead, SupportTicket, ActivityLog } from '../types';
import { ActiveTab } from './Navigation';

interface DashboardViewProps {
  customers: Customer[];
  subscriptions: Subscription[];
  invoices: Invoice[];
  expenses: Expense[];
  leads: Lead[];
  tickets: SupportTicket[];
  logs?: ActivityLog[];
  currencySymbol: string;
  onNavigate?: (tab: ActiveTab) => void;
  onQuickRenew?: (subId: string) => void;
}

export default function DashboardView({
  customers,
  subscriptions,
  invoices,
  expenses,
  leads,
  tickets,
  logs = [],
  currencySymbol,
  onNavigate,
  onQuickRenew
}: DashboardViewProps) {
  // Compute Key Metrics
  const activeCustomers = customers.filter(c => c.status === 'active').length;
  const activeSubs = subscriptions.filter(s => s.status === 'active' || s.status === 'expiring_soon');
  
  const mrr = activeSubs.reduce((acc, s) => {
    if (s.billingCycle === 'monthly') return acc + s.amount;
    if (s.billingCycle === 'yearly') return acc + (s.amount / 12);
    return acc;
  }, 0);

  const expiringSoon = subscriptions.filter(s => s.status === 'expiring_soon' || s.status === 'expired');

  const totalPaidRevenue = invoices.reduce((acc, i) => acc + i.paidAmount, 0);
  const totalUnpaidReceivables = invoices.reduce((acc, i) => acc + i.dueAmount, 0);
  const totalExpenseAmount = expenses.reduce((acc, e) => acc + e.amount, 0);
  const netProfit = totalPaidRevenue - totalExpenseAmount;

  const openTickets = tickets.filter(t => t.status === 'open' || t.status === 'in_progress');

  // Chart Data: Last 6 Months Revenue
  const chartData = [
    { month: 'Mar', revenue: 65000, expenses: 32000 },
    { month: 'Apr', revenue: 72000, expenses: 35000 },
    { month: 'May', revenue: 84000, expenses: 38000 },
    { month: 'Jun', revenue: 91000, expenses: 42000 },
    { month: 'Jul', revenue: 105000, expenses: 45000 },
    { month: 'Aug', revenue: totalPaidRevenue || 112000, expenses: totalExpenseAmount || 49000 },
  ];

  return (
    <div className="space-y-6">
      {/* Top Header Title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-[#171717] tracking-tight-display">
            Business Control Center
          </h1>
          <p className="text-xs text-[#737373]">
            Real-time overview of software sales, subscriptions, renewals, revenue, and support.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate?.('invoices')}
            className="bg-[#171717] hover:bg-[#000000] text-white text-xs font-medium py-2 px-3 rounded-lg shadow-border flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Create Invoice
          </button>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 font-sans">
        {/* Active Customers */}
        <div 
          onClick={() => onNavigate?.('customers')}
          className="bg-white p-4 rounded-xl shadow-border shadow-border-interactive cursor-pointer flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#737373]">Active Customers</span>
            <div className="p-2 rounded-lg bg-[#FAFAFA] text-[#171717] shadow-border">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-semibold text-[#171717] tracking-tight-headline">
              {activeCustomers}
            </div>
            <p className="text-[11px] text-[#737373] mt-0.5">
              Across {customers.length} total registered accounts
            </p>
          </div>
        </div>

        {/* Subscriptions & MRR */}
        <div 
          onClick={() => onNavigate?.('subscriptions')}
          className="bg-white p-4 rounded-xl shadow-border shadow-border-interactive cursor-pointer flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#737373]">Monthly Recurring (MRR)</span>
            <div className="p-2 rounded-lg bg-[#FAFAFA] text-[#0072F5] shadow-border">
              <Repeat className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-semibold text-[#171717] tracking-tight-headline">
              {currencySymbol}{Math.round(mrr).toLocaleString()}
            </div>
            <p className="text-[11px] text-[#737373] mt-0.5">
              {activeSubs.length} active software subscriptions
            </p>
          </div>
        </div>

        {/* Expiring Renewals */}
        <div 
          onClick={() => onNavigate?.('renewals')}
          className="bg-white p-4 rounded-xl shadow-border shadow-border-interactive cursor-pointer flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#737373]">Renewals Due / Expired</span>
            <div className="p-2 rounded-lg bg-amber-50 text-amber-700 shadow-border">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-semibold text-amber-700 tracking-tight-headline">
              {expiringSoon.length}
            </div>
            <p className="text-[11px] text-[#737373] mt-0.5">
              Action required to avoid service interruption
            </p>
          </div>
        </div>

        {/* Net Revenue */}
        <div 
          onClick={() => onNavigate?.('expenses')}
          className="bg-white p-4 rounded-xl shadow-border shadow-border-interactive cursor-pointer flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#737373]">Net Profit (Paid - Expenses)</span>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700 shadow-border">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className={`text-2xl font-semibold tracking-tight-headline ${netProfit >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
              {currencySymbol}{netProfit.toLocaleString()}
            </div>
            <p className="text-[11px] text-[#737373] mt-0.5">
              Paid Revenue: {currencySymbol}{totalPaidRevenue.toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {/* Two Column Section: Renewals Alert Radar & Revenue Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Renewal Radar (1 Column) */}
        <div className="bg-white p-5 rounded-xl shadow-border flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-semibold text-[#171717] tracking-tight">
                  Renewal Radar
                </h3>
                <p className="text-[11px] text-[#737373]">
                  Upcoming & expired software plan renewals
                </p>
              </div>
              <button 
                onClick={() => onNavigate?.('renewals')}
                className="text-xs font-medium text-[#0072F5] hover:underline flex items-center gap-1 cursor-pointer"
              >
                View All <ArrowUpRight className="w-3 h-3" />
              </button>
            </div>

            <div className="space-y-2.5">
              {expiringSoon.length > 0 ? (
                expiringSoon.slice(0, 4).map(sub => (
                  <div key={sub.id} className="p-3 rounded-lg shadow-border bg-[#FAFAFA] flex items-center justify-between">
                    <div>
                      <div className="text-xs font-semibold text-[#171717]">
                        {sub.customerName}
                      </div>
                      <div className="text-[11px] text-[#737373]">
                        Plan: {sub.planName} • Exp: <span className="font-mono font-medium text-amber-700">{sub.expiryDate}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => onQuickRenew?.(sub.id)}
                      className="bg-[#171717] hover:bg-[#000000] text-white text-[11px] font-medium px-2.5 py-1 rounded shadow-border flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" />
                      Renew
                    </button>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-xs text-[#737373]">
                  No subscriptions currently due for renewal!
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-black/8 text-[11px] text-[#737373] flex items-center justify-between">
            <span>Unpaid Receivables:</span>
            <span className="font-semibold text-red-600">{currencySymbol}{totalUnpaidReceivables.toLocaleString()}</span>
          </div>
        </div>

        {/* Revenue vs Expenses Trend Chart (2 Columns) */}
        <div className="bg-white p-5 rounded-xl shadow-border lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-[#171717] tracking-tight">
                Financial Growth Trend
              </h3>
              <p className="text-[11px] text-[#737373]">
                Monthly software subscription revenue vs operational costs
              </p>
            </div>
            <button
              onClick={() => onNavigate?.('reports')}
              className="text-xs font-medium text-[#0072F5] hover:underline cursor-pointer"
            >
              Full Financial Report
            </button>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0072F5" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#0072F5" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#171717" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#171717" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E5E5" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#737373' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#737373' }} axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#171717', color: '#fff', borderRadius: '8px', border: 'none', fontSize: '12px' }}
                  itemStyle={{ color: '#fff' }}
                  formatter={(value: any) => [`${currencySymbol}${Number(value).toLocaleString()}`, 'Amount']}
                />
                <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#0072F5" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
                <Area type="monotone" dataKey="expenses" name="Expenses" stroke="#171717" strokeWidth={2} fillOpacity={1} fill="url(#colorExpenses)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Grid: Support Tickets & Recent Activity Audit */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 font-sans">
        {/* Support Tickets Overview */}
        <div className="bg-white p-5 rounded-xl shadow-border">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Headphones className="w-4 h-4 text-[#0072F5]" />
              <h3 className="text-sm font-semibold text-[#171717] tracking-tight">
                Active Customer Support Cases
              </h3>
            </div>
            <button 
              onClick={() => onNavigate?.('support')}
              className="text-xs font-medium text-[#0072F5] hover:underline cursor-pointer"
            >
              Open Support Module
            </button>
          </div>

          <div className="space-y-2">
            {openTickets.length > 0 ? (
              openTickets.map(ticket => (
                <div key={ticket.id} className="p-3 rounded-lg shadow-border bg-[#FAFAFA] flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold text-[#171717]">
                      {ticket.ticketNo}: {ticket.subject}
                    </div>
                    <div className="text-[11px] text-[#737373]">
                      Customer: {ticket.customerName} • Priority: <span className="uppercase font-mono text-red-600 font-semibold">{ticket.priority}</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                    {ticket.status}
                  </span>
                </div>
              ))
            ) : (
              <div className="text-center py-6 text-xs text-[#737373]">
                All support tickets resolved!
              </div>
            )}
          </div>
        </div>

        {/* System Activity Audit Trail */}
        <div className="bg-white p-5 rounded-xl shadow-border">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-[#171717] tracking-tight">
              Recent System Audit Trail
            </h3>
            <button 
              onClick={() => onNavigate?.('activity_log')}
              className="text-xs font-medium text-[#0072F5] hover:underline cursor-pointer"
            >
              View Full Logs
            </button>
          </div>

          <div className="space-y-2.5">
            {logs.slice(0, 4).map((log, idx) => (
              <div key={`${log.id}_${idx}`} className="text-xs border-b border-black/5 pb-2 last:border-0 last:pb-0">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-[#171717]">{log.userName} ({log.action})</span>
                  <span className="text-[#737373] font-mono">{log.timestamp}</span>
                </div>
                <p className="text-[11px] text-[#737373] mt-0.5">
                  {log.details}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
