import React from 'react';
import { BarChart2, PieChart as PieIcon, TrendingUp, Users, DollarSign, Download } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { Invoice, Subscription, Customer, SoftwarePlan } from '../types';

interface ReportsViewProps {
  invoices: Invoice[];
  subscriptions: Subscription[];
  customers: Customer[];
  plans: SoftwarePlan[];
  currencySymbol: string;
}

export default function ReportsView({
  invoices,
  subscriptions,
  customers,
  plans,
  currencySymbol
}: ReportsViewProps) {
  // Monthly Revenue Data
  const monthlyData = [
    { month: 'Jan', revenue: 180000, renewals: 120000, newSales: 60000 },
    { month: 'Feb', revenue: 210000, renewals: 140000, newSales: 70000 },
    { month: 'Mar', revenue: 250000, renewals: 170000, newSales: 80000 },
    { month: 'Apr', revenue: 290000, renewals: 190000, newSales: 100000 },
    { month: 'May', revenue: 340000, renewals: 220000, newSales: 120000 },
    { month: 'Jun', revenue: 410000, renewals: 260000, newSales: 150000 },
  ];

  // Industry Distribution
  const categoryCounts: Record<string, number> = {};
  customers.forEach(c => {
    categoryCounts[c.businessCategory] = (categoryCounts[c.businessCategory] || 0) + 1;
  });
  const categoryChartData = Object.keys(categoryCounts).map(cat => ({
    category: cat,
    count: categoryCounts[cat]
  }));

  // Plan Distribution Pie Chart
  const COLORS = ['#171717', '#0072F5', '#005BB5', '#4D4D4D', '#737373'];
  const planData = plans.map(p => ({
    name: p.name,
    value: subscriptions.filter(s => s.planId === p.id).length || 1
  }));

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-[#171717] tracking-tight-display">
            Business Intelligence & Reports
          </h1>
          <p className="text-xs text-[#737373]">
            Analyze POS software ARR/MRR growth, plan market adoption, and customer retention metrics.
          </p>
        </div>
        <button
          onClick={() => window.print()}
          className="bg-[#FAFAFA] hover:bg-[#F0F0F0] text-[#171717] text-xs font-medium py-2 px-3.5 rounded-lg shadow-border flex items-center gap-1.5 transition-colors cursor-pointer self-start"
        >
          <Download className="w-4 h-4" /> Export Report Summary
        </button>
      </div>

      {/* Grid of Analytical Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Growth Trend Area Chart */}
        <div className="bg-white p-5 rounded-xl shadow-border space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#171717]">
              Recurring Monthly Revenue (MRR) Growth
            </h3>
            <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded shadow-border">
              +28% MoM Growth
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0072F5" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#0072F5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#737373' }} />
                <YAxis tick={{ fontSize: 11, fill: '#737373' }} />
                <Tooltip 
                  formatter={(val: any) => [`${currencySymbol}${Number(val).toLocaleString()}`, 'Revenue']}
                  contentStyle={{ backgroundColor: '#171717', borderRadius: '8px', border: 'none', color: '#fff', fontSize: '11px' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#0072F5" strokeWidth={2} fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Customer Industry Distribution Bar Chart */}
        <div className="bg-white p-5 rounded-xl shadow-border space-y-4">
          <h3 className="text-sm font-semibold text-[#171717]">
            Client Outlets by Business Industry
          </h3>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="category" tick={{ fontSize: 9, fill: '#737373' }} />
                <YAxis tick={{ fontSize: 11, fill: '#737373' }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#171717', borderRadius: '8px', border: 'none', color: '#fff', fontSize: '11px' }}
                />
                <Bar dataKey="count" fill="#171717" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Plan Adoption Pie Chart */}
      <div className="bg-white p-5 rounded-xl shadow-border space-y-4">
        <h3 className="text-sm font-semibold text-[#171717]">
          Software Tier Subscriptions Distribution
        </h3>
        <div className="flex flex-col md:flex-row items-center justify-around gap-6">
          <div className="h-56 w-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={planData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {planData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#171717', borderRadius: '8px', border: 'none', color: '#fff', fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2 text-xs">
            {planData.map((p, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                <span className="font-semibold text-[#171717]">{p.name}:</span>
                <span className="font-mono text-[#737373]">{p.value} Active Licenses</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
